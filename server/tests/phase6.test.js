import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';
process.env.AI_MODE = 'mock';

import { closeDb, query, resolvePgSslConfig } from '../src/db/index.js';
import { validateProductionConfig } from '../src/config.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { resetOtpSender, setOtpSender } from '../src/otp.js';

let app;
const sentOtps = new Map();

describe('SkillnaviX Phase 6 Launch API', () => {
  before(async () => {
    setOtpSender(async (target, otp) => {
      sentOtps.set(target, otp);
    });
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: {
        loginMax: 100,
        otpMax: 100,
        otpHourlyMax: 100,
        aiMax: 100,
        chatMax: 100,
        feedbackMax: 100,
        generalMax: 500
      },
      otpOptions: { cooldownSeconds: 0, hourlyTargetMax: 50 }
    });
  });

  after(async () => {
    resetOtpSender();
    await closeDb();
  });

  it('transcribes voice interview answers with consent, analyses filler/grammar/clarity, and never stores raw audio', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;

    // Consent required
    const noConsent = await request(app)
      .post('/api/interviews/transcribe')
      .set('Authorization', `Bearer ${token}`)
      .send({
        audioBase64: Buffer.from('mock-audio-bytes').toString('base64'),
        consentGiven: false
      });
    assert.equal(noConsent.status, 400);
    assert.equal(noConsent.body.error, 'CONSENT_REQUIRED');

    // Transient audio payload -> transcribed & purged immediately
    const audioRes = await request(app)
      .post('/api/interviews/transcribe')
      .set('Authorization', `Bearer ${token}`)
      .send({
        audioBase64: Buffer.from('transient-webm-audio-data').toString('base64'),
        mimeType: 'audio/webm',
        consentGiven: true
      });
    assert.equal(audioRes.status, 200);
    assert.equal(audioRes.body.audioDeleted, true);
    assert.equal(audioRes.body.audioStored, false);
    assert.ok(audioRes.body.transcript.length > 10);
    assert.ok(audioRes.body.speechAnalysis.clarityScore >= 1);

    // Filler-word & grammar analysis on spoken transcript
    const fillerRes = await request(app)
      .post('/api/interviews/transcribe')
      .set('Authorization', `Bearer ${token}`)
      .send({
        transcriptText: 'Um, basically like I use hash maps for fast lookup',
        consentGiven: true
      });
    assert.equal(fillerRes.status, 200);
    assert.ok(fillerRes.body.speechAnalysis.fillerWords.length >= 3);
    assert.ok(fillerRes.body.speechAnalysis.grammarFeedback.toLowerCase().includes('filler'));
  });

  it('flags iOS screenshot events and supports Android FLAG_SECURE proctoring telemetry on tests', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Mobile Proctoring Student',
      email: 'mobile.proctor@example.com',
      password: 'Strong@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'mobile.proctor@example.com',
      otp: sentOtps.get('mobile.proctor@example.com')
    });
    const token = verify.body.token;

    const subjectsRes = await request(app)
      .get('/api/subjects')
      .set('Authorization', `Bearer ${token}`);
    const python = subjectsRes.body.subjects.find((s) => s.slug === 'python');
    await request(app)
      .post('/api/subjects/select')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: python.id });

    const roadmapRes = await request(app)
      .get('/api/roadmap')
      .set('Authorization', `Bearer ${token}`);
    const levels = roadmapRes.body.roadmap?.levels || roadmapRes.body.levels;
    const ch1 = levels[0].chapters[0];

    const startRes = await request(app)
      .post(`/api/tests/chapters/${ch1.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(startRes.status, 201);
    assert.equal(startRes.body.securityPolicy.androidSecureWindowFlag, true);
    assert.equal(startRes.body.securityPolicy.iosScreenshotDetectionFlag, true);

    const attemptId = startRes.body.attempt.id;

    // Android FLAG_SECURE telemetry (not a violation)
    const androidEv = await request(app)
      .post(`/api/tests/${attemptId}/proctoring-event`)
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'android_secure_flag_enabled', details: 'FLAG_SECURE active' });
    assert.equal(androidEv.status, 200);
    assert.equal(androidEv.body.screenshotFlagged, false);

    // iOS screenshot detection flags attempt & warns student
    const iosEv = await request(app)
      .post(`/api/tests/${attemptId}/proctoring-event`)
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'ios_screenshot_detected', details: 'UIApplicationUserDidTakeScreenshot' });
    assert.equal(iosEv.status, 200);
    assert.equal(iosEv.body.screenshotFlagged, true);
    assert.equal(iosEv.body.screenshotFlagCount, 1);
    assert.ok(iosEv.body.warning.includes('WARNING'));

    const dbAttempt = await query(
      'SELECT screenshot_flagged, screenshot_flag_count FROM test_attempts WHERE id = $1',
      [attemptId]
    );
    assert.equal(dbAttempt.rows[0].screenshot_flagged, true);
    assert.equal(dbAttempt.rows[0].screenshot_flag_count, 1);
  });

  it('enforces HTTPS when configured, sets HSTS headers, records privacy consent, and protects metrics', async () => {
    const prevEnforce = process.env.ENFORCE_HTTPS;
    process.env.ENFORCE_HTTPS = 'true';
    try {
      const httpReq = await request(app).get('/api/health');
      assert.equal(httpReq.status, 403);
      assert.equal(httpReq.body.error, 'HTTPS_REQUIRED');

      const httpsReq = await request(app)
        .get('/api/health')
        .set('X-Forwarded-Proto', 'https');
      assert.equal(httpsReq.status, 200);
      assert.equal(httpsReq.body.phase, 6);
      assert.ok(httpsReq.headers['strict-transport-security']);
    } finally {
      if (prevEnforce === undefined) delete process.env.ENFORCE_HTTPS;
      else process.env.ENFORCE_HTTPS = prevEnforce;
    }

    const stuSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'diya.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const stuToken = stuSignin.body.token;

    // Privacy policy consent endpoint
    const consentRes = await request(app)
      .post('/api/auth/privacy-consent')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ accepted: true, tpoConsent: true, companyOptIn: false });
    assert.equal(consentRes.status, 200);
    assert.ok(consentRes.body.user.privacyPolicyAcceptedAt);
    assert.ok(consentRes.body.user.privacyPolicyVersion);

    // Metrics endpoint restricted to TPO / Admin
    const forbiddenMetrics = await request(app)
      .get('/api/health/metrics')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(forbiddenMetrics.status, 403);
  });

  it('supports in-app pilot feedback and strictly anonymous usage analytics with zero PII', async () => {
    const stuSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'meera.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const stuToken = stuSignin.body.token;

    // Submit pilot feedback
    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({
        category: 'ux',
        rating: 5,
        pagePath: '/interviews',
        message: 'Voice interview transcription and filler word hints worked smoothly!'
      });
    assert.equal(fbRes.status, 201);
    assert.equal(fbRes.body.feedback.rating, 5);

    const myFb = await request(app)
      .get('/api/feedback/my')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(myFb.status, 200);
    assert.equal(myFb.body.feedback.length, 1);

    // Record anonymous analytics event — attempt to sneak PII into metadata, verify it is stripped!
    const evRes = await request(app)
      .post('/api/analytics/event')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({
        eventType: 'simulator_run',
        subjectSlug: 'python',
        metadata: {
          email: 'meera.sample@skillnavix.local',
          userId: 999,
          name: 'Meera Iyer',
          targetSkill: 'dsa'
        }
      });
    assert.equal(evRes.status, 201);
    assert.equal(evRes.body.event.metadata.email, undefined);
    assert.equal(evRes.body.event.metadata.userId, undefined);
    assert.equal(evRes.body.event.metadata.name, undefined);
    assert.equal(evRes.body.event.metadata.targetSkill, 'dsa');

    // TPO accesses anonymous analytics overview & metrics
    const tpoSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'tpo.sample@skillnavix.local',
      password: 'Tpo@Sample1'
    });
    const tpoToken = tpoSignin.body.token;

    const overview = await request(app)
      .get('/api/analytics/overview?days=30')
      .set('Authorization', `Bearer ${tpoToken}`);
    assert.equal(overview.status, 200);
    assert.ok(overview.body.activeStudents.totalVerifiedStudents >= 4);
    assert.ok(typeof overview.body.testPassRates.overallPassRatePercentage === 'number');
    assert.ok(overview.body.chapterDropOffs.length > 0);
    assert.ok(overview.body.pilotFeedbackOverview.totalFeedback >= 1);

    // Strictly zero PII anywhere in analytics overview
    const serialized = JSON.stringify(overview.body);
    assert.equal(serialized.includes('meera.sample@skillnavix.local'), false);
    assert.equal(serialized.includes('Meera Iyer'), false);
    assert.equal(serialized.includes('aarav.sample@skillnavix.local'), false);

    const metricsRes = await request(app)
      .get('/api/health/metrics')
      .set('Authorization', `Bearer ${tpoToken}`);
    assert.equal(metricsRes.status, 200);
    assert.ok(metricsRes.body.metrics.totalRequests >= 1);
  });

  it('enforces production Render/Neon safeguards (blocks pglite, console OTP, weak JWT; enables Neon SSL)', () => {
    // Production rejects missing DATABASE_URL, pglite, console OTP mode, and weak JWT_SECRET
    assert.throws(
      () =>
        validateProductionConfig({
          NODE_ENV: 'production',
          DB_DRIVER: 'pglite',
          OTP_MODE: 'console',
          JWT_SECRET: 'short'
        }),
      /DATABASE_URL is required|pglite is forbidden|OTP_MODE=console is forbidden/
    );

    // Valid production config passes cleanly
    assert.doesNotThrow(() =>
      validateProductionConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require',
        JWT_SECRET: 'a-very-strong-production-jwt-secret-key-123456',
        OTP_MODE: 'sms'
      })
    );

    // Neon URL automatically enables SSL; localhost disables SSL by default
    const neonSsl = resolvePgSslConfig(
      'postgresql://user:pass@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require',
      { NODE_ENV: 'production' }
    );
    assert.equal(typeof neonSsl, 'object');
    assert.equal(neonSsl.rejectUnauthorized, false);

    const localSsl = resolvePgSslConfig('postgresql://postgres:pass@localhost:5432/skillnavix', {
      NODE_ENV: 'production'
    });
    assert.equal(localSsl, false);
  });
});
