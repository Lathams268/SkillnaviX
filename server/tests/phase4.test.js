import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';
process.env.EXPOSE_DEV_OTP = 'true';
process.env.AI_MODE = 'mock';

import { closeDb, query } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import {
  extractCanonicalSkills,
  generateJobAlertsForStudent,
  syncJobListings
} from '../src/services/jobService.js';
import { getMasterSkillsWithSynonyms } from '../src/services/skillService.js';
import {
  askDoubtQuestion,
  SAFE_DOUBT_CHAT_FALLBACK
} from '../src/services/doubtChatService.js';

let app;

describe('SkillnaviX Phase 4 Ecosystem API', () => {
  before(async () => {
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, aiMax: 100, chatMax: 100 }
    });
  });

  after(async () => {
    await closeDb();
  });

  it('lists 15-20 curated recruiters, syncs official APIs with deduplication, rejects LinkedIn/Naukri, and hides backend API keys', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(signin.status, 200);
    const token = signin.body.token;

    const recRes = await request(app)
      .get('/api/jobs/recruiters')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(recRes.status, 200);
    assert.ok(recRes.body.recruiters.length >= 15 && recRes.body.recruiters.length <= 20);
    assert.equal(recRes.body.sources.adzuna.officialApi, true);
    assert.equal(recRes.body.sources.jooble.officialApi, true);
    assert.equal(recRes.body.sources.ncs.officialApi, true);
    // Ensure no scraped portals appear in curated recruiters
    for (const r of recRes.body.recruiters) {
      assert.equal(/linkedin\.com|naukri\.com/i.test(r.careersUrl), false);
    }

    // Verify canonical skill extraction collapses synonyms (JS = JavaScript = ES6)
    const masterSkills = await getMasterSkillsWithSynonyms();
    const extracted = extractCanonicalSkills(
      {
        title: 'Frontend JS & ES6 Intern',
        description: 'Build apps with JavaScript, ES6, and PostgreSQL',
        rawSkills: ['JS', 'JavaScript', 'ES6', 'SQL']
      },
      masterSkills
    );
    const jsMatches = extracted.filter((s) => s.slug === 'javascript');
    const sqlMatches = extracted.filter((s) => s.slug === 'sql-databases');
    assert.equal(jsMatches.length, 1);
    assert.equal(sqlMatches.length, 1);

    // Run syncJobListings with mocked official APIs + duplicates + disallowed LinkedIn/Naukri entries
    const prevAdzId = process.env.ADZUNA_APP_ID;
    const prevAdzKey = process.env.ADZUNA_APP_KEY;
    const prevJooble = process.env.JOOBLE_API_KEY;
    const prevNcsKey = process.env.NCS_API_KEY;
    const prevNcsUrl = process.env.NCS_API_URL;

    process.env.ADZUNA_APP_ID = 'secret-adzuna-id';
    process.env.ADZUNA_APP_KEY = 'secret-adzuna-key';
    process.env.JOOBLE_API_KEY = 'secret-jooble-key';
    process.env.NCS_API_KEY = 'secret-ncs-key';
    process.env.NCS_API_URL = 'https://ncs.gov.in/api/v1/jobs';

    const mockFetch = async (url) => {
      const u = String(url);
      if (u.includes('api.adzuna.com')) {
        return {
          ok: true,
          json: async () => ({
            results: [
              {
                id: 'adz-101',
                title: 'Python API Intern',
                company: { display_name: 'Acme Cloud' },
                location: { display_name: 'Bengaluru' },
                description: 'Need Python Basics and SQL databases.',
                redirect_url: 'https://acme.example.com/jobs/101'
              },
              {
                id: 'adz-102-dup',
                title: 'Python API Intern',
                company: { display_name: 'Acme Cloud' },
                location: { display_name: 'Bengaluru' },
                description: 'Duplicate entry for dedupe verification.',
                redirect_url: 'https://acme.example.com/jobs/101'
              }
            ]
          })
        };
      }
      if (u.includes('jooble.org')) {
        return {
          ok: true,
          json: async () => ({
            jobs: [
              {
                id: 'jbl-201',
                title: 'JavaScript Intern',
                company: 'Beta Labs',
                location: 'Remote',
                snippet: 'Use JS, ES6, and Pytest.',
                link: 'https://betalabs.example.com/careers/201'
              },
              {
                id: 'jbl-bad-scrape',
                title: 'Scraped Listing',
                company: 'Bad Corp',
                location: 'India',
                snippet: 'Python',
                link: 'https://www.linkedin.com/jobs/view/99999'
              }
            ]
          })
        };
      }
      if (u.includes('ncs.gov.in')) {
        return {
          ok: true,
          json: async () => ({
            jobs: [
              {
                id: 'ncs-301',
                title: 'Junior Python Engineer',
                company: 'GovTech India',
                location: 'Delhi',
                description: 'Python Fundamentals and PostgreSQL',
                applyUrl: 'https://ncs.gov.in/jobs/301'
              }
            ]
          })
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    };

    try {
      const run = await syncJobListings({
        triggerType: 'test',
        fetchImpl: mockFetch,
        extraListings: [
          {
            source: 'naukri',
            companyName: 'Disallowed Source',
            title: 'Should Reject',
            applyUrl: 'https://www.naukri.com/job/123',
            description: 'Python'
          }
        ],
        runAlerts: false
      });

      assert.equal(run.insertedCount, 3);
      assert.equal(run.dedupedCount, 1);
      assert.equal(run.rejectedCount, 2);

      // Verify backend keys are NEVER leaked to client endpoints
      const checkSourcesRes = await request(app)
        .get('/api/jobs/recruiters')
        .set('Authorization', `Bearer ${token}`);
      const serialized = JSON.stringify(checkSourcesRes.body);
      assert.equal(serialized.includes('secret-adzuna-key'), false);
      assert.equal(serialized.includes('secret-jooble-key'), false);
      assert.equal(serialized.includes('secret-ncs-key'), false);
    } finally {
      if (prevAdzId === undefined) delete process.env.ADZUNA_APP_ID;
      else process.env.ADZUNA_APP_ID = prevAdzId;
      if (prevAdzKey === undefined) delete process.env.ADZUNA_APP_KEY;
      else process.env.ADZUNA_APP_KEY = prevAdzKey;
      if (prevJooble === undefined) delete process.env.JOOBLE_API_KEY;
      else process.env.JOOBLE_API_KEY = prevJooble;
      if (prevNcsKey === undefined) delete process.env.NCS_API_KEY;
      else process.env.NCS_API_KEY = prevNcsKey;
      if (prevNcsUrl === undefined) delete process.env.NCS_API_URL;
      else process.env.NCS_API_URL = prevNcsUrl;
    }
  });

  it('computes skill match % with 50% gate, links missing skills to study plan, checks year/domain eligibility, and sends deduplicated job alerts', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;
    const userId = signin.body.user.id;

    // Aarav is Year 3, Python track, proficient in Python Fundamentals (90) & Functions & Collections (70)
    const jobsRes = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(jobsRes.status, 200);
    assert.ok(jobsRes.body.listings.length >= 10);

    // Zerodha Python Backend Intern requires Python Fundamentals, Functions & Collections, SQL -> 2/3 = 67% (>= 50%)
    const zerodha = jobsRes.body.listings.find((j) => j.companyName === 'Zerodha');
    assert.ok(zerodha);
    assert.equal(zerodha.matchPercentage, 67);
    assert.equal(zerodha.meetsSkillThreshold, true);
    assert.equal(zerodha.canContinue, true);
    assert.equal(zerodha.eligibility.yearEligible, true);
    assert.equal(zerodha.eligibility.domainEligible, true);
    assert.equal(zerodha.alertEligible, true);
    assert.equal(zerodha.missingSkills.length, 1);
    assert.equal(zerodha.missingSkills[0].slug, 'sql-databases');

    // Google SWE Intern requires DSA, Python Fundamentals, AsyncIO, Pytest -> 1/4 = 25% (< 50%)
    const google = jobsRes.body.listings.find((j) => j.companyName === 'Google');
    assert.ok(google);
    assert.equal(google.matchPercentage, 25);
    assert.equal(google.meetsSkillThreshold, false);
    assert.equal(google.canContinue, false);
    assert.equal(google.studyPlanLink, '/study-plan');
    assert.equal(google.missingSkills.length, 3);

    // Infosys Specialist is Year 4 only -> Year 3 Aarav is NOT year-eligible
    const infosys = jobsRes.body.listings.find((j) => j.companyName === 'Infosys Specialist');
    assert.ok(infosys);
    assert.equal(infosys.eligibility.yearEligible, false);
    assert.equal(infosys.eligibility.isEligible, false);

    // Trigger job alerts -> creates in-app alert with role, company, applyLink, missingSkills
    const alertCheck1 = await request(app)
      .post('/api/jobs/alerts/check')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(alertCheck1.status, 200);
    assert.ok(alertCheck1.body.alertsCreated >= 1);

    const zerodhaAlert = alertCheck1.body.allAlerts.find((a) => a.company === 'Zerodha');
    assert.ok(zerodhaAlert);
    assert.equal(zerodhaAlert.role, 'Python Backend Intern');
    assert.equal(zerodhaAlert.applyLink, 'https://zerodha.tech/');
    assert.ok(zerodhaAlert.missingSkills.includes('SQL & Databases'));

    // Re-running alert check does not create duplicate alerts
    const alertCheck2 = await request(app)
      .post('/api/jobs/alerts/check')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(alertCheck2.status, 200);
    assert.equal(alertCheck2.body.alertsCreated, 0);

    // Verify optional email delivery when EMAIL_SERVICE_ENABLED + EMAIL_WEBHOOK_URL are configured
    const prevEmailEnabled = process.env.EMAIL_SERVICE_ENABLED;
    const prevWebhook = process.env.EMAIL_WEBHOOK_URL;
    let emailWebhookCalled = false;
    process.env.EMAIL_SERVICE_ENABLED = 'true';
    process.env.EMAIL_WEBHOOK_URL = 'https://mailer.example.com/send';
    try {
      await query("DELETE FROM notifications WHERE user_id = $1 AND type = 'job_alert'", [userId]);
      const emailAlertRes = await generateJobAlertsForStudent(userId, {
        fetchImpl: async () => {
          emailWebhookCalled = true;
          return { ok: true, status: 200 };
        }
      });
      assert.equal(emailWebhookCalled, true);
      assert.ok(emailAlertRes.alerts.some((a) => a.emailSent === true));
    } finally {
      if (prevEmailEnabled === undefined) delete process.env.EMAIL_SERVICE_ENABLED;
      else process.env.EMAIL_SERVICE_ENABLED = prevEmailEnabled;
      if (prevWebhook === undefined) delete process.env.EMAIL_WEBHOOK_URL;
      else process.env.EMAIL_WEBHOOK_URL = prevWebhook;
    }
  });

  it('provides 24/7 roadmap-scoped doubt chat with history, out-of-scope guard, safe fallback on AI failure, and rate limiting', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'meera.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(signin.status, 200);
    const token = signin.body.token;
    const userId = signin.body.user.id;

    // 1. In-scope Python doubt
    const ask1 = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Can you explain Python decorators and generators?' });
    assert.equal(ask1.status, 201);
    assert.equal(ask1.body.inScope, true);
    assert.equal(ask1.body.isFallback, false);
    assert.ok(ask1.body.assistantMessage.content.length > 20);

    // 2. Out-of-scope question is politely blocked
    const askOut = await request(app)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Who won the latest cricket world cup match and what movie should I watch?' });
    assert.equal(askOut.status, 201);
    assert.equal(askOut.body.inScope, false);
    assert.ok(askOut.body.assistantMessage.content.toLowerCase().includes('scoped'));

    // 3. Saved chat history persists all messages
    const hist = await request(app)
      .get('/api/chat/messages')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(hist.status, 200);
    assert.equal(hist.body.messages.length, 4);

    // 4. Live AI failure triggers safe fallback message without crashing
    const prevMode = process.env.AI_MODE;
    const prevKey = process.env.LLM_API_KEY;
    process.env.AI_MODE = 'live';
    process.env.LLM_API_KEY = 'fake-live-key';
    try {
      const failResult = await askDoubtQuestion(
        userId,
        { message: 'How does Python asyncio event loop work?' },
        { fetchImpl: async () => ({ ok: false, status: 503 }) }
      );
      assert.equal(failResult.isFallback, true);
      assert.equal(failResult.fallbackMessage, SAFE_DOUBT_CHAT_FALLBACK);
      assert.equal(failResult.assistantMessage.content, SAFE_DOUBT_CHAT_FALLBACK);
    } finally {
      process.env.AI_MODE = prevMode;
      if (prevKey === undefined) delete process.env.LLM_API_KEY;
      else process.env.LLM_API_KEY = prevKey;
    }

    // 5. Rate limit enforcement on /api/chat/ask
    const limitedApp = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, aiMax: 100, chatMax: 2 }
    });
    const r1 = await request(limitedApp)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Explain Python lists' });
    const r2 = await request(limitedApp)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Explain Python tuples' });
    const r3 = await request(limitedApp)
      .post('/api/chat/ask')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Explain Python dicts' });
    assert.equal(r1.status, 201);
    assert.equal(r2.status, 201);
    assert.equal(r3.status, 429);
    assert.equal(r3.body.error, 'CHAT_RATE_LIMIT_EXCEEDED');
  });

  it('enforces TPO role, respects student consent, and serves aggregate anonymised batch metrics with zero PII', async () => {
    // Student cannot access TPO dashboard
    const stuSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'rohan.unassigned@skillnavix.local',
      password: 'Student@Sample1'
    });
    const stuToken = stuSignin.body.token;
    const forbidden = await request(app)
      .get('/api/tpo/dashboard')
      .set('Authorization', `Bearer ${stuToken}`);
    assert.equal(forbidden.status, 403);

    // TPO signs in
    const tpoSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'tpo.sample@skillnavix.local',
      password: 'Tpo@Sample1'
    });
    assert.equal(tpoSignin.status, 200);
    assert.equal(tpoSignin.body.user.role, 'tpo');
    const tpoToken = tpoSignin.body.token;

    const dash1 = await request(app)
      .get('/api/tpo/dashboard')
      .set('Authorization', `Bearer ${tpoToken}`);
    assert.equal(dash1.status, 200);

    // Seed has 4 sample students: Aarav, Diya, Meera (consented=3), Rohan (optedOut=1)
    assert.equal(dash1.body.consentSummary.totalStudents, 4);
    assert.equal(dash1.body.consentSummary.consentedStudents, 3);
    assert.equal(dash1.body.consentSummary.optedOutStudents, 1);

    // Batch-level metrics present
    assert.ok(dash1.body.mostCommonMissingSkills.length > 0);
    assert.ok(typeof dash1.body.batchProgress.averageCompletionPercentage === 'number');
    assert.ok(typeof dash1.body.batchProgress.averageSkillScore === 'number');
    assert.ok(dash1.body.roleReadiness.length >= 3);
    const pyRole = dash1.body.roleReadiness.find((r) => r.slug === 'python-backend-developer');
    assert.ok(pyRole);
    assert.ok(pyRole.readyStudentsCount >= 1);

    // Strictly zero PII in TPO response
    const rawJson = JSON.stringify(dash1.body);
    assert.equal(rawJson.includes('aarav.sample@skillnavix.local'), false);
    assert.equal(rawJson.includes('Aarav Kulkarni'), false);
    assert.equal(rawJson.includes('STU-SAMPLE-01'), false);
    assert.equal(rawJson.includes('rohan.unassigned@skillnavix.local'), false);
    assert.equal(dash1.body.anonymisedCohort.length, 3);
    assert.equal(dash1.body.anonymisedCohort[0].cohortCode, 'STU-001');

    // When Rohan grants TPO consent via /api/auth/profile, consented count updates to 4
    const consentUpdate = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${stuToken}`)
      .send({ tpoConsent: true });
    assert.equal(consentUpdate.status, 200);
    assert.equal(consentUpdate.body.user.tpoConsent, true);

    const dash2 = await request(app)
      .get('/api/tpo/dashboard')
      .set('Authorization', `Bearer ${tpoToken}`);
    assert.equal(dash2.status, 200);
    assert.equal(dash2.body.consentSummary.consentedStudents, 4);
    assert.equal(dash2.body.consentSummary.optedOutStudents, 0);
  });
});
