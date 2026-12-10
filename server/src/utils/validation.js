import crypto from 'node:crypto';
import { z } from 'zod';

export const PASSWORD_RULES_MESSAGE =
  'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.';

export function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  return true;
}

export const passwordSchema = z
  .string()
  .min(8, PASSWORD_RULES_MESSAGE)
  .refine(validatePasswordStrength, { message: PASSWORD_RULES_MESSAGE });

export function normalizeEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const trimmed = email.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Strips spaces, hyphens, parentheses, and a leading +91 before validating/storing.
 */
export function stripMobilePrefixAndSpaces(mobile) {
  if (typeof mobile !== 'string') return '';
  let cleaned = mobile.trim().replace(/[\s()-]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  }
  return cleaned;
}

export function normalizeMobile(mobile) {
  const cleaned = stripMobilePrefixAndSpaces(mobile);
  return cleaned.length > 0 ? cleaned : null;
}

export function stripIdentifierForValidation(identifier) {
  if (typeof identifier !== 'string') return '';
  const trimmed = identifier.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  return stripMobilePrefixAndSpaces(trimmed);
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

const cleanedMobileField = z.preprocess(
  (val) => (typeof val === 'string' ? stripMobilePrefixAndSpaces(val) : val),
  z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.')
    .optional()
    .or(z.literal(''))
);

const cleanedIdentifierField = z.preprocess(
  (val) => (typeof val === 'string' ? stripIdentifierForValidation(val) : val),
  z
    .string()
    .min(3, 'Enter your email address or 10-digit mobile number.')
    .refine(
      (val) => /^\S+@\S+\.\S+$/.test(val) || /^[6-9]\d{9}$/.test(val),
      'Enter a valid email address or 10-digit mobile number.'
    )
);

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().trim().email('Enter a valid email address.').optional().or(z.literal('')),
    mobile: cleanedMobileField,
    auid: z.string().trim().max(64).optional().or(z.literal('')),
    password: passwordSchema,
    otpChannel: z.enum(['email', 'mobile']).optional()
  })
  .refine((data) => Boolean(normalizeEmail(data.email) || normalizeMobile(data.mobile)), {
    message: 'Enter either a valid email address or a 10-digit mobile number.',
    path: ['email']
  });

export const otpSendSchema = z.object({
  identifier: cleanedIdentifierField,
  channel: z.enum(['email', 'mobile']).optional(),
  purpose: z.enum(['signup', 'password_reset']).default('signup')
});

export const otpVerifySchema = z.object({
  identifier: cleanedIdentifierField,
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code.'),
  purpose: z.enum(['signup', 'password_reset']).default('signup')
});

export const signinSchema = z.object({
  identifier: cleanedIdentifierField,
  password: z.string().min(1, 'Password is required.')
});

export const forgotPasswordSchema = z.object({
  identifier: cleanedIdentifierField,
  channel: z.enum(['email', 'mobile']).optional()
});

export const resetPasswordSchema = z.object({
  identifier: cleanedIdentifierField,
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code.'),
  newPassword: passwordSchema
});
