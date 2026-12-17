import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';

import { closeDb, query } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { isConsoleOtpMode, resetOtpSender, sendOtp, sendSmsViaTextBee, setOtpSender } from '../src/otp.js';

let app;
const sentOtps = new Map();

function getCapturedOtp(contact) {
  const digits = String(contact).replace(/^\+91/, '');
  return sentOtps.get(contact) || sentOtps.get(digits);
}

async function answerTestCorrectly(token, attemptId, questions, { desiredCorrectCount }) {
  const qIds = questions.map((q) => q.id);
  const keyRes = await query(
    'SELECT id, correct_option_index FROM questions WHERE id = ANY($1::int[])',
    [qIds]
  );
  const keyMap = new Map(keyRes.rows.map((r) => [r.id, r.correct_option_index]));

  const answers = {};
  questions.forEach((q, idx) => {
    const correctIdx = keyMap.get(q.id);
    if (idx < desiredCorrectCount) {
      answers[q.id] = correctIdx;
    } else {
      answers[q.id] = (correctIdx + 1) % 4;
    }
  });

  return request(app)
    .post(`/api/tests/${attemptId}/submit`)
    .set('Authorization', `Bearer ${token}`)
    .send({ answers });
}

describe('SkillnaviX Phase 1 MVP API', () => {
  before(async () => {
    setOtpSender(async (target, otp) => {
      sentOtps.set(target, otp);
    });
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: {
        loginMax: 100,
        otpMax: 100,
        otpHourlyMax: 100
      },
      otpOptions: {
        cooldownSeconds: 0,
        hourlyTargetMax: 50
      }
    });
  });

  after(async () => {
    resetOtpSender();
    await closeDb();
  });

  it('enforces password complexity, open signup without AUID check, and bcrypt hashing', async () => {
    const weakRes = await request(app).post('/api/auth/signup').send({
      fullName: 'Weak Password Student',
      email: 'weak@example.com',
      password: 'password123'
    });
    assert.equal(weakRes.status, 400);

    const okRes = await request(app).post('/api/auth/signup').send({
      fullName: 'Asha Rao',
      email: 'asha@example.com',
      auid: 'ANY-CUSTOM-AUID-999',
      password: 'Strong@Password1'
    });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.user.auid, 'ANY-CUSTOM-AUID-999');
    assert.equal(okRes.body.otp.channel, 'email');
    assert.equal(okRes.body.otp.devOtp, undefined);
    assert.match(getCapturedOtp('asha@example.com'), /^\d{6}$/);

    const dbUser = await query('SELECT password_hash FROM users WHERE email = $1', ['asha@example.com']);
    assert.ok(dbUser.rows[0].password_hash.startsWith('$2'));
    assert.notEqual(dbUser.rows[0].password_hash, 'Strong@Password1');
  });

  it('supports mobile OTP (stripping spaces and leading +91), limits wrong OTP attempts, and rejects expired OTPs', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Mobile Student',
      mobile: '+91 99001 12233',
      password: 'Strong@Password1'
    });
    assert.equal(signup.status, 201);
    assert.equal(signup.body.otp.channel, 'mobile');
    assert.equal(signup.body.user.mobile, '9900112233');
    assert.equal(signup.body.otp.devOtp, undefined);

    // Exhaust 5 bad OTP attempts
    for (let i = 0; i < 5; i += 1) {
      const badVerify = await request(app).post('/api/auth/otp/verify').send({
        identifier: '+91 99001 12233',
        otp: '000000',
        purpose: 'signup'
      });
      assert.equal(badVerify.status, i < 4 ? 400 : 429);
    }

    // Resend fresh OTP, force-expire it in DB, and confirm OTP_EXPIRED
    const resend = await request(app).post('/api/auth/otp/send').send({
      identifier: '+91 99001 12233',
      purpose: 'signup'
    });
    assert.equal(resend.status, 200);
    assert.equal(resend.body.otp.devOtp, undefined);
    const expiredOtp = getCapturedOtp('9900112233');

    await query(
      `UPDATE otp_codes
       SET expires_at = NOW() - INTERVAL '1 minute'
       WHERE target = '9900112233' AND consumed_at IS NULL`
    );

    const expiredCheck = await request(app).post('/api/auth/otp/verify').send({
      identifier: '+919900112233',
      otp: expiredOtp,
      purpose: 'signup'
    });
    assert.equal(expiredCheck.status, 400);
    assert.equal(expiredCheck.body.error, 'OTP_EXPIRED');

    // Resend valid OTP and verify
    const resend2 = await request(app).post('/api/auth/otp/send').send({
      identifier: '99001 12233',
      purpose: 'signup'
    });
    assert.equal(resend2.status, 200);
    const validOtp = getCapturedOtp('9900112233');
    const verifyOk = await request(app).post('/api/auth/otp/verify').send({
      identifier: '+91 99001 12233',
      otp: validOtp,
      purpose: 'signup'
    });
    assert.equal(verifyOk.status, 200);
    assert.ok(verifyOk.body.token);

    // Sign in with spaced +91 mobile number also succeeds
    const signinMobile = await request(app).post('/api/auth/signin').send({
      identifier: '+91 99001 12233',
      password: 'Strong@Password1'
    });
    assert.equal(signinMobile.status, 200);
    assert.ok(signinMobile.body.token);

    // Invalid mobile returns actual server validation message
    const badMobile = await request(app).post('/api/auth/signup').send({
      fullName: 'Bad Mobile',
      mobile: '+91 12345',
      password: 'Strong@Password1'
    });
    assert.equal(badMobile.status, 400);
    assert.equal(badMobile.body.message, 'Enter a valid 10-digit mobile number.');

    // Used OTP cannot be reused
    const reuse = await request(app).post('/api/auth/otp/verify').send({
      identifier: '9900112233',
      otp: validOtp,
      purpose: 'signup'
    });
    assert.equal(reuse.status, 400);
    assert.equal(reuse.body.error, 'OTP_NOT_FOUND');
  });

  it('locks account after repeated login failures, supports forgot password via OTP, and enforces single active session', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Lockout Tester',
      email: 'lock@example.com',
      password: 'Init@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'lock@example.com',
      otp: getCapturedOtp('lock@example.com')
    });
    const firstToken = verify.body.token;

    // 5 wrong password attempts -> 5th locks account with 423
    for (let i = 0; i < 5; i += 1) {
      const failRes = await request(app).post('/api/auth/signin').send({
        identifier: 'lock@example.com',
        password: 'WrongPassword!'
      });
      assert.equal(failRes.status, i < 4 ? 401 : 423);
    }

    // Forgot password via OTP clears lock and sets new password
    const forgot = await request(app).post('/api/auth/forgot-password').send({
      identifier: 'lock@example.com'
    });
    assert.equal(forgot.status, 200);

    const reset = await request(app).post('/api/auth/reset-password').send({
      identifier: 'lock@example.com',
      otp: getCapturedOtp('lock@example.com'),
      newPassword: 'Reset@Password2'
    });
    assert.equal(reset.status, 200);

    // Sign in with new password -> produces new active session
    const signin2 = await request(app).post('/api/auth/signin').send({
      identifier: 'lock@example.com',
      password: 'Reset@Password2'
    });
    assert.equal(signin2.status, 200);
    assert.ok(signin2.body.token);

    // Old session token is superseded
    const oldSessionCheck = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${firstToken}`);
    assert.equal(oldSessionCheck.status, 401);
    assert.equal(oldSessionCheck.body.error, 'SESSION_SUPERSEDED');
  });

  it('enforces rate limits, 60s resend cooldown, hourly per-number limit, and fails honestly when OTP delivery fails', async () => {
    const strictApp = createApp({
      rateLimitOverrides: { loginMax: 2, otpMax: 2, otpHourlyMax: 2, windowMs: 60_000 }
    });

    await request(strictApp).post('/api/auth/signin').send({ identifier: 'x@y.com', password: '123' });
    await request(strictApp).post('/api/auth/signin').send({ identifier: 'x@y.com', password: '123' });
    const thirdLogin = await request(strictApp).post('/api/auth/signin').send({ identifier: 'x@y.com', password: '123' });
    assert.equal(thirdLogin.status, 429);

    await request(strictApp).post('/api/auth/otp/send').send({ identifier: 'x@y.com' });
    await request(strictApp).post('/api/auth/otp/send').send({ identifier: 'x@y.com' });
    const thirdOtp = await request(strictApp).post('/api/auth/otp/send').send({ identifier: 'x@y.com' });
    assert.equal(thirdOtp.status, 429);

    // 60-second resend cooldown + hourly per-number cap
    const cooldownApp = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, otpHourlyMax: 100 },
      otpOptions: { cooldownSeconds: 60, hourlyTargetMax: 2 }
    });
    const s1 = await request(cooldownApp).post('/api/auth/signup').send({
      fullName: 'Cooldown Student',
      mobile: '9876501234',
      password: 'Strong@Password1'
    });
    assert.equal(s1.status, 201);
    assert.equal(s1.body.otp.devOtp, undefined);

    const immediateResend = await request(cooldownApp).post('/api/auth/otp/send').send({
      identifier: '9876501234',
      purpose: 'signup'
    });
    assert.equal(immediateResend.status, 429);
    assert.equal(immediateResend.body.error, 'OTP_RESEND_COOLDOWN');
    assert.ok(immediateResend.body.retryAfterSeconds >= 1);

    // Backdate created_at by 61s to test hourly per-number cap (max 2)
    await query(
      `UPDATE otp_codes SET created_at = NOW() - INTERVAL '2 minutes' WHERE target = '9876501234'`
    );
    const secondSend = await request(cooldownApp).post('/api/auth/otp/send').send({
      identifier: '9876501234',
      purpose: 'signup'
    });
    assert.equal(secondSend.status, 200);

    await query(
      `UPDATE otp_codes SET created_at = NOW() - INTERVAL '2 minutes' WHERE target = '9876501234'`
    );
    const thirdHourly = await request(cooldownApp).post('/api/auth/otp/send').send({
      identifier: '9876501234',
      purpose: 'signup'
    });
    assert.equal(thirdHourly.status, 429);
    assert.equal(thirdHourly.body.error, 'OTP_HOURLY_LIMIT_EXCEEDED');

    // Delivery failure: mock sendOtp throwing -> returns 502 OTP_DELIVERY_FAILED and does not pretend sent
    setOtpSender(async () => {
      throw new Error('SMS gateway unavailable');
    });
    try {
      const failRes = await request(app).post('/api/auth/signup').send({
        fullName: 'Failed Sms User',
        mobile: '9876509999',
        password: 'Strong@Password1'
      });
      assert.equal(failRes.status, 502);
      assert.equal(failRes.body.error, 'OTP_DELIVERY_FAILED');
      const stored = await query(`SELECT id FROM otp_codes WHERE target = '9876509999'`);
      assert.equal(stored.rows.length, 0);
    } finally {
      setOtpSender(async (target, otp) => {
        sentOtps.set(target, otp);
      });
    }
  });

  it('runs the complete Python roadmap progression, chapter test gate, anti-cheat logging, attempt limit, and Maths Aptitude unlock', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Journey Student',
      email: 'journey@example.com',
      password: 'Journey@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'journey@example.com',
      otp: getCapturedOtp('journey@example.com')
    });
    const token = verify.body.token;

    // 1. Fetch subjects and select Python
    const subjRes = await request(app)
      .get('/api/subjects')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(subjRes.status, 200);
    const pythonSubj = subjRes.body.subjects.find((s) => s.slug === 'python');
    assert.ok(pythonSubj);

    const selectRes = await request(app)
      .post('/api/subjects/select')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: pythonSubj.id });
    assert.equal(selectRes.status, 200);

    const roadmap = selectRes.body.roadmap;
    assert.equal(roadmap.levels.length, 3);
    assert.equal(roadmap.levels[0].isUnlocked, true);
    assert.equal(roadmap.levels[1].isUnlocked, false);
    assert.equal(roadmap.levels[2].isUnlocked, false);
    assert.equal(roadmap.aptitudeGate.isUnlocked, false);

    const allChapters = roadmap.levels.flatMap((l) => l.chapters);
    assert.equal(allChapters.length, 6);
    assert.equal(allChapters[0].isUnlocked, true);
    assert.equal(allChapters[1].isUnlocked, false);

    // 2. Maths aptitude is locked before all levels are done
    const lockedApt = await request(app)
      .post('/api/tests/aptitude/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: pythonSubj.id });
    assert.equal(lockedApt.status, 403);
    assert.equal(lockedApt.body.error, 'APTITUDE_LOCKED');

    // 3. Chapter 2 is locked initially
    const lockedCh2 = await request(app)
      .get(`/api/chapters/${allChapters[1].id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(lockedCh2.status, 403);

    // 4. Chapter 1 learn screen has YouTube references and notes
    const learnCh1 = await request(app)
      .get(`/api/chapters/${allChapters[0].id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(learnCh1.status, 200);
    assert.ok(learnCh1.body.chapter.youtubeReferences.length >= 2);
    assert.ok(learnCh1.body.chapter.notesMarkdown.length > 50);

    // 5. Start Chapter 1 test, test concurrent session block, log tab switch, fail (<70%) -> Ch2 stays locked
    const startFail = await request(app)
      .post(`/api/tests/chapters/${allChapters[0].id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(startFail.status, 201);
    assert.equal(startFail.body.questions.length, 10);
    assert.equal(startFail.body.securityPolicy.screenshotBlockingFlag, true);
    assert.equal(startFail.body.securityPolicy.singleActiveSession, true);

    // Concurrent test attempt blocked
    const concurrentAttempt = await request(app)
      .post(`/api/tests/chapters/${allChapters[0].id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(concurrentAttempt.status, 409);
    assert.equal(concurrentAttempt.body.error, 'ACTIVE_TEST_SESSION_EXISTS');

    // Log proctoring tab switch
    const proctorRes = await request(app)
      .post(`/api/tests/${startFail.body.attempt.id}/proctoring-event`)
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'tab_switch', details: 'Switched tab' });
    assert.equal(proctorRes.status, 200);
    assert.equal(proctorRes.body.tabSwitchCount, 1);

    // Submit 5/10 correct (50% < 70%)
    const failSubmit = await answerTestCorrectly(token, startFail.body.attempt.id, startFail.body.questions, {
      desiredCorrectCount: 5
    });
    assert.equal(failSubmit.status, 200);
    assert.equal(failSubmit.body.attempt.passed, false);
    assert.equal(failSubmit.body.attempt.scorePercentage, 50);
    assert.equal(failSubmit.body.nextUnlockedChapter, null);

    // Confirm Ch2 is STILL locked
    const stillLockedCh2 = await request(app)
      .get(`/api/chapters/${allChapters[1].id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(stillLockedCh2.status, 403);

    // 6. Pass all 6 chapters sequentially (>= 70%)
    for (let i = 0; i < allChapters.length; i += 1) {
      const ch = allChapters[i];
      const startPass = await request(app)
        .post(`/api/tests/chapters/${ch.id}/start`)
        .set('Authorization', `Bearer ${token}`)
        .send({});
      assert.equal(startPass.status, 201);

      const submitPass = await answerTestCorrectly(token, startPass.body.attempt.id, startPass.body.questions, {
        desiredCorrectCount: 8 // 80% >= 70%
      });
      assert.equal(submitPass.status, 200);
      assert.equal(submitPass.body.attempt.passed, true);
      if (i < allChapters.length - 1) {
        assert.equal(submitPass.body.nextUnlockedChapter.id, allChapters[i + 1].id);
      } else {
        assert.equal(submitPass.body.aptitudeUnlocked, true);
      }
    }

    // 7. Start and submit Maths Aptitude Test
    const aptStart = await request(app)
      .post('/api/tests/aptitude/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: pythonSubj.id });
    assert.equal(aptStart.status, 201);
    assert.equal(aptStart.body.questions.length, 12);
    assert.equal(aptStart.body.attempt.screenshotBlockingEnabled, true);

    const aptSubmit = await answerTestCorrectly(token, aptStart.body.attempt.id, aptStart.body.questions, {
      desiredCorrectCount: 10
    });
    assert.equal(aptSubmit.status, 200);
    assert.equal(aptSubmit.body.attempt.scorePercentage, 83);
    assert.equal(aptSubmit.body.attempt.passed, true);

    // 8. History includes all saved attempts with topic, score, and date
    const histRes = await request(app)
      .get('/api/tests/history')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(histRes.status, 200);
    assert.equal(histRes.body.attempts.length, 8); // 1 fail + 6 passes + 1 aptitude
  });

  it('enforces limited attempts per chapter test', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Attempt Limiter',
      email: 'attempts@example.com',
      password: 'Limit@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'attempts@example.com',
      otp: getCapturedOtp('attempts@example.com')
    });
    const token = verify.body.token;

    const subjRes = await request(app)
      .get('/api/subjects')
      .set('Authorization', `Bearer ${token}`);
    const pythonSubj = subjRes.body.subjects.find((s) => s.slug === 'python');
    const selectRes = await request(app)
      .post('/api/subjects/select')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: pythonSubj.id });
    const ch1 = selectRes.body.roadmap.levels[0].chapters[0];

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const started = await request(app)
        .post(`/api/tests/chapters/${ch1.id}/start`)
        .set('Authorization', `Bearer ${token}`)
        .send({});
      assert.equal(started.status, 201);
      await answerTestCorrectly(token, started.body.attempt.id, started.body.questions, {
        desiredCorrectCount: 2
      });
    }

    const sixth = await request(app)
      .post(`/api/tests/chapters/${ch1.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(sixth.status, 403);
    assert.equal(sixth.body.error, 'ATTEMPT_LIMIT_REACHED');
  });

  it('never prints OTPs in console logs and delivers mobile OTP via TextBee SMS API', async () => {
    const prevMode = process.env.OTP_MODE;
    const prevEnv = process.env.NODE_ENV;
    const prevTextBeeKey = process.env.TEXTBEE_API_KEY;
    const prevTextBeeDevice = process.env.TEXTBEE_DEVICE_ID;
    const prevLog = console.log;
    const logs = [];

    resetOtpSender();
    console.log = (...args) => logs.push(args.join(' '));
    try {
      // Even if OTP_MODE=console is set, console mode stays disabled and OTP is never logged
      process.env.OTP_MODE = 'console';
      process.env.NODE_ENV = 'development';
      delete process.env.TEXTBEE_API_KEY;
      delete process.env.TEXTBEE_DEVICE_ID;
      assert.equal(isConsoleOtpMode(), false);

      await assert.rejects(
        () => sendOtp('9876543210', '654321'),
        /SMS verification service is not configured/
      );
      assert.equal(
        logs.some((line) => line.includes('654321')),
        false
      );

      // TextBee SMS sends POST to device send-sms endpoint with x-api-key and +91 recipient
      process.env.TEXTBEE_API_KEY = 'test-textbee-secret';
      process.env.TEXTBEE_DEVICE_ID = 'dev-device-123';
      const calls = [];
      const res = await sendSmsViaTextBee('9876543210', '654321', {
        fetchImpl: async (url, init) => {
          calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
          return { ok: true, status: 200, json: async () => ({ data: { success: true } }) };
        }
      });

      assert.equal(res.mode, 'textbee');
      assert.equal(calls.length, 1);
      assert.equal(
        calls[0].url,
        'https://api.textbee.dev/api/v1/gateway/devices/dev-device-123/send-sms'
      );
      assert.equal(calls[0].headers['x-api-key'], 'test-textbee-secret');
      assert.deepEqual(calls[0].body.recipients, ['+919876543210']);
      assert.ok(calls[0].body.message.includes('654321'));
      assert.equal(
        logs.some((line) => line.includes('654321') || line.includes('test-textbee-secret')),
        false
      );
    } finally {
      console.log = prevLog;
      if (prevMode === undefined) delete process.env.OTP_MODE;
      else process.env.OTP_MODE = prevMode;
      process.env.NODE_ENV = prevEnv;
      if (prevTextBeeKey === undefined) delete process.env.TEXTBEE_API_KEY;
      else process.env.TEXTBEE_API_KEY = prevTextBeeKey;
      if (prevTextBeeDevice === undefined) delete process.env.TEXTBEE_DEVICE_ID;
      else process.env.TEXTBEE_DEVICE_ID = prevTextBeeDevice;
      setOtpSender(async (target, otp) => {
        sentOtps.set(target, otp);
      });
    }
  });
});
