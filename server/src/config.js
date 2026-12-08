import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'skillnavix-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  exposeDevOtp:
    process.env.EXPOSE_DEV_OTP === 'true' || process.env.NODE_ENV !== 'production',
  otpTtlMinutes: 5,
  otpMaxAttempts: 5,
  loginMaxFailures: 5,
  loginLockoutMinutes: 15,
  aptitudeQuestionCount: 12,
  aptitudeTimeLimitSeconds: 900,
  aptitudePassPercentage: 70
};
