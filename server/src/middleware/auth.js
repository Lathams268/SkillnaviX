import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { query } from '../db/index.js';

export function signAuthToken(userId, sessionId) {
  return jwt.sign({ sub: userId, sid: sessionId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication token is required.'
      });
    }

    const token = authHeader.slice(7).trim();
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      return res.status(401).json({
        error: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token.'
      });
    }

    const result = await query(
      `SELECT id, name, company_name, email, mobile, auid, role, email_verified, active_session_id,
              domain_id, target_role_id, study_year, tpo_consent, tpo_consent_updated_at,
              company_opt_in, company_opt_in_updated_at,
              privacy_policy_accepted_at, privacy_policy_version, created_at
       FROM users
       WHERE id = $1`,
      [payload.sub]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'USER_NOT_FOUND',
        message: 'Account no longer exists.'
      });
    }

    const user = result.rows[0];
    if (!user.email_verified) {
      return res.status(403).json({
        error: 'ACCOUNT_NOT_VERIFIED',
        message: 'Please verify your OTP before accessing SkillnaviX.'
      });
    }

    // Enforce single active session across devices/tabs
    if (!user.active_session_id || user.active_session_id !== payload.sid) {
      return res.status(401).json({
        error: 'SESSION_SUPERSEDED',
        message: 'Your session is no longer active because another sign-in occurred or you signed out.'
      });
    }

    req.user = {
      id: user.id,
      fullName: user.name,
      companyName: user.company_name ?? null,
      email: user.email,
      mobile: user.mobile,
      auid: user.auid,
      role: user.role,
      isVerified: user.email_verified,
      selectedSubjectId: user.domain_id,
      targetRoleId: user.target_role_id,
      studyYear: user.study_year ?? null,
      tpoConsent: Boolean(user.tpo_consent),
      tpoConsentUpdatedAt: user.tpo_consent_updated_at ?? null,
      companyOptIn: Boolean(user.company_opt_in),
      companyOptInUpdatedAt: user.company_opt_in_updated_at ?? null,
      privacyPolicyAcceptedAt: user.privacy_policy_accepted_at ?? null,
      privacyPolicyVersion: user.privacy_policy_version ?? null,
      sessionId: user.active_session_id
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'You do not have permission to access this resource.'
      });
    }
    return next();
  };
}
