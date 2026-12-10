import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

export const makeOtp = () => String(crypto.randomInt(100000, 1000000));

function normalizeIndianMobileForSms(contact) {
  const digits = String(contact || '').trim().replace(/[\s()-]/g, '');
  if (/^\+91[6-9]\d{9}$/.test(digits)) return digits.slice(3);
  if (/^91[6-9]\d{9}$/.test(digits)) return digits.slice(2);
  return digits;
}

/**
 * Console mode is allowed ONLY when OTP_MODE=console AND NODE_ENV is NOT production.
 */
export function isConsoleOtpMode() {
  const mode = String(process.env.OTP_MODE || '').trim().toLowerCase();
  const env = String(process.env.NODE_ENV || 'development').trim().toLowerCase();
  return mode === 'console' && env !== 'production';
}

// TextBee SMS gateway (kept ready for when real SMS is re-enabled)
export async function sendSmsViaTextBee(mobile, otp) {
  const apiKey = (process.env.TEXTBEE_API_KEY || '').trim();
  const deviceId = (process.env.TEXTBEE_DEVICE_ID || '').trim();
  if (!apiKey || !deviceId) {
    throw new Error('SMS verification service is not configured yet.');
  }

  const res = await fetch(
    `https://api.textbee.dev/api/v1/gateway/devices/${encodeURIComponent(deviceId)}/send-sms`,
    {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        recipients: [`+91${mobile}`],
        message: `Your SkillnaviX OTP is ${otp}. It is valid for 5 minutes.`
      })
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error('SMS could not be sent. Please try again shortly.');
  }
}

// Fast2SMS gateway (kept as fallback SMS provider)
async function sendSmsViaFast2Sms(mobile, otp) {
  const apiKey = (process.env.FAST2SMS_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('SMS verification service is not configured yet.');
  }

  const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      route: 'q',
      numbers: mobile,
      message: `Your SkillnaviX OTP is ${otp}. It is valid for 5 minutes.`
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.return) {
    throw new Error('SMS could not be sent. Please try again shortly.');
  }
}

async function sendSms(mobile, otp) {
  if ((process.env.TEXTBEE_API_KEY || '').trim() && (process.env.TEXTBEE_DEVICE_ID || '').trim()) {
    return sendSmsViaTextBee(mobile, otp);
  }
  return sendSmsViaFast2Sms(mobile, otp);
}

async function sendEmail(to, otp) {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!user || !pass) {
    throw new Error('Email verification service is not configured yet.');
  }

  const mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
  await mailer.sendMail({
    from: `SkillnaviX <${user}>`,
    to,
    subject: 'Your SkillnaviX verification code',
    text: `Your OTP is ${otp}. It is valid for 5 minutes.`
  });
}

let customSender = null;

/**
 * Test hook so automated tests can mock sendOtp and never send real SMS/emails.
 */
export function setOtpSender(fn) {
  customSender = typeof fn === 'function' ? fn : null;
}

export function resetOtpSender() {
  customSender = null;
}

export async function sendOtp(contact, otp) {
  const raw = String(contact || '').trim();
  const smsMobile = normalizeIndianMobileForSms(raw);
  const isMobile = /^[6-9]\d{9}$/.test(smsMobile);
  const isEmail = /^\S+@\S+\.\S+$/.test(raw);

  if (!isMobile && !isEmail) {
    throw new Error('Enter a valid mobile number or email');
  }

  const channel = isMobile ? 'mobile' : 'email';
  const target = isMobile ? smsMobile : raw;

  if (customSender) {
    return customSender(target, otp, { channel, rawContact: raw });
  }

  // Development/local console mode: never send SMS/email; print OTP in backend terminal only.
  // Automatically disabled when NODE_ENV === 'production'.
  if (isConsoleOtpMode()) {
    console.log(
      `\n[SkillnaviX OTP · console mode] ${channel.toUpperCase()} (${target}) => ${otp} (valid for 5 minutes)\n`
    );
    return { mode: 'console', channel, target };
  }

  if (isMobile) return sendSms(smsMobile, otp);
  return sendEmail(raw, otp);
}
