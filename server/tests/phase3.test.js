import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';
process.env.AI_MODE = 'mock';

import { closeDb, query } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { resetOtpSender, setOtpSender } from '../src/otp.js';
import {
  DEMO_MODE_LABEL,
  ESTIMATE_LABEL,
  SAFE_AI_FALLBACK_MESSAGE,
  evaluateInterviewAnswers
} from '../src/services/aiService.js';

let app;
const sentOtps = new Map();

describe('SkillnaviX Phase 3 AI Core API', () => {
  before(async () => {
    setOtpSender(async (target, otp) => {
      sentOtps.set(target, otp);
    });
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, otpHourlyMax: 100, aiMax: 100 },
      otpOptions: { cooldownSeconds: 0, hourlyTargetMax: 50 }
    });
  });

  after(async () => {
    resetOtpSender();
    await closeDb();
  });

  it('lists 15+ sample companies, performs level check allowing continue, requires consent, encrypts answers, and saves demo-labelled scores', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'AI Interview Student',
      email: 'ai.student@example.com',
      password: 'Strong@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'ai.student@example.com',
      otp: sentOtps.get('ai.student@example.com')
    });
    const token = verify.body.token;

    // 1. Curated list of 15-20 companies
    const compRes = await request(app)
      .get('/api/interviews/companies')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(compRes.status, 200);
    assert.ok(compRes.body.companies.length >= 15);
    assert.equal(compRes.body.runtime.modeLabel, DEMO_MODE_LABEL);

    const google = compRes.body.companies.find((c) => c.slug === 'google');
    assert.ok(google);
    assert.equal(google.isSample, true);
    const backendRole = google.roles[0];

    // 2. Level check: student has 0 score -> suggests study plan, but can still continue
    const lvlRes = await request(app)
      .get(`/api/interviews/level-check?companyRoleId=${backendRole.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(lvlRes.status, 200);
    assert.equal(lvlRes.body.levelCheckPassed, false);
    assert.equal(lvlRes.body.canContinue, true);
    assert.equal(lvlRes.body.studyPlanUrl, '/study-plan');

    // 3. Consent required to start interview
    const noConsent = await request(app)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyRoleId: backendRole.id, consentGiven: false });
    assert.equal(noConsent.status, 400);
    assert.equal(noConsent.body.error, 'CONSENT_REQUIRED');

    // 4. Start full AI mock interview (continue despite low level)
    const startRes = await request(app)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyRoleId: backendRole.id, consentGiven: true });
    assert.equal(startRes.status, 201);
    const interview = startRes.body.interview;
    assert.equal(interview.questions.length, 5);
    assert.equal(interview.noRawAudio, true);
    assert.equal(interview.isDemoMode, true);
    assert.equal(interview.modeLabel, DEMO_MODE_LABEL);

    // 5. Submit text-only answers (include filler words in q1 to test detection)
    const secretPhrase = 'SECRET_PLAINTEXT_ANSWER_CHECK_991';
    const answers = interview.questions.map((q, idx) => ({
      questionId: q.id,
      answerText:
        idx === 0
          ? `Um, basically ${secretPhrase}, like we use hash maps for O(1) lookup, for example caching user sessions.`
          : `For ${q.skillName}, I profile queries first, add indexes, and verify with unit tests for example in Pytest.`
    }));

    const submitRes = await request(app)
      .post(`/api/interviews/${interview.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ consentGiven: true, answers });
    assert.equal(submitRes.status, 200);
    const evaluated = submitRes.body.interview;
    assert.equal(evaluated.status, 'submitted');
    assert.equal(evaluated.isDemoMode, true);
    assert.equal(evaluated.modeLabel, DEMO_MODE_LABEL);
    assert.equal(evaluated.evaluations.length, 5);
    assert.ok(evaluated.evaluations[0].fillerWords.length >= 2);
    assert.ok(evaluated.evaluations[0].score >= 0 && evaluated.evaluations[0].score <= 10);
    assert.ok(evaluated.evaluations[0].modelAnswer.includes(DEMO_MODE_LABEL));

    // 6. Verify answers are encrypted at rest in DB (no raw plaintext stored)
    const dbRow = await query('SELECT encrypted_answers, mode_label FROM mock_interviews WHERE id = $1', [
      interview.id
    ]);
    assert.equal(dbRow.rows[0].mode_label, DEMO_MODE_LABEL);
    assert.ok(dbRow.rows[0].encrypted_answers.startsWith('v1:'));
    assert.equal(dbRow.rows[0].encrypted_answers.includes(secretPhrase), false);

    // 7. History contains saved session
    const histRes = await request(app)
      .get('/api/interviews/history')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(histRes.status, 200);
    assert.equal(histRes.body.interviews.length, 1);
    assert.equal(histRes.body.interviews[0].modeLabel, DEMO_MODE_LABEL);
  });

  it('logs a real failed interview with consent, encrypts report, and labels result as estimate', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;

    const noConsent = await request(app)
      .post('/api/interviews/failures')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyName: 'Razorpay',
        roleName: 'Backend Engineer',
        questionsAsked: 'Explain database transactions',
        studentAnswers: 'I forgot isolation levels',
        consentGiven: false
      });
    assert.equal(noConsent.status, 400);

    const secretFailText = 'PRIVATE_FAILED_ANSWER_992';
    const failRes = await request(app)
      .post('/api/interviews/failures')
      .set('Authorization', `Bearer ${token}`)
      .send({
        companyName: 'Razorpay',
        roleName: 'Backend Engineer',
        questionsAsked: 'Explain SQL transactions and Python decorators.',
        studentAnswers: `${secretFailText} I mixed up isolation levels and could not write a decorator.`,
        consentGiven: true
      });
    assert.equal(failRes.status, 201);
    assert.equal(failRes.body.review.estimateLabel, ESTIMATE_LABEL);
    assert.equal(failRes.body.review.modeLabel, DEMO_MODE_LABEL);
    assert.ok(failRes.body.review.weakAreas.length >= 1);
    assert.ok(failRes.body.review.fixPlan.length >= 1);

    const dbFail = await query('SELECT encrypted_report FROM interview_failure_reviews WHERE id = $1', [
      failRes.body.review.id
    ]);
    assert.ok(dbFail.rows[0].encrypted_report.startsWith('v1:'));
    assert.equal(dbFail.rows[0].encrypted_report.includes(secretFailText), false);
  });

  it('returns safe fallback message when live LLM returns invalid JSON and enforces AI rate limits', async () => {
    const prevMode = process.env.AI_MODE;
    const prevKey = process.env.LLM_API_KEY;
    process.env.AI_MODE = 'live';
    process.env.LLM_API_KEY = 'sk-test-fake-key-for-unit-test';

    try {
      await assert.rejects(
        () =>
          evaluateInterviewAnswers(
            {
              company: { name: 'Google (Sample)', industry: 'Tech' },
              role: { title: 'Backend' },
              questions: [{ id: 'q1', skillName: 'DSA', prompt: 'Explain hash maps?' }],
              answers: [{ questionId: 'q1', answerText: 'Key value lookup.' }]
            },
            {
              fetchImpl: async () => ({
                ok: true,
                json: async () => ({ choices: [{ message: { content: 'NOT VALID JSON {{' } }] })
              })
            }
          ),
        (err) => err.code === 'AI_INVALID_RESPONSE' && err.message === SAFE_AI_FALLBACK_MESSAGE
      );
    } finally {
      process.env.AI_MODE = prevMode;
      if (prevKey === undefined) delete process.env.LLM_API_KEY;
      else process.env.LLM_API_KEY = prevKey;
    }

    // Rate limiting check on AI endpoints
    const strictApp = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, aiMax: 2, windowMs: 60_000 }
    });
    const signin = await request(strictApp).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;

    await request(strictApp)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyRoleId: 1, consentGiven: false });
    await request(strictApp)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyRoleId: 1, consentGiven: false });
    const third = await request(strictApp)
      .post('/api/interviews/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyRoleId: 1, consentGiven: false });
    assert.equal(third.status, 429);
    assert.equal(third.body.error, 'AI_RATE_LIMIT_EXCEEDED');
  });
});
