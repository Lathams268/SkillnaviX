import { query } from '../db/index.js';
import { buildRoadmapForUser, ensureSubjectProgressInitialized } from './roadmapService.js';

export async function listTargetRoles() {
  const rolesRes = await query(
    `SELECT id, slug, name, description, is_sample
     FROM target_roles
     ORDER BY id ASC`
  );
  const reqRes = await query(
    `SELECT
       rsr.target_role_id,
       rsr.skill_id,
       rsr.required_score,
       s.name AS skill_name,
       s.slug AS skill_slug
     FROM role_skill_requirements rsr
     JOIN skills s ON s.id = rsr.skill_id
     ORDER BY rsr.required_score DESC, s.id ASC`
  );

  const reqsByRole = new Map();
  for (const r of reqRes.rows) {
    if (!reqsByRole.has(r.target_role_id)) reqsByRole.set(r.target_role_id, []);
    reqsByRole.get(r.target_role_id).push({
      skillId: r.skill_id,
      skillSlug: r.skill_slug,
      skillName: r.skill_name,
      requiredScore: r.required_score
    });
  }

  return rolesRes.rows.map((role) => ({
    id: role.id,
    slug: role.slug,
    name: role.name,
    description: role.description,
    isSample: role.is_sample,
    requirements: reqsByRole.get(role.id) || []
  }));
}

export async function resolveTargetRoleForUser(userId, requestedRoleId = null) {
  let roleId = requestedRoleId;
  if (!roleId) {
    const userRes = await query('SELECT target_role_id FROM users WHERE id = $1', [userId]);
    roleId = userRes.rows[0]?.target_role_id || null;
  }

  if (roleId) {
    const r = await query('SELECT id, slug, name, description, is_sample FROM target_roles WHERE id = $1', [roleId]);
    if (r.rows.length > 0) return r.rows[0];
    return null;
  }

  const fallback = await query('SELECT id, slug, name, description, is_sample FROM target_roles ORDER BY id ASC LIMIT 1');
  return fallback.rows[0] || null;
}

export async function getSkillGapReport(userId, requestedRoleId = null) {
  const role = await resolveTargetRoleForUser(userId, requestedRoleId);
  if (!role) {
    return { targetRole: null, items: [], averageScore: 0, averageRequired: 0, biggestGapThreshold: 0 };
  }

  const rowsRes = await query(
    `SELECT
       s.id AS skill_id,
       s.slug AS skill_slug,
       s.name AS skill_name,
       s.category,
       rsr.required_score,
       COALESCE(us.score, 0) AS student_score,
       COALESCE(us.status, 'not_started') AS status,
       COALESCE(us.attempts_count, 0) AS attempts_count,
       us.last_assessed_at
     FROM role_skill_requirements rsr
     JOIN skills s ON s.id = rsr.skill_id
     LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = $1
     WHERE rsr.target_role_id = $2
     ORDER BY COALESCE(us.score, 0) ASC, (rsr.required_score - COALESCE(us.score, 0)) DESC, s.id ASC`,
    [userId, role.id]
  );

  const rawItems = rowsRes.rows.map((r) => {
    const gap = r.required_score - r.student_score;
    return {
      skillId: r.skill_id,
      skillSlug: r.skill_slug,
      skillName: r.skill_name,
      category: r.category,
      requiredScore: r.required_score,
      studentScore: r.student_score,
      gap,
      deficit: Math.max(0, gap),
      status: r.status,
      attemptsCount: r.attempts_count,
      lastAssessedAt: r.last_assessed_at
    };
  });

  // Sort lowest scores / biggest gaps first (required - studentScore)
  rawItems.sort((a, b) => {
    if (a.studentScore !== b.studentScore) return a.studentScore - b.studentScore;
    return b.gap - a.gap;
  });

  const positiveGaps = rawItems.filter((i) => i.gap > 0).map((i) => i.gap).sort((a, b) => b - a);
  const topCutoff = positiveGaps.length > 0 ? positiveGaps[Math.min(2, positiveGaps.length - 1)] : 0;

  const items = rawItems.map((item) => ({
    ...item,
    isBiggestGap: item.gap > 0 && (item.gap >= topCutoff || item.gap >= 30)
  }));

  const count = items.length;
  const averageScore = count > 0 ? Math.round(items.reduce((acc, i) => acc + i.studentScore, 0) / count) : 0;
  const averageRequired = count > 0 ? Math.round(items.reduce((acc, i) => acc + i.requiredScore, 0) / count) : 0;

  return {
    targetRole: {
      id: role.id,
      slug: role.slug,
      name: role.name,
      description: role.description,
      isSample: role.is_sample
    },
    averageScore,
    averageRequired,
    items
  };
}

