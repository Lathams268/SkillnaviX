const nodemailer = require('nodemailer');

function isConsoleOtpMode() {
  const mode = String(process.env.OTP_MODE || '').trim().toLowerCase();
  const env = String(process.env.NODE_ENV || 'development').trim().toLowerCase();
  return mode === 'console' && env !== 'production';
}

function normalizeIndianMobile(contact) {
  const digits = String(contact || '').trim().replace(/[\s()-]/g, '');
  if (/^\+91[6-9]\d{9}$/.test(digits)) return digits.slice(3);
  if (/^91[6-9]\d{9}$/.test(digits)) return digits.slice(2);
  return digits;
}

// TextBee SMS gateway (kept ready for when real SMS delivery is re-enabled)
async function sendSmsViaTextBee(mobile, code, { fetchImpl = fetch } = {}) {
  const apiKey = (process.env.TEXTBEE_API_KEY || '').trim();
  const deviceId = (process.env.TEXTBEE_DEVICE_ID || '').trim();
  if (!apiKey || !deviceId) {
    throw new Error('SMS verification service is not configured yet.');
  }

  const res = await fetchImpl(
    `https://api.textbee.dev/api/v1/gateway/devices/${encodeURIComponent(deviceId)}/send-sms`,
    {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipients: [`+91${mobile}`],
        message: `Your SkillnaviX OTP is ${code}. It expires in 10 minutes.`,
      }),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error('SMS could not be sent. Please try again shortly.');
  }
}

async function sendOtpMail(to, code) {
  // Console mode: never call external email/SMS gateways; print OTP in backend terminal only.
  // Automatically disabled when NODE_ENV === 'production'.
  if (isConsoleOtpMode()) {
    console.log(`\n[SkillnaviX OTP · console mode] EMAIL (${to}) => ${code}\n`);
    return { mode: 'console', channel: 'email', target: to };
  }

  if (!process.env.SMTP_HOST) {
    throw new Error('Email verification service is not configured yet.');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === '465',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: 'Your SkillnaviX verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });
  return { mode: 'smtp', channel: 'email', target: to };
}

async function sendOtp(contact, code, { fetchImpl = fetch } = {}) {
  const raw = String(contact || '').trim();
  const mobile = normalizeIndianMobile(raw);
  const isMobile = /^[6-9]\d{9}$/.test(mobile);
  const isEmail = /^\S+@\S+\.\S+$/.test(raw);

  if (!isMobile && !isEmail) {
    throw new Error('Enter a valid mobile number or email');
  }

  // Console mode: do NOT call TextBee or SMTP; print OTP in backend terminal only.
  // Automatically disabled when NODE_ENV === 'production'.
  if (isConsoleOtpMode()) {
    const channel = isMobile ? 'mobile' : 'email';
    const target = isMobile ? mobile : raw;
    console.log(`\n[SkillnaviX OTP · console mode] ${channel.toUpperCase()} (${target}) => ${code}\n`);
    return { mode: 'console', channel, target };
  }

  if (isMobile) {
    await sendSmsViaTextBee(mobile, code, { fetchImpl });
    return { mode: 'textbee', channel: 'mobile', target: mobile };
  }

  return sendOtpMail(raw, code);
}

module.exports = {
  isConsoleOtpMode,
  sendSmsViaTextBee,
  sendOtpMail,
  sendOtp,
};
