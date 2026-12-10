import { config } from '../config.js';
import { query } from '../db/index.js';
import { decryptJson, encryptJson } from '../utils/crypto.js';
import {
  analyzeFailureReview,
  evaluateInterviewAnswers,
  generateInterviewQuestions,
  getAiRuntimeInfo
} from './aiService.js';
import { getUserSkillScores } from './skillService.js';

export async function listCompaniesWithRoles() {
  const companiesRes = await query(
    `SELECT id, slug, name, industry, description, is_sample
     FROM companies
     ORDER BY id ASC`
  );
  const rolesRes = await query(
    `SELECT id, company_id, target_role_id, slug, title, description, min_avg_score, is_sample
     FROM company_roles
     ORDER BY id ASC`
  );
  const roleSkillsRes = await query(
    `SELECT
       crs.company_role_id,
       crs.skill_id,
       crs.required_score,
       s.slug AS skill_slug,
       s.name AS skill_name
     FROM company_role_skills crs
     JOIN skills s ON s.id = crs.skill_id
     ORDER BY crs.required_score DESC, s.id ASC`
  );

  const skillsByRole = new Map();
  for (const row of roleSkillsRes.rows) {
    if (!skillsByRole.has(row.company_role_id)) skillsByRole.set(row.company_role_id, []);
    skillsByRole.get(row.company_role_id).push({
      skillId: row.skill_id,
      skillSlug: row.skill_slug,
      skillName: row.skill_name,
      requiredScore: row.required_score
    });
  }

  const rolesByCompany = new Map();
  for (const role of rolesRes.rows) {
    if (!rolesByCompany.has(role.company_id)) rolesByCompany.set(role.company_id, []);
    rolesByCompany.get(role.company_id).push({
      id: role.id,
      companyId: role.company_id,
      targetRoleId: role.target_role_id,
      slug: role.slug,
      title: role.title,
      description: role.description,
      minAvgScore: role.min_avg_score,
      isSample: role.is_sample,
      requiredSkills: skillsByRole.get(role.id) || []
    });
  }

  return {
    runtime: getAiRuntimeInfo(),
    companies: companiesRes.rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      industry: c.industry,
      description: c.description,
      isSample: c.is_sample,
      roles: rolesByCompany.get(c.id) || []
    }))
  };
}

export async function runInterviewLevelCheck(userId, companyRoleId) {
  const roleRes = await query(
    `SELECT
       cr.id,
       cr.company_id,
       cr.title,
       cr.min_avg_score,
       c.name AS company_name,
       c.industry
     FROM company_roles cr
     JOIN companies c ON c.id = cr.company_id
     WHERE cr.id = $1`,
    [companyRoleId]
  );
  if (roleRes.rows.length === 0) return null;

  const role = roleRes.rows[0];
  const reqRes = await query(
    `SELECT
       s.id AS skill_id,
       s.slug AS skill_slug,
       s.name AS skill_name,
       crs.required_score,
       COALESCE(us.score, 0) AS student_score
     FROM company_role_skills crs
     JOIN skills s ON s.id = crs.skill_id
     LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = $1
     WHERE crs.company_role_id = $2
     ORDER BY (crs.required_score - COALESCE(us.score, 0)) DESC, s.id ASC`,
    [userId, companyRoleId]
  );

  const comparisons = reqRes.rows.map((r) => ({
    skillId: r.skill_id,
    skillSlug: r.skill_slug,
    skillName: r.skill_name,
    requiredScore: r.required_score,
    studentScore: r.student_score,
    gap: r.required_score - r.student_score
  }));

  const count = comparisons.length;
  const averageScore =
    count > 0 ? Math.round(comparisons.reduce((acc, c) => acc + c.studentScore, 0) / count) : 0;
  const minRequiredAvg = role.min_avg_score || config.interviewMinAvgScore;
  const levelCheckPassed = averageScore >= minRequiredAvg;

  return {
    company: { id: role.company_id, name: role.company_name, industry: role.industry },
    role: { id: role.id, title: role.title, minAvgScore: minRequiredAvg },
    averageScore,
    minRequiredAvg,
    levelCheckPassed,
    canContinue: true,
    studyPlanUrl: '/study-plan',
    recommendation: levelCheckPassed
      ? 'Your Phase 2 skill average meets this role threshold. Ready for the mock interview.'
      : `Your Phase 2 skill average (${averageScore}%) is below the recommended ${minRequiredAvg}%. We suggest reviewing your Study Plan first, or you can still continue.`,
    skills: comparisons
  };
}

export async function getDailyInterviewUsage(userId) {
  const limit = Number(process.env.INTERVIEW_DAILY_LIMIT || config.interviewDailyLimit || 5);
  const countRes = await query(
    `SELECT COUNT(*)::int AS used_today
     FROM mock_interviews
     WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '24 hours'`,
    [userId]
  );
  const usedToday = countRes.rows[0]?.used_today || 0;
  return {
    usedToday,
    dailyLimit: limit,
    remainingToday: Math.max(0, limit - usedToday)
  };
}