export async function getNextUnlockedChapterForUser(userId, subjectId) {
  if (!subjectId) return null;
  await ensureSubjectProgressInitialized(userId, subjectId);

  const res = await query(
    `SELECT
       c.id,
       c.domain_id AS subject_id,
       c.level_id,
       l.name AS level_name,
       l.level_order,
       c.chapter_order,
       c.title,
       c.topic,
       c.summary,
       c.youtube_references,
       c.skill_id,
       s.name AS skill_name,
       COALESCE(p.is_unlocked, FALSE) AS is_unlocked,
       COALESCE(p.is_passed, FALSE) AS is_passed
     FROM chapters c
     JOIN levels l ON l.id = c.level_id
     LEFT JOIN skills s ON s.id = c.skill_id
     LEFT JOIN user_chapter_progress p ON p.chapter_id = c.id AND p.user_id = $1
     WHERE c.domain_id = $2
     ORDER BY l.level_order ASC, c.chapter_order ASC`,
    [userId, subjectId]
  );

  const next = res.rows.find((ch) => ch.is_unlocked && !ch.is_passed);
  if (!next) return null;

  return {
    id: next.id,
    subjectId: next.subject_id,
    levelName: next.level_name,
    levelOrder: next.level_order,
    chapterOrder: next.chapter_order,
    title: next.title,
    topic: next.topic,
    summary: next.summary,
    youtubeReferences: next.youtube_references || [],
    skillId: next.skill_id,
    skillName: next.skill_name
  };
}

export async function getStudyPlanForUser(userId, requestedRoleId = null) {
  const userRes = await query('SELECT domain_id FROM users WHERE id = $1', [userId]);
  const selectedSubjectId = userRes.rows[0]?.domain_id || null;

  const gapReport = await getSkillGapReport(userId, requestedRoleId);
  const weakSkills = gapReport.items
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  let nextUnlockedChapter = null;
  let allChapters = [];

  if (selectedSubjectId) {
    await ensureSubjectProgressInitialized(userId, selectedSubjectId);
    nextUnlockedChapter = await getNextUnlockedChapterForUser(userId, selectedSubjectId);

    const chRes = await query(
      `SELECT
         c.id,
         c.domain_id AS subject_id,
         c.title,
         c.topic,
         c.summary,
         c.youtube_references,
         c.chapter_order,
         c.skill_id,
         l.name AS level_name,
         l.level_order,
         COALESCE(p.is_unlocked, FALSE) AS is_unlocked,
         COALESCE(p.is_passed, FALSE) AS is_passed,
         COALESCE(p.best_score, 0) AS best_score
       FROM chapters c
       JOIN levels l ON l.id = c.level_id
       LEFT JOIN user_chapter_progress p ON p.chapter_id = c.id AND p.user_id = $1
       WHERE c.domain_id = $2
       ORDER BY l.level_order ASC, c.chapter_order ASC`,
      [userId, selectedSubjectId]
    );
    allChapters = chRes.rows;
  }

  const planItems = weakSkills.map((ws) => {
    const matchingChapters = allChapters
      .filter((ch) => ch.skill_id === ws.skillId && !ch.is_passed)
      .map((ch) => ({
        chapterId: ch.id,
        title: ch.title,
        topic: ch.topic,
        levelName: ch.level_name,
        levelOrder: ch.level_order,
        chapterOrder: ch.chapter_order,
        summary: ch.summary,
        youtubeReferences: ch.youtube_references || [],
        isUnlocked: ch.is_unlocked,
        isPassed: ch.is_passed,
        bestScore: ch.best_score,
        lockStatus: ch.is_unlocked ? 'unlocked' : 'locked_by_phase1_gate',
        prerequisiteChapterId: !ch.is_unlocked && nextUnlockedChapter ? nextUnlockedChapter.id : null,
        prerequisiteChapterTitle: !ch.is_unlocked && nextUnlockedChapter ? nextUnlockedChapter.title : null
      }));

    return {
      skillId: ws.skillId,
      skillSlug: ws.skillSlug,
      skillName: ws.skillName,
      studentScore: ws.studentScore,
      requiredScore: ws.requiredScore,
      gap: ws.gap,
      isBiggestGap: ws.isBiggestGap,
      topics: matchingChapters
    };
  });

  return {
    targetRole: gapReport.targetRole,
    selectedSubjectId,
    nextUnlockedChapter,
    lockPolicy: 'Phase 1 chapter and level locks are strictly enforced. Locked topics require passing prerequisite chapters at 70%+ first.',
    items: planItems
  };
}

