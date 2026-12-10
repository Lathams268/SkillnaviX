import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { config } from '../config.js';
import { query } from '../db/index.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { makeOtp, sendOtp } from '../otp.js';
import {
  forgotPasswordSchema,
  hashOtpCode,
  normalizeEmail,
  normalizeMobile,
  otpSendSchema,
  otpVerifySchema,
  resetPasswordSchema,
  signinSchema,
  signupSchema
} from '../utils/validation.js';

function formatZodError(err) {
  return err.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message
  }));
}

function sanitizeUser(row) {
  return {
    id: row.id,
    fullName: row.name,
    companyName: row.company_name ?? null,
    email: row.email,
    mobile: row.mobile,
    auid: row.auid,
    role: row.role,
    isVerified: row.email_verified,
    selectedSubjectId: row.domain_id,
    targetRoleId: row.target_role_id ?? null,
    studyYear: row.study_year ?? null,
    tpoConsent: Boolean(row.tpo_consent),
    tpoConsentUpdatedAt: row.tpo_consent_updated_at ?? null,
    companyOptIn: Boolean(row.company_opt_in),
    companyOptInUpdatedAt: row.company_opt_in_updated_at ?? null,
    privacyPolicyAcceptedAt: row.privacy_policy_accepted_at ?? null,
    privacyPolicyVersion: row.privacy_policy_version ?? null
  };
}

const updateProfileSchema = z
  .object({
    studyYear: z.coerce.number().int().min(1).max(5).nullable().optional(),
    tpoConsent: z.boolean().optional(),
    companyOptIn: z.boolean().optional()
  })
  .refine(
    (v) =>
      v.studyYear !== undefined ||
      v.tpoConsent !== undefined ||
      v.companyOptIn !== undefined,
    {
      message: 'Provide studyYear, tpoConsent, or companyOptIn to update.'
    }
  );

async function findUserByIdentifier(identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;

  if (raw.includes('@')) {
    const email = normalizeEmail(raw);
    const res = await query('SELECT * FROM users WHERE email = $1', [email]);
    return res.rows[0] || null;
  }

  const mobile = normalizeMobile(raw);
  if (!mobile) return null;
  const bare10 = /^\+91[6-9]\d{9}$/.test(mobile)
    ? mobile.slice(3)
    : /^91[6-9]\d{9}$/.test(mobile)
      ? mobile.slice(2)
      : mobile;
  const variants = Array.from(new Set([mobile, bare10, `+91${bare10}`]));
  const res = await query('SELECT * FROM users WHERE mobile = ANY($1::text[]) LIMIT 1', [variants]);
  return res.rows[0] || null;
}

function resolveOtpTarget(user, requestedChannel, { purpose = 'signup', identifier = null } = {}) {
  if (requestedChannel === 'email') {
    if (!user.email) {
      return { error: 'No email address is registered on this account.' };
    }
    return { channel: 'email', target: user.email };
  }
  if (requestedChannel === 'mobile') {
    if (!user.mobile) {
      return { error: 'No mobile number is registered on this account.' };
    }
    return { channel: 'mobile', target: user.mobile };
  }
  // If user supplied an explicit identifier on forgot-password / resend, honour that contact type
  if (identifier) {
    if (String(identifier).includes('@') && user.email) {
      return { channel: 'email', target: user.email };
    }
    if (!String(identifier).includes('@') && user.mobile) {
      return { channel: 'mobile', target: user.mobile };
    }
  }
  // On sign up, prefer real mobile when provided; fall back to email
  if (purpose === 'signup') {
    if (user.mobile) return { channel: 'mobile', target: user.mobile };
    if (user.email) return { channel: 'email', target: user.email };
  } else {
    if (user.email) return { channel: 'email', target: user.email };
    if (user.mobile) return { channel: 'mobile', target: user.mobile };
  }
  return { error: 'No contact method available for OTP delivery.' };
}