export async function startMockInterviewSession(userId, { companyRoleId, consentGiven }, { fetchImpl } = {}) {
  const levelCheck = await runInterviewLevelCheck(userId, companyRoleId);
  if (!levelCheck) {
    const err = new Error('Selected company role was not found.');
    err.status = 404;
    err.code = 'COMPANY_ROLE_NOT_FOUND';
    throw err;
  }

  const usage = await getDailyInterviewUsage(userId);
  if (usage.remainingToday <= 0) {
    const err = new Error(`Daily mock interview limit (${usage.dailyLimit}) reached. Try again tomorrow.`);
    err.status = 429;
    err.code = 'INTERVIEW_DAILY_LIMIT_REACHED';
    throw err;
  }

  const generated = await generateInterviewQuestions(
    {
      company: levelCheck.company,
      role: levelCheck.role,
      requiredSkills: levelCheck.skills
    },
    { fetchImpl }
  );

  const ins = await query(
    `INSERT INTO mock_interviews (
       user_id, company_id, company_role_id, consent_given, consent_at,
       level_check_passed, avg_skill_score, status, ai_mode, is_demo_mode, mode_label,
       questions, max_score
     )
     VALUES ($1, $2, $3, $4, NOW(), $5, $6, 'in_progress', $7, $8, $9, $10::jsonb, $11)
     RETURNING *`,
    [
      userId,
      levelCheck.company.id,
      levelCheck.role.id,
      Boolean(consentGiven),
      levelCheck.levelCheckPassed,
      levelCheck.averageScore,
      generated.aiMode,
      generated.isDemoMode,
      generated.modeLabel,
      JSON.stringify(generated.questions),
      generated.questions.length * 10
    ]
  );

  const row = ins.rows[0];
  return {
    interview: {
      id: row.id,
      company: levelCheck.company,
      role: levelCheck.role,
      status: row.status,
      aiMode: row.ai_mode,
      isDemoMode: row.is_demo_mode,
      modeLabel: row.mode_label,
      levelCheck,
      noRawAudio: true,
      questions: row.questions,
      createdAt: row.created_at
    }
  };
}

export async function submitMockInterviewSession(
  userId,
  interviewId,
  { answers, consentGiven },
  { fetchImpl } = {}
) {
  const res = await query(
    `SELECT
       mi.*,
       c.name AS company_name,
       c.industry AS company_industry,
       cr.title AS role_title
     FROM mock_interviews mi
     JOIN companies c ON c.id = mi.company_id
     JOIN company_roles cr ON cr.id = mi.company_role_id
     WHERE mi.id = $1 AND mi.user_id = $2`,
    [interviewId, userId]
  );

  if (res.rows.length === 0) {
    const err = new Error('Mock interview session not found.');
    err.status = 404;
    err.code = 'INTERVIEW_NOT_FOUND';
    throw err;
  }

  const session = res.rows[0];
  if (session.status === 'submitted') {
    const err = new Error('This mock interview has already been submitted.');
    err.status = 409;
    err.code = 'INTERVIEW_ALREADY_SUBMITTED';
    throw err;
  }

  if (!consentGiven && !session.consent_given) {
    const err = new Error('User consent is required before evaluating and storing your answers.');
    err.status = 400;
    err.code = 'CONSENT_REQUIRED';
    throw err;
  }

  const encryptedAnswers = encryptJson(answers);

  let scored;
  try {
    scored = await evaluateInterviewAnswers(
      {
        company: { name: session.company_name, industry: session.company_industry },
        role: { title: session.role_title },
        questions: session.questions,
        answers
      },
      { fetchImpl }
    );
  } catch (aiErr) {
    await query(
      `UPDATE mock_interviews
       SET encrypted_answers = $1, status = 'fallback_error'
       WHERE id = $2`,
      [encryptedAnswers, interviewId]
    );
    throw aiErr;
  }

  const totalScore = scored.evaluations.reduce((acc, ev) => acc + Number(ev.score || 0), 0);
  const maxScore = session.questions.length * 10;

  const upd = await query(
    `UPDATE mock_interviews
     SET consent_given = TRUE,
         consent_at = COALESCE(consent_at, NOW()),
         encrypted_answers = $1,
         evaluations = $2::jsonb,
         total_score = $3,
         max_score = $4,
         status = 'submitted',
         ai_mode = $5,
         is_demo_mode = $6,
         mode_label = $7,
         submitted_at = NOW()
     WHERE id = $8
     RETURNING *`,
    [
      encryptedAnswers,
      JSON.stringify(scored.evaluations),
      totalScore,
      maxScore,
      scored.aiMode,
      scored.isDemoMode,
      scored.modeLabel,
      interviewId
    ]
  );

  const saved = upd.rows[0];
  return formatInterviewDetail(saved, session.company_name, session.role_title);
}