export async function getDashboardData(userId, requestedRoleId = null) {
  const userRes = await query(
    `SELECT id, name, email, role, domain_id, target_role_id, last_activity_at, is_sample
     FROM users
     WHERE id = $1`,
    [userId]
  );
  const user = userRes.rows[0];
  if (!user) return null;

  const roadmap = user.domain_id ? await buildRoadmapForUser(userId, user.domain_id) : null;
  const nextTopic = user.domain_id ? await getNextUnlockedChapterForUser(userId, user.domain_id) : null;
  const skillGap = await getSkillGapReport(userId, requestedRoleId);

  const attemptsRes = await query(
    `SELECT
       t.id,
       t.test_type,
       t.topic,
       t.score_percentage,
       t.correct_answers,
       t.total_questions,
       t.passed,
       t.pass_mark,
       t.status,
       t.attempt_date,
       t.submitted_at,
       t.is_sample,
       c.title AS chapter_title
     FROM test_attempts t
     LEFT JOIN chapters c ON c.id = t.chapter_id
     WHERE t.user_id = $1 AND t.status IN ('submitted', 'expired')
     ORDER BY COALESCE(t.submitted_at, t.attempt_date) ASC, t.id ASC`,
    [userId]
  );

  const progressGraph = attemptsRes.rows.map((a) => ({
    attemptId: a.id,
    date: a.submitted_at || a.attempt_date,
    topic: a.chapter_title || a.topic,
    testType: a.test_type,
    scorePercentage: a.score_percentage,
    passed: a.passed,
    passMark: a.pass_mark
  }));

  const recentHistory = [...attemptsRes.rows]
    .reverse()
    .slice(0, 10)
    .map((a) => ({
      id: a.id,
      testType: a.test_type,
      topic: a.topic,
      chapterTitle: a.chapter_title,
      scorePercentage: a.score_percentage,
      correctAnswers: a.correct_answers,
      totalQuestions: a.total_questions,
      passed: a.passed,
      status: a.status,
      attemptDate: a.submitted_at || a.attempt_date,
      isSample: a.is_sample
    }));

  const unreadRes = await query(
    `SELECT COUNT(*)::int AS unread_count
     FROM notifications
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );

  return {
    selectedSubject: roadmap ? roadmap.subject : null,
    progressSummary: roadmap
      ? roadmap.progressSummary
      : { totalChapters: 0, passedChapters: 0, completionPercentage: 0, allLevelsCompleted: false },
    nextTopic,
    skillGap,
    progressGraph,
    recentHistory,
    unreadNotificationsCount: unreadRes.rows[0]?.unread_count || 0
  };
}
