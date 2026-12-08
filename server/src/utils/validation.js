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

export function normalizeMobile(mobile) {
  if (!mobile || typeof mobile !== 'string') return null;
  const cleaned = mobile.trim().replace(/[\s()-]/g, '');
  return cleaned.length > 0 ? cleaned : null;
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().trim().email('Invalid email address').optional().or(z.literal('')),
    mobile: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s()-]{7,20}$/, 'Invalid mobile number')
      .optional()
      .or(z.literal('')),
    auid: z.string().trim().max(64).optional().or(z.literal('')),
    password: passwordSchema,
    otpChannel: z.enum(['email', 'mobile']).optional()
  })
  .refine((data) => Boolean(normalizeEmail(data.email) || normalizeMobile(data.mobile)), {
    message: 'Either email or mobile number is required.',
    path: ['email']
  });

export const otpSendSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  channel: z.enum(['email', 'mobile']).optional(),
  purpose: z.enum(['signup', 'password_reset']).default('signup')
});

export const otpVerifySchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  purpose: z.enum(['signup', 'password_reset']).default('signup')
});

export const signinSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  password: z.string().min(1, 'Password is required')
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  channel: z.enum(['email', 'mobile']).optional()
});

export const resetPasswordSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile is required'),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
  newPassword: passwordSchema
});