function formatInterviewDetail(row, companyName, roleTitle) {
  let answers = [];
  if (row.encrypted_answers) {
    try {
      answers = decryptJson(row.encrypted_answers) || [];
    } catch {
      answers = [];
    }
  }
  return {
    id: row.id,
    companyName,
    roleTitle,
    status: row.status,
    consentGiven: row.consent_given,
    levelCheckPassed: row.level_check_passed,
    avgSkillScore: row.avg_skill_score,
    aiMode: row.ai_mode,
    isDemoMode: row.is_demo_mode,
    modeLabel: row.mode_label,
    noRawAudio: true,
    questions: row.questions,
    answers,
    evaluations: row.evaluations,
    totalScore: Number(row.total_score),
    maxScore: row.max_score,
    createdAt: row.created_at,
    submittedAt: row.submitted_at
  };
}

export async function getInterviewHistoryForUser(userId) {
  const res = await query(
    `SELECT
       mi.*,
       c.name AS company_name,
       cr.title AS role_title
     FROM mock_interviews mi
     JOIN companies c ON c.id = mi.company_id
     JOIN company_roles cr ON cr.id = mi.company_role_id
     WHERE mi.user_id = $1
     ORDER BY mi.created_at DESC, mi.id DESC
     LIMIT 30`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    companyName: r.company_name,
    roleTitle: r.role_title,
    status: r.status,
    aiMode: r.ai_mode,
    isDemoMode: r.is_demo_mode,
    modeLabel: r.mode_label,
    totalScore: Number(r.total_score),
    maxScore: r.max_score,
    createdAt: r.created_at,
    submittedAt: r.submitted_at
  }));
}

export async function getInterviewDetailForUser(userId, interviewId) {
  const res = await query(
    `SELECT
       mi.*,
       c.name AS company_name,
       cr.title AS role_title
     FROM mock_interviews mi
     JOIN companies c ON c.id = mi.company_id
     JOIN company_roles cr ON cr.id = mi.company_role_id
     WHERE mi.id = $1 AND mi.user_id = $2`,
    [interviewId, userId]
  );
  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return formatInterviewDetail(row, row.company_name, row.role_title);
}

export async function createFailureReviewForUser(
  userId,
  { companyName, roleName, questionsAsked, studentAnswers, notes, consentGiven },
  { fetchImpl } = {}
) {
  const studentSkills = await getUserSkillScores(userId);
  const compSkillRes = await query(
    `SELECT s.name AS skill_name, crs.required_score
     FROM companies c
     JOIN company_roles cr ON cr.company_id = c.id
     JOIN company_role_skills crs ON crs.company_role_id = cr.id
     JOIN skills s ON s.id = crs.skill_id
     WHERE LOWER(c.name) LIKE $1
     LIMIT 8`,
    [`%${String(companyName).trim().toLowerCase()}%`]
  );

  const analysis = await analyzeFailureReview(
    {
      companyName,
      roleName,
      questionsAsked,
      studentAnswers,
      notes: notes || '',
      companySkills: compSkillRes.rows,
      studentSkills
    },
    { fetchImpl }
  );

  const encryptedReport = encryptJson({
    questionsAsked,
    studentAnswers,
    notes: notes || ''
  });

  const ins = await query(
    `INSERT INTO interview_failure_reviews (
       user_id, company_name, role_name, consent_given, consent_at,
       encrypted_report, weak_areas, fix_plan, estimate_label,
       ai_mode, is_demo_mode, mode_label
     )
     VALUES ($1, $2, $3, $4, NOW(), $5, $6::jsonb, $7::jsonb, $8, $9, $10, $11)
     RETURNING *`,
    [
      userId,
      companyName,
      roleName,
      Boolean(consentGiven),
      encryptedReport,
      JSON.stringify(analysis.weakAreas),
      JSON.stringify(analysis.fixPlan),
      analysis.estimateLabel,
      analysis.aiMode,
      analysis.isDemoMode,
      analysis.modeLabel
    ]
  );

  const saved = ins.rows[0];
  return {
    id: saved.id,
    companyName: saved.company_name,
    roleName: saved.role_name,
    estimateLabel: saved.estimate_label,
    aiMode: saved.ai_mode,
    isDemoMode: saved.is_demo_mode,
    modeLabel: saved.mode_label,
    weakAreas: saved.weak_areas,
    fixPlan: saved.fix_plan,
    createdAt: saved.created_at
  };
}

export async function listFailureReviewsForUser(userId) {
  const res = await query(
    `SELECT *
     FROM interview_failure_reviews
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT 30`,
    [userId]
  );

  return res.rows.map((r) => {
    let report = null;
    try {
      report = decryptJson(r.encrypted_report);
    } catch {
      report = null;
    }
    return {
      id: r.id,
      companyName: r.company_name,
      roleName: r.role_name,
      estimateLabel: r.estimate_label,
      aiMode: r.ai_mode,
      isDemoMode: r.is_demo_mode,
      modeLabel: r.mode_label,
      weakAreas: r.weak_areas,
      fixPlan: r.fix_plan,
      report,
      createdAt: r.created_at
    };
  });
}
