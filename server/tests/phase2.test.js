import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_MEMORY = 'true';

import { closeDb, query } from '../src/db/index.js';
import { seedDatabase } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { resetOtpSender, setOtpSender } from '../src/otp.js';
import { runInactivityCheck } from '../src/services/inactivityJob.js';

let app;
const sentOtps = new Map();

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
    answers[q.id] = idx < desiredCorrectCount ? correctIdx : (correctIdx + 1) % 4;
  });

  return request(app)
    .post(`/api/tests/${attemptId}/submit`)
    .set('Authorization', `Bearer ${token}`)
    .send({ answers });
}

describe('SkillnaviX Phase 2 Tracking & Mentor API', () => {
  before(async () => {
    setOtpSender(async (target, otp) => {
      sentOtps.set(target, otp);
    });
    await seedDatabase({ reset: true });
    app = createApp({
      rateLimitOverrides: { loginMax: 100, otpMax: 100, otpHourlyMax: 100 },
      otpOptions: { cooldownSeconds: 0, hourlyTargetMax: 50 }
    });
  });

  after(async () => {
    resetOtpSender();
    await closeDb();
  });

  it('enforces student-only public signup even if role is supplied, and resolves skill synonyms', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Public Signup Student',
      email: 'public.student@example.com',
      password: 'Strong@Password1',
      role: 'mentor'
    });
    assert.equal(signup.status, 201);
    assert.equal(signup.body.user.role, 'student');

    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'public.student@example.com',
      otp: sentOtps.get('public.student@example.com')
    });
    assert.equal(verify.status, 200);
    assert.equal(verify.body.user.role, 'student');
    const token = verify.body.token;

    // Synonym lookup: JS = JavaScript = ES6 -> same canonical skill ID
    const js1 = await request(app).get('/api/skills?q=JS').set('Authorization', `Bearer ${token}`);
    const js2 = await request(app).get('/api/skills?q=JavaScript').set('Authorization', `Bearer ${token}`);
    const js3 = await request(app).get('/api/skills?q=ES6').set('Authorization', `Bearer ${token}`);
    assert.equal(js1.status, 200);
    assert.ok(js1.body.resolved);
    assert.equal(js1.body.resolved.id, js2.body.resolved.id);
    assert.equal(js2.body.resolved.id, js3.body.resolved.id);
    assert.equal(js1.body.resolved.name, 'JavaScript');
  });

  it('converts test attempts to 0-100 skill scores, computes skill gaps, builds lock-safe study plan, and serves dashboard', async () => {
    const signup = await request(app).post('/api/auth/signup').send({
      fullName: 'Tracker Student',
      email: 'tracker@example.com',
      password: 'Strong@Password1'
    });
    const verify = await request(app).post('/api/auth/otp/verify').send({
      identifier: 'tracker@example.com',
      otp: sentOtps.get('tracker@example.com')
    });
    const token = verify.body.token;

    // Select Python subject
    const subjRes = await request(app).get('/api/subjects').set('Authorization', `Bearer ${token}`);
    const pythonSubj = subjRes.body.subjects.find((s) => s.slug === 'python');
    const selRes = await request(app)
      .post('/api/subjects/select')
      .set('Authorization', `Bearer ${token}`)
      .send({ subjectId: pythonSubj.id });
    const ch1 = selRes.body.roadmap.levels[0].chapters[0];
    const ch2 = selRes.body.roadmap.levels[0].chapters[1];

    // Select sample target role: python-backend-developer
    const rolesRes = await request(app).get('/api/roles').set('Authorization', `Bearer ${token}`);
    assert.equal(rolesRes.status, 200);
    const pyRole = rolesRes.body.roles.find((r) => r.slug === 'python-backend-developer');
    assert.ok(pyRole);
    assert.equal(pyRole.isSample, true);

    const roleSel = await request(app)
      .post('/api/roles/select')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetRoleId: pyRole.id });
    assert.equal(roleSel.status, 200);

    // Take Ch1 test and score 50% (fail) -> skill score updates to 50, Ch2 stays locked
    const start1 = await request(app)
      .post(`/api/tests/chapters/${ch1.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    await answerTestCorrectly(token, start1.body.attempt.id, start1.body.questions, { desiredCorrectCount: 5 });

    // Retake Ch1 and score 80% (pass) -> skill score updates to 80, Ch2 unlocks
    const start2 = await request(app)
      .post(`/api/tests/chapters/${ch1.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    await answerTestCorrectly(token, start2.body.attempt.id, start2.body.questions, { desiredCorrectCount: 8 });

    // Check 0-100 skill scores
    const scoresRes = await request(app).get('/api/skills/scores').set('Authorization', `Bearer ${token}`);
    assert.equal(scoresRes.status, 200);
    const pyFund = scoresRes.body.scores.find((s) => s.slug === 'python-fundamentals');
    assert.equal(pyFund.score, 80);

    // Check skill gap sorting (lowest scores / biggest gaps first)
    const gapRes = await request(app).get('/api/tracking/skill-gaps').set('Authorization', `Bearer ${token}`);
    assert.equal(gapRes.status, 200);
    const items = gapRes.body.items;
    assert.ok(items.length >= 5);
    for (let i = 1; i < items.length; i += 1) {
      assert.ok(items[i - 1].studentScore <= items[i].studentScore);
    }
    assert.ok(items.some((i) => i.isBiggestGap));

    // Study plan: ordered by gap size, has YouTube references, does NOT bypass Phase 1 locks
    const planRes = await request(app).get('/api/tracking/study-plan').set('Authorization', `Bearer ${token}`);
    assert.equal(planRes.status, 200);
    assert.equal(planRes.body.nextUnlockedChapter.id, ch2.id);

    const oopPlan = planRes.body.items.find((i) => i.skillSlug === 'python-oop');
    assert.ok(oopPlan);
    assert.equal(oopPlan.topics[0].isUnlocked, false);
    assert.equal(oopPlan.topics[0].lockStatus, 'locked_by_phase1_gate');
    assert.equal(oopPlan.topics[0].prerequisiteChapterId, ch2.id);
    assert.ok(oopPlan.topics[0].youtubeReferences.length >= 2);

    const fnPlan = planRes.body.items.find((i) => i.skillSlug === 'functions-collections');
    assert.ok(fnPlan);
    assert.equal(fnPlan.topics[0].chapterId, ch2.id);
    assert.equal(fnPlan.topics[0].isUnlocked, true);

    // Dashboard payload
    const dashRes = await request(app).get('/api/tracking/dashboard').set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.selectedSubject.slug, 'python');
    assert.equal(dashRes.body.progressSummary.passedChapters, 1);
    assert.equal(dashRes.body.nextTopic.id, ch2.id);
    assert.equal(dashRes.body.progressGraph.length, 2);
    assert.equal(dashRes.body.progressGraph[0].scorePercentage, 50);
    assert.equal(dashRes.body.progressGraph[1].scorePercentage, 80);
    assert.equal(dashRes.body.recentHistory.length, 2);
  });

  it('creates in-app notifications (no real email) for 10+ days inactive students and prevents duplicate alerts', async () => {
    const jobRes1 = await runInactivityCheck({ inactiveDays: 10 });
    assert.ok(jobRes1.notificationsCreated >= 1);
    assert.equal(jobRes1.emailConfigured, false);
    assert.ok(jobRes1.created.every((c) => c.emailSent === false));

    // Re-running immediately should not duplicate alert for the same inactivity window
    const jobRes2 = await runInactivityCheck({ inactiveDays: 10 });
    assert.equal(jobRes2.notificationsCreated, 0);

    // Sample inactive student Diya logs in? No, check DB or sign in as Diya to verify notification payload
    // Note: signing in updates last_activity_at, so read notifications right after sign in
    const diyaSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'diya.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(diyaSignin.status, 200);
    const diyaToken = diyaSignin.body.token;

    const notifRes = await request(app).get('/api/notifications').set('Authorization', `Bearer ${diyaToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.unreadCount >= 1);
    const alert = notifRes.body.notifications.find((n) => n.type === 'inactivity_alert');
    assert.ok(alert);
    assert.equal(alert.emailSent, false);
    assert.ok(alert.chapterId);
    assert.ok(alert.skillId);

    const markRead = await request(app)
      .post(`/api/notifications/${alert.id}/read`)
      .set('Authorization', `Bearer ${diyaToken}`)
      .send({});
    assert.equal(markRead.status, 200);
  });

  it('enforces mentor role and server-side assignment checks so mentors only view/remind assigned students', async () => {
    // Student cannot access mentor routes
    const stuSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'aarav.sample@skillnavix.local',
      password: 'Student@Sample1'
    });
    assert.equal(stuSignin.status, 200);
    const stuForbidden = await request(app)
      .get('/api/mentor/students')
      .set('Authorization', `Bearer ${stuSignin.body.token}`);
    assert.equal(stuForbidden.status, 403);

    // Seeded mentor signs in
    const mentorSignin = await request(app).post('/api/auth/signin').send({
      identifier: 'mentor.sample@skillnavix.local',
      password: 'Mentor@Sample1'
    });
    assert.equal(mentorSignin.status, 200);
    assert.equal(mentorSignin.body.user.role, 'mentor');
    const mentorToken = mentorSignin.body.token;

    // Mentor sees assigned students only (Aarav and Diya, NOT unassigned Rohan)
    const listRes = await request(app)
      .get('/api/mentor/students')
      .set('Authorization', `Bearer ${mentorToken}`);
    assert.equal(listRes.status, 200);
    const emails = listRes.body.students.map((s) => s.email);
    assert.ok(emails.includes('aarav.sample@skillnavix.local'));
    assert.ok(emails.includes('diya.sample@skillnavix.local'));
    assert.ok(!emails.includes('rohan.unassigned@skillnavix.local'));
    assert.ok(listRes.body.students.every((s) => s.isSample === true));

    const aarav = listRes.body.students.find((s) => s.email === 'aarav.sample@skillnavix.local');
    const detailRes = await request(app)
      .get(`/api/mentor/students/${aarav.id}`)
      .set('Authorization', `Bearer ${mentorToken}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.student.isSample, true);

    // Mentor sends reminder to assigned student Aarav
    const remindRes = await request(app)
      .post(`/api/mentor/students/${aarav.id}/remind`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ message: 'Please revise OOP basics and retry Chapter 3.' });
    assert.equal(remindRes.status, 201);
    assert.equal(remindRes.body.notification.type, 'mentor_reminder');
    assert.equal(remindRes.body.notification.emailSent, false);

    // Look up unassigned student Rohan ID and confirm mentor gets 403 on view and remind
    const rohanRow = await query('SELECT id FROM users WHERE email = $1', ['rohan.unassigned@skillnavix.local']);
    const rohanId = rohanRow.rows[0].id;

    const blockedView = await request(app)
      .get(`/api/mentor/students/${rohanId}`)
      .set('Authorization', `Bearer ${mentorToken}`);
    assert.equal(blockedView.status, 403);
    assert.equal(blockedView.body.error, 'MENTOR_ACCESS_DENIED');

    const blockedRemind = await request(app)
      .post(`/api/mentor/students/${rohanId}/remind`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ message: 'Should not be allowed' });
    assert.equal(blockedRemind.status, 403);
    assert.equal(blockedRemind.body.error, 'MENTOR_ACCESS_DENIED');
  });
});
