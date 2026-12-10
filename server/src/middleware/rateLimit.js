import rateLimit from 'express-rate-limit';

export function createRateLimiters(overrides = {}) {
  const loginMax = overrides.loginMax ?? Number(process.env.RATE_LIMIT_LOGIN_MAX || 20);
  const otpMax = overrides.otpMax ?? Number(process.env.RATE_LIMIT_OTP_MAX || 15);
  const aiMax = overrides.aiMax ?? Number(process.env.RATE_LIMIT_AI_MAX || 20);
  const chatMax = overrides.chatMax ?? Number(process.env.RATE_LIMIT_CHAT_MAX || 25);
  const windowMs = overrides.windowMs ?? 15 * 60 * 1000;

  const makeLimiter = (max, code, message) =>
    rateLimit({
      windowMs,
      max,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (_req, res) => {
        res.status(429).json({
          error: code,
          message
        });
      }
    });

  return {
    loginLimiter: makeLimiter(
      loginMax,
      'RATE_LIMIT_EXCEEDED',
      'Too many sign-in requests from this client. Please wait before trying again.'
    ),
    otpLimiter: makeLimiter(
      otpMax,
      'OTP_RATE_LIMIT_EXCEEDED',
      'Too many OTP requests. Please wait before requesting or verifying another code.'
    ),
    aiLimiter: makeLimiter(
      aiMax,
      'AI_RATE_LIMIT_EXCEEDED',
      'Too many AI requests. Please wait a few minutes before starting or submitting another AI review.'
    ),
    chatLimiter: makeLimiter(
      chatMax,
      'CHAT_RATE_LIMIT_EXCEEDED',
      'Too many doubt chat messages in a short window. Please wait a few minutes before asking another question.'
    )
  };
}
