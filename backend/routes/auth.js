const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const auth = require('../middleware/auth');
const { createAndSendOtp } = require('../lib/otp');

const router = express.Router();
const makeToken = (u) => jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ message: 'Name, email and a password of 8+ characters are required' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
       WHERE users.email_verified = FALSE
       RETURNING id, email`,
      [name, email.toLowerCase(), hash]
    );
    if (!rows[0]) return res.status(409).json({ message: 'Email already registered' });
    await createAndSendOtp(rows[0]);
    res.status(201).json({ message: 'OTP sent', email: rows[0].email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  try {
    const { rows } = await pool.query(
      `SELECT u.*, o.id AS otp_id, o.code_hash, o.expires_at, o.attempts
       FROM users u JOIN otp_codes o ON o.user_id = u.id WHERE u.email = $1`,
      [(email || '').toLowerCase()]
    );
    const r = rows[0];
    if (!r) return res.status(400).json({ message: 'No pending code. Request a new one.' });
    if (r.attempts >= 5) return res.status(429).json({ message: 'Too many attempts. Request a new code.' });
    if (new Date(r.expires_at) < new Date()) return res.status(400).json({ message: 'Code expired. Request a new one.' });

    const ok = await bcrypt.compare(String(otp || ''), r.code_hash);
    if (!ok) {
      await pool.query('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1', [r.otp_id]);
      return res.status(400).json({ message: 'Incorrect code' });
    }
    await pool.query('UPDATE users SET email_verified = TRUE WHERE id = $1', [r.id]);
    await pool.query('DELETE FROM otp_codes WHERE user_id = $1', [r.id]);
    res.json({ token: makeToken(r) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/resend-otp', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, email FROM users WHERE email = $1 AND email_verified = FALSE',
      [(req.body.email || '').toLowerCase()]
    );
    if (rows[0]) await createAndSendOtp(rows[0]);
    res.json({ message: 'If that account needs verification, a new code was sent.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [(email || '').toLowerCase()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.email_verified) {
      await createAndSendOtp(user);
      return res.status(403).json({ message: 'Please verify your email', needsVerification: true, email: user.email });
    }
    res.json({ token: makeToken(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.domain_id, d.name AS domain_name
       FROM users u LEFT JOIN domains d ON d.id = u.domain_id WHERE u.id = $1`,
      [req.user.id]
    );
    const u = rows[0];
    if (!u) return res.status(401).json({ message: 'User not found' });
    res.json({ id: u.id, name: u.name, email: u.email, role: u.role, domainId: u.domain_id, domainName: u.domain_name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
