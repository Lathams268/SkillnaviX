const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_PORT === '465',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

async function sendOtpMail(to, code) {
  if (!transporter) {
    console.log(`[DEV] OTP for ${to}: ${code}`);
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: 'Your SkillnaviX verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });
}

module.exports = { sendOtpMail };