async function issueOtp(
  user,
  channel,
  purpose,
  { identifier = null, cooldownSeconds = config.otpResendCooldownSeconds, hourlyTargetMax = config.otpHourlyTargetMax } = {}
) {
  const resolved = resolveOtpTarget(user, channel, { purpose, identifier });
  if (resolved.error) {
    const err = new Error(resolved.error);
    err.status = 400;
    err.code = 'INVALID_OTP_CHANNEL';
    throw err;
  }

  // 1. Enforce 60-second resend cooldown per contact target
  if (cooldownSeconds > 0) {
    const latestRes = await query(
      `SELECT created_at
       FROM otp_codes
       WHERE target = $1 AND purpose = $2
       ORDER BY created_at DESC
       LIMIT 1`,
      [resolved.target, purpose]
    );
    if (latestRes.rows.length > 0) {
      const elapsedSeconds = (Date.now() - new Date(latestRes.rows[0].created_at).getTime()) / 1000;
      if (elapsedSeconds < cooldownSeconds) {
        const retryAfterSeconds = Math.max(1, Math.ceil(cooldownSeconds - elapsedSeconds));
        const err = new Error(
          `Please wait ${retryAfterSeconds} second(s) before requesting another verification code.`
        );
        err.status = 429;
        err.code = 'OTP_RESEND_COOLDOWN';
        err.retryAfterSeconds = retryAfterSeconds;
        throw err;
      }
    }
  }

  // 2. Enforce hourly OTP limit per phone number / email address (SMS costs money)
  if (hourlyTargetMax > 0) {
    const hourlyRes = await query(
      `SELECT COUNT(*)::int AS cnt
       FROM otp_codes
       WHERE target = $1 AND created_at >= NOW() - INTERVAL '1 hour'`,
      [resolved.target]
    );
    if ((hourlyRes.rows[0]?.cnt || 0) >= hourlyTargetMax) {
      const err = new Error(
        'Too many verification codes sent to this mobile/email in the last hour. Please try again later.'
      );
      err.status = 429;
      err.code = 'OTP_HOURLY_LIMIT_EXCEEDED';
      throw err;
    }
  }

  const code = makeOtp();
  const codeHash = hashOtpCode(code);
  const expiresAt = new Date(Date.now() + config.otpTtlMinutes * 60 * 1000);

  // 3. Deliver OTP via real SMS / Email BEFORE marking success — never pretend it was sent on failure
  try {
    await sendOtp(resolved.target, code);
  } catch (deliveryErr) {
    const err = new Error(
      deliveryErr?.message || 'Could not send verification code. Please try again.'
    );
    err.status = 502;
    err.code = 'OTP_DELIVERY_FAILED';
    throw err;
  }

  // Invalidate any previous unconsumed OTPs and persist ONLY the SHA-256 hash
  await query(
    `UPDATE otp_codes
     SET consumed_at = NOW()
     WHERE user_id = $1 AND purpose = $2 AND consumed_at IS NULL`,
    [user.id, purpose]
  );

  await query(
    `INSERT INTO otp_codes (user_id, channel, target, purpose, code_hash, max_attempts, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [user.id, resolved.channel, resolved.target, purpose, codeHash, config.otpMaxAttempts, expiresAt]
  );

  // NEVER return the OTP in the API response
  return {
    channel: resolved.channel,
    target: resolved.target,
    expiresInSeconds: config.otpTtlMinutes * 60,
    resendCooldownSeconds: cooldownSeconds
  };
}

async function verifyOtpRecord(userId, otpCode, purpose) {
  const res = await query(
    `SELECT * FROM otp_codes
     WHERE user_id = $1 AND purpose = $2 AND consumed_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId, purpose]
  );

  if (res.rows.length === 0) {
    return { ok: false, status: 400, error: 'OTP_NOT_FOUND', message: 'No active OTP found. Please request a new OTP.' };
  }

  const record = res.rows[0];
  if (new Date(record.expires_at) <= new Date()) {
    return { ok: false, status: 400, error: 'OTP_EXPIRED', message: 'This OTP has expired. Please request a new one.' };
  }

  if (record.attempts >= record.max_attempts) {
    return {
      ok: false,
      status: 429,
      error: 'OTP_MAX_ATTEMPTS',
      message: 'Maximum OTP verification attempts reached. Please request a new OTP.'
    };
  }

  if (hashOtpCode(otpCode) !== record.code_hash) {
    const newAttempts = record.attempts + 1;
    await query('UPDATE otp_codes SET attempts = $1 WHERE id = $2', [newAttempts, record.id]);
    const attemptsRemaining = Math.max(0, record.max_attempts - newAttempts);
    return {
      ok: false,
      status: attemptsRemaining === 0 ? 429 : 400,
      error: attemptsRemaining === 0 ? 'OTP_MAX_ATTEMPTS' : 'INVALID_OTP',
      message:
        attemptsRemaining === 0
          ? 'Maximum OTP verification attempts reached. Please request a new OTP.'
          : `Incorrect OTP. ${attemptsRemaining} attempt(s) remaining.`,
      attemptsRemaining
    };
  }

  await query('UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1', [record.id]);
  return { ok: true, record };
}

