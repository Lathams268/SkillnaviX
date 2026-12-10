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
import { analyzeAndStoreResume } from '../src/services/resumeService.js';

let app;

describe('SkillnaviX Phase 5 Growth API', () => {
  before(async () => {
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, aiMax: 100, chatMax: 100 }
    });
  });

  after(async () => {
    await closeDb();
  });

  it('recommends free-first courses for weak skills, gates paid options on resume certificate toggle, and suggests next-level courses after completion', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(signin.status, 200);
    const token = signin.body.token;

    // 1. Default (wantsCertificate = false): ONLY free courses returned
    const freeOnly = await request(app)
      .get('/api/courses/recommendations')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(freeOnly.status, 200);
    assert.ok(freeOnly.body.rankedCourses.length >= 4);
    assert.equal(
      freeOnly.body.rankedCourses.every((c) => c.isFree === true),
      true
    );

    // 2. With wantsCertificate = true: free courses STILL ranked before paid options, and paid certificate courses now appear
    const withCert = await request(app)
      .get('/api/courses/recommendations?wantsCertificate=true')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(withCert.status, 200);
    const allCourses = withCert.body.rankedCourses;
    const paidIdx = allCourses.findIndex((c) => !c.isFree);
    const lastFreeIdx = allCourses.map((c) => c.isFree).lastIndexOf(true);
    assert.ok(paidIdx > 0, 'Paid certificate courses should appear when wantsCertificate=true');
    assert.ok(lastFreeIdx < paidIdx, 'All free courses must be ranked before paid courses');

    // 3. Complete a beginner DSA course -> receive intermediate/advanced next-level course suggestions
    const dsaSkill = withCert.body.weakSkills.find((s) => s.skillSlug === 'dsa');
    assert.ok(dsaSkill);
    const dsaCoursesRes = await request(app)
      .get(`/api/courses/recommendations?skillId=${dsaSkill.skillId}`)
      .set('Authorization', `Bearer ${token}`);
    const beginnerDsa = dsaCoursesRes.body.rankedCourses.find((c) => c.level === 'beginner');
    assert.ok(beginnerDsa);

    const completeRes = await request(app)
      .post(`/api/courses/${beginnerDsa.id}/complete`)
      .set('Authorization', `Bearer ${token}`)
      .send({ wantsCertificate: false });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.completedCourse.isCompleted, true);
    assert.ok(completeRes.body.nextLevelSuggestions.length >= 1);
    assert.ok(
      completeRes.body.nextLevelSuggestions.every((c) => c.levelOrder >= 2 && c.isFree)
    );
  });

  it('runs What-If simulator (e.g. DSA -> 75) and shows newly unlocked roles, companies, and listings without mutating DB', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;
    const userId = signin.body.user.id;

    const baseline = await request(app)
      .get('/api/simulator/baseline')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(baseline.status, 200);

    const dsa = baseline.body.skills.find((s) => s.slug === 'dsa');
    assert.ok(dsa);
    assert.equal(dsa.score, 0);

    // Simulate DSA 0 -> 75
    const simRes = await request(app)
      .post('/api/simulator/what-if')
      .set('Authorization', `Bearer ${token}`)
      .send({ skillId: dsa.skillId, targetScore: 75 });
    assert.equal(simRes.status, 200);
    assert.equal(simRes.body.appliedAdjustments[0].targetScore, 75);

    // Google SWE Intern (needs DSA, Python Fundamentals, AsyncIO, Pytest) goes 25% -> 50% (UNLOCKED!)
    const googleJob = simRes.body.jobListings.find((j) => j.companyName === 'Google');
    assert.ok(googleJob);
    assert.equal(googleJob.beforeMatchPercentage, 25);
    assert.equal(googleJob.afterMatchPercentage, 50);
    assert.equal(googleJob.unlocked, true);
    assert.ok(simRes.body.summary.unlockedJobListingsCount >= 1);

    // Confirm DB was NOT mutated by simulation
    const dbCheck = await query('SELECT score FROM user_skills WHERE user_id = $1 AND skill_id = $2', [
      userId,
      dsa.skillId
    ]);
    assert.equal(dbCheck.rows.length, 0);
  });

  it('requires consent for resume upload, encrypts files at rest, pre-fills unverified skills from resume+GitHub without overwriting verified scores, and supports deletion', async () => {
    const signin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const token = signin.body.token;
    const userId = signin.body.user.id;

    // 1. Consent required
    const noConsent = await request(app)
      .post('/api/resume/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({
        filename: 'aarav_cv.txt',
        resumeText: 'Skills: JS, ES6, PostgreSQL, Python Basics',
        consentGiven: false
      });
    assert.equal(noConsent.status, 400);
    assert.equal(noConsent.body.error, 'CONSENT_REQUIRED');

    // 2. Analyze resume + mocked GitHub public repos
    const secretMarker = 'PRIVATE_RESUME_PHONE_9998887776';
    const result = await analyzeAndStoreResume(
      userId,
      {
        filename: 'aarav_cv.txt',
        mimeType: 'text/plain',
        resumeText: `${secretMarker} Projects using ES6, PostgreSQL, and Python Basics.`,
        githubUsername: 'aarav-dev',
        consentGiven: true
      },
      {
        fetchImpl: async () => ({
          ok: true,
          json: async () => [
            {
              name: 'dsa-practice-kit',
              language: 'JavaScript',
              description: 'Algorithms and DSA problem solutions',
              topics: ['dsa', 'javascript']
            }
          ]
        })
      }
    );

    assert.equal(result.github.fetchedOk, true);
    assert.equal(result.github.reposAnalyzed, 1);

    // Python Fundamentals was ALREADY verified (90%) -> must remain verified at 90
    const pyEntry = result.resume.extractedSkills.find((s) => s.slug === 'python-fundamentals');
    assert.ok(pyEntry);
    assert.equal(pyEntry.isVerified, true);
    assert.equal(pyEntry.score, 90);

    // JavaScript (corroborated by resume ES6 + GitHub JavaScript) -> pre-filled as UNVERIFIED (65)
    const jsEntry = result.resume.extractedSkills.find((s) => s.slug === 'javascript');
    assert.ok(jsEntry);
    assert.equal(jsEntry.isVerified, false);
    assert.equal(jsEntry.score, 65);

    // Verify encrypted storage in DB (no plaintext leaked)
    const dbRow = await query(
      'SELECT encrypted_file, encrypted_analysis FROM student_resumes WHERE id = $1',
      [result.resume.id]
    );
    assert.ok(dbRow.rows[0].encrypted_file.startsWith('v1:'));
    assert.equal(dbRow.rows[0].encrypted_file.includes(secretMarker), false);

    // 3. Delete resume removes encrypted file and clears unverified resume-sourced skills
    const delRes = await request(app)
      .delete(`/api/resume/${result.resume.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);
    assert.ok(delRes.body.clearedUnverifiedCount >= 1);

    const remainingResumes = await query('SELECT id FROM student_resumes WHERE user_id = $1', [userId]);
    assert.equal(remainingResumes.rows.length, 0);
  });

  it('enforces Company Portal role, opt-in privacy, verified-skills-only search, and gates contact details behind student approval', async () => {
    // 1. Student cannot access company search endpoint
    const meeraSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'meera.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    const meeraToken = meeraSignin.body.token;
    const meeraId = meeraSignin.body.user.id;

    const forbidden = await request(app)
      .get('/api/company/students')
      .set('Authorization', `Bearer ${meeraToken}`);
    assert.equal(forbidden.status, 403);

    // Give Aarav an UNVERIFIED resume skill (Calculus=65, is_verified=FALSE) to verify Company Portal ignores unverified skills
    const aaravRes = await query("SELECT id FROM users WHERE email = 'aarav.sample@skillnavix.local'");
    const aaravId = aaravRes.rows[0].id;
    const calcRes = await query("SELECT id FROM skills WHERE slug = 'calculus'");
    await query(
      `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, is_verified, source)
       VALUES ($1, $2, 'in_progress', 65, 0, FALSE, 'resume')
       ON CONFLICT (user_id, skill_id) DO UPDATE SET score = 65, is_verified = FALSE, source = 'resume'`,
      [aaravId, calcRes.rows[0].id]
    );

    // 2. Demo company signs in
    const compSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'recruiter.demo@skillnavix.local',
      password: 'Company@Demo1'
    });
    assert.equal(compSignin.status, 200);
    assert.equal(compSignin.body.user.role, 'company');
    const compToken = compSignin.body.token;

    // 3. Searching by unverified skill (calculus >= 60) returns ZERO candidates!
    const unverifiedSearch = await request(app)
      .get('/api/company/students?skills=calculus&minScore=60')
      .set('Authorization', `Bearer ${compToken}`);
    assert.equal(unverifiedSearch.status, 200);
    assert.equal(unverifiedSearch.body.candidates.length, 0);

    // 4. Searching by verified skills (python-fundamentals, sql-databases >= 75) returns opted-in Meera ONLY, with contact hidden!
    const searchRes = await request(app)
      .get('/api/company/students?skills=python-fundamentals,sql-databases&minScore=75')
      .set('Authorization', `Bearer ${compToken}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.summary.optedInStudentsCount, 2); // Meera & Aarav
    assert.equal(searchRes.body.summary.excludedOptedOutCount, 2); // Diya & Rohan excluded
    assert.equal(searchRes.body.candidates.length, 1);

    const cand = searchRes.body.candidates[0];
    assert.equal(cand.studentId, meeraId);
    assert.equal(cand.contactShared, false);
    assert.equal(cand.contactDetails, null);
    assert.equal(JSON.stringify(cand).includes('meera.sample@skillnavix.local'), false);

    // 5. Company sends contact request -> student receives it and approves -> contact details unlock!
    const reqRes = await request(app)
      .post(`/api/company/students/${meeraId}/request-contact`)
      .set('Authorization', `Bearer ${compToken}`)
      .send({ roleTitle: 'Backend Python Engineer', message: 'Great verified skills!' });
    assert.equal(reqRes.status, 201);
    const requestId = reqRes.body.request.id;

    // Before approval, contact details remain hidden
    const beforeApprove = await request(app)
      .get('/api/company/students?skills=python-fundamentals,sql-databases&minScore=75')
      .set('Authorization', `Bearer ${compToken}`);
    assert.equal(beforeApprove.body.candidates[0].contactShared, false);
    assert.equal(beforeApprove.body.candidates[0].contactDetails, null);

    // Meera approves sharing her contact details
    const approveRes = await request(app)
      .post(`/api/company/requests/${requestId}/respond`)
      .set('Authorization', `Bearer ${meeraToken}`)
      .send({ decision: 'approved' });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.request.status, 'approved');

    // Now company sees Meera's contact details
    const afterApprove = await request(app)
      .get('/api/company/students?skills=python-fundamentals,sql-databases&minScore=75')
      .set('Authorization', `Bearer ${compToken}`);
    assert.equal(afterApprove.body.candidates[0].contactShared, true);
    assert.equal(
      afterApprove.body.candidates[0].contactDetails.email,
      'meera.sample@skillnavix.local'
    );
  });
});
