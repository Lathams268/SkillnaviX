const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { sendOtp } = require('./mailer');

async function createAndSendOtp(user) {
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const hash = await bcrypt.hash(code, 8);
  await pool.query('DELETE FROM otp_codes WHERE user_id = $1', [user.id]);
  await pool.query(
    "INSERT INTO otp_codes (user_id, code_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '10 minutes')",
    [user.id, hash]
  );
  const target = user.mobile || user.email;
  await sendOtp(target, code);
}

module.exports = { createAndSendOtp };