export function createAuthRouter({ loginLimiter, otpLimiter, otpHourlyIpLimiter }, otpOptions = {}) {
  const router = express.Router();
  const hourlyIpGuard = otpHourlyIpLimiter || ((_req, _res, next) => next());

  // Open sign up for anyone; AUID is optional with no approved-list check
  router.post('/signup', otpLimiter, hourlyIpGuard, async (req, res, next) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid signup input.',
          details: formatZodError(parsed.error)
        });
      }

      const { fullName, password, otpChannel } = parsed.data;
      const email = normalizeEmail(parsed.data.email);
      const mobile = normalizeMobile(parsed.data.mobile);
      const auid = parsed.data.auid?.trim() ? parsed.data.auid.trim() : null;

      // Check existing account conflicts (case-insensitive email & +91 mobile variants)
      const conflicts = [];
      if (email) {
        const byEmail = await query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [email]);
        if (byEmail.rows[0]) conflicts.push(byEmail.rows[0]);
      }
      if (mobile) {
        const mobileVariants = Array.from(new Set([mobile, `+91${mobile}`, `91${mobile}`]));
        const byMobile = await query(
          'SELECT * FROM users WHERE mobile = ANY($1::text[]) LIMIT 1',
          [mobileVariants]
        );
        if (byMobile.rows[0] && !conflicts.some((u) => u.id === byMobile.rows[0].id)) {
          conflicts.push(byMobile.rows[0]);
        }
      }

      if (conflicts.some((u) => u.email_verified)) {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'An account with that email or mobile number already exists.'
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      let user;

      if (conflicts.length === 1) {
        // Refresh unverified pending signup (always student)
        const updated = await query(
          `UPDATE users
           SET name = $1, email = $2, mobile = $3, auid = $4, password_hash = $5, role = 'student', updated_at = NOW()
           WHERE id = $6
           RETURNING *`,
          [fullName, email, mobile, auid, passwordHash, conflicts[0].id]
        );
        user = updated.rows[0];
      } else if (conflicts.length > 1) {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'Email and mobile belong to separate pending accounts.'
        });
      } else {
        // Public signup always creates 'student' accounts only
        const inserted = await query(
          `INSERT INTO users (name, email, mobile, auid, password_hash, role, email_verified)
           VALUES ($1, $2, $3, $4, $5, 'student', FALSE)
           RETURNING *`,
          [fullName, email, mobile, auid, passwordHash]
        );
        user = inserted.rows[0];
      }

      const otpMeta = await issueOtp(user, otpChannel, 'signup', otpOptions);
      return res.status(201).json({
        message: `Account created. Enter the 6-digit OTP sent to your ${otpMeta.channel}.`,
        user: sanitizeUser(user),
        otp: otpMeta
      });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'An account with that email or mobile number already exists.'
        });
      }
      if (err.code === '23514') {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid account details provided.'
        });
      }
      if (err.status) {
        return res.status(err.status).json({
          error: err.code || 'BAD_REQUEST',
          message: err.message,
          ...(err.retryAfterSeconds ? { retryAfterSeconds: err.retryAfterSeconds } : {})
        });
      }
      return next(err);
    }
  });

  // Send / Resend OTP
  router.post('/otp/send', otpLimiter, hourlyIpGuard, async (req, res, next) => {
    try {
      const parsed = otpSendSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid OTP request.',
          details: formatZodError(parsed.error)
        });
      }

      const { identifier, channel, purpose } = parsed.data;
      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({
          error: 'ACCOUNT_NOT_FOUND',
          message: 'No account found with that email or mobile number.'
        });
      }

      const otpMeta = await issueOtp(user, channel, purpose, { ...otpOptions, identifier });
      return res.json({
        message: `A new 6-digit OTP has been sent to your ${otpMeta.channel}.`,
        otp: otpMeta
      });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'An account with that email or mobile number already exists.'
        });
      }
      if (err.code === '23514') {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid account details provided.'
        });
      }
      if (err.status) {
        return res.status(err.status).json({
          error: err.code || 'BAD_REQUEST',
          message: err.message,
          ...(err.retryAfterSeconds ? { retryAfterSeconds: err.retryAfterSeconds } : {})
        });
      }
      return next(err);
    }
  });

  // Verify signup OTP and start single active session
  router.post('/otp/verify', otpLimiter, async (req, res, next) => {
    try {
      const parsed = otpVerifySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid OTP submission.',
          details: formatZodError(parsed.error)
        });
      }

      const { identifier, otp, purpose } = parsed.data;
      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({
          error: 'ACCOUNT_NOT_FOUND',
          message: 'No account found with that email or mobile number.'
        });
      }

      const check = await verifyOtpRecord(user.id, otp, purpose);
      if (!check.ok) {
        return res.status(check.status).json({
          error: check.error,
          message: check.message,
          ...(check.attemptsRemaining !== undefined ? { attemptsRemaining: check.attemptsRemaining } : {})
        });
      }

      if (purpose === 'signup') {
        const sessionId = crypto.randomUUID();
        const updated = await query(
          `UPDATE users
           SET email_verified = TRUE, active_session_id = $1, last_activity_at = NOW(), updated_at = NOW()
           WHERE id = $2
           RETURNING *`,
          [sessionId, user.id]
        );
        const verifiedUser = updated.rows[0];
        const token = signAuthToken(verifiedUser.id, sessionId);
        return res.json({
          message: 'OTP verified. Welcome to SkillnaviX!',
          token,
          user: sanitizeUser(verifiedUser)
        });
      }

      return res.json({
        message: 'OTP verified successfully.'
      });
    } catch (err) {
      return next(err);
    }
  });

  // Sign in with lockout protection & single active session
  router.post('/signin', loginLimiter, async (req, res, next) => {
    try {
      const parsed = signinSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid credentials payload.',
          details: formatZodError(parsed.error)
        });
      }

      const { identifier, password } = parsed.data;
      const user = await findUserByIdentifier(identifier);

      if (!user) {
        return res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: 'Invalid email/mobile or password.'
        });
      }

      if (user.locked_until && new Date(user.locked_until) > new Date()) {
        const retryAfterSeconds = Math.ceil((new Date(user.locked_until).getTime() - Date.now()) / 1000);
        return res.status(423).json({
          error: 'ACCOUNT_LOCKED',
          message: `Account is temporarily locked due to repeated failed sign-in attempts. Try again in ${Math.ceil(retryAfterSeconds / 60)} minute(s).`,
          retryAfterSeconds
        });
      }

      const passwordMatches = await bcrypt.compare(password, user.password_hash);
      if (!passwordMatches) {
        // Reset counter if a previous lock already expired
        const baseFailures =
          user.locked_until && new Date(user.locked_until) <= new Date()
            ? 0
            : user.failed_login_attempts;
        const nextFailures = baseFailures + 1;

        if (nextFailures >= config.loginMaxFailures) {
          const lockedUntil = new Date(Date.now() + config.loginLockoutMinutes * 60 * 1000);
          await query(
            `UPDATE users
             SET failed_login_attempts = $1, locked_until = $2, updated_at = NOW()
             WHERE id = $3`,
            [nextFailures, lockedUntil, user.id]
          );
          return res.status(423).json({
            error: 'ACCOUNT_LOCKED',
            message: `Too many failed sign-in attempts. Account locked for ${config.loginLockoutMinutes} minutes.`,
            retryAfterSeconds: config.loginLockoutMinutes * 60
          });
        }

        await query(
          `UPDATE users
           SET failed_login_attempts = $1, locked_until = NULL, updated_at = NOW()
           WHERE id = $2`,
          [nextFailures, user.id]
        );

        const attemptsRemaining = config.loginMaxFailures - nextFailures;
        return res.status(401).json({
          error: 'INVALID_CREDENTIALS',
          message: `Invalid email/mobile or password. ${attemptsRemaining} attempt(s) remaining before lockout.`,
          attemptsRemaining
        });
      }

      if (!user.email_verified) {
        return res.status(403).json({
          error: 'ACCOUNT_NOT_VERIFIED',
          message: 'Your account is not verified yet. Please complete OTP verification.'
        });
      }

      const sessionId = crypto.randomUUID();
      const updated = await query(
        `UPDATE users
         SET failed_login_attempts = 0, locked_until = NULL, active_session_id = $1, last_activity_at = NOW(), updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [sessionId, user.id]
      );

      const signedInUser = updated.rows[0];
      const token = signAuthToken(signedInUser.id, sessionId);

      return res.json({
        message: 'Signed in successfully.',
        token,
        user: sanitizeUser(signedInUser)
      });
    } catch (err) {
      return next(err);
    }
  });

  // Forgot password: send OTP
  router.post('/forgot-password', otpLimiter, hourlyIpGuard, async (req, res, next) => {
    try {
      const parsed = forgotPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid forgot-password request.'
        });
      }

      const { identifier, channel } = parsed.data;
      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({
          error: 'ACCOUNT_NOT_FOUND',
          message: 'No account found with that email or mobile number.'
        });
      }

      const otpMeta = await issueOtp(user, channel, 'password_reset', { ...otpOptions, identifier });
      return res.json({
        message: `Password reset OTP sent to your ${otpMeta.channel}.`,
        otp: otpMeta
      });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'ACCOUNT_EXISTS',
          message: 'An account with that email or mobile number already exists.'
        });
      }
      if (err.code === '23514') {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid account details provided.'
        });
      }
      if (err.status) {
        return res.status(err.status).json({
          error: err.code || 'BAD_REQUEST',
          message: err.message,
          ...(err.retryAfterSeconds ? { retryAfterSeconds: err.retryAfterSeconds } : {})
        });
      }
      return next(err);
    }
  });

  // Reset password via OTP
  router.post('/reset-password', otpLimiter, async (req, res, next) => {
    try {
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid password reset submission.',
          details: formatZodError(parsed.error)
        });
      }

      const { identifier, otp, newPassword } = parsed.data;
      const user = await findUserByIdentifier(identifier);
      if (!user) {
        return res.status(404).json({
          error: 'ACCOUNT_NOT_FOUND',
          message: 'No account found with that email or mobile number.'
        });
      }

      const check = await verifyOtpRecord(user.id, otp, 'password_reset');
      if (!check.ok) {
        return res.status(check.status).json({
          error: check.error,
          message: check.message,
          ...(check.attemptsRemaining !== undefined ? { attemptsRemaining: check.attemptsRemaining } : {})
        });
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      await query(
        `UPDATE users
         SET password_hash = $1,
             email_verified = TRUE,
             failed_login_attempts = 0,
             locked_until = NULL,
             active_session_id = NULL,
             updated_at = NOW()
         WHERE id = $2`,
        [newHash, user.id]
      );

      return res.json({
        message: 'Password updated successfully. You can now sign in with your new password.'
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/me', requireAuth, (req, res) => {
    return res.json({ user: req.user });
  });

  router.patch('/profile', requireAuth, async (req, res, next) => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid profile update.'
        });
      }

      const updates = [];
      const values = [];
      let idx = 1;

      if (parsed.data.studyYear !== undefined) {
        updates.push(`study_year = $${idx++}`);
        values.push(parsed.data.studyYear);
      }
      if (parsed.data.tpoConsent !== undefined) {
        updates.push(`tpo_consent = $${idx++}`);
        values.push(parsed.data.tpoConsent);
        updates.push('tpo_consent_updated_at = NOW()');
      }
      if (parsed.data.companyOptIn !== undefined) {
        updates.push(`company_opt_in = $${idx++}`);
        values.push(parsed.data.companyOptIn);
        updates.push('company_opt_in_updated_at = NOW()');
      }
      updates.push('updated_at = NOW()');
      values.push(req.user.id);

      const updated = await query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
        values
      );
      return res.json({
        message: 'Profile preferences updated.',
        user: sanitizeUser(updated.rows[0])
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/privacy-consent', requireAuth, async (req, res, next) => {
    try {
      const schema = z.object({
        accepted: z.boolean(),
        tpoConsent: z.boolean().optional(),
        companyOptIn: z.boolean().optional()
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success || !parsed.data.accepted) {
        return res.status(400).json({
          error: 'CONSENT_REQUIRED',
          message: 'You must accept the Privacy Policy to record consent.'
        });
      }

      const updates = [
        'privacy_policy_accepted_at = NOW()',
        `privacy_policy_version = $1`,
        'updated_at = NOW()'
      ];
      const values = [config.privacyPolicyVersion];
      let idx = 2;

      if (parsed.data.tpoConsent !== undefined) {
        updates.push(`tpo_consent = $${idx++}`, 'tpo_consent_updated_at = NOW()');
        values.push(parsed.data.tpoConsent);
      }
      if (parsed.data.companyOptIn !== undefined) {
        updates.push(`company_opt_in = $${idx++}`, 'company_opt_in_updated_at = NOW()');
        values.push(parsed.data.companyOptIn);
      }
      values.push(req.user.id);

      const updated = await query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
        values
      );
      return res.json({
        message: 'Privacy policy acceptance and consent preferences saved.',
        policyVersion: config.privacyPolicyVersion,
        user: sanitizeUser(updated.rows[0])
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/signout', requireAuth, async (req, res, next) => {
    try {
      await query('UPDATE users SET active_session_id = NULL, updated_at = NOW() WHERE id = $1', [req.user.id]);
      return res.json({ message: 'Signed out successfully.' });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
