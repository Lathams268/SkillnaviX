import { query } from '../db/index.js';
import { getSkillGapReport } from './trackingService.js';
import { getUserSkillScores } from './skillService.js';

function formatCourseRow(row, completedSet) {
  return {
    id: row.id,
    slug: row.slug,
    skillId: row.skill_id,
    skillSlug: row.skill_slug,
    skillName: row.skill_name,
    title: row.title,
    provider: row.provider,
    officialUrl: row.official_url,
    isFree: Boolean(row.is_free),
    hasCertificate: Boolean(row.has_certificate),
    costInr: Number(row.cost_inr || 0),
    rating: Number(row.rating || 0),
    level: row.level,
    levelOrder: Number(row.level_order || 1),
    durationHours: Number(row.duration_hours || 0),
    description: row.description,
    isCompleted: completedSet.has(row.id)
  };
}

function rankCourses(courses) {
  return [...courses].sort((a, b) => {
    // 1. Free resources ALWAYS ranked first
    if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
    // 2. Higher rating next
    if (b.rating !== a.rating) return b.rating - a.rating;
    // 3. Lower cost next
    if (a.costInr !== b.costInr) return a.costInr - b.costInr;
    // 4. Lower difficulty level first (Beginner -> Intermediate -> Advanced)
    if (a.levelOrder !== b.levelOrder) return a.levelOrder - b.levelOrder;
    return a.id - b.id;
  });
}

function filterCourses(courses, { wantsCertificate = false, pricing = 'all', minRating = null, maxCost = null }) {
  return courses.filter((c) => {
    // Strict rule: Paid options ONLY shown when student explicitly wants a certificate for their resume
    if (!wantsCertificate && !c.isFree) {
      return false;
    }
    if (pricing === 'free' && !c.isFree) return false;
    if (pricing === 'paid' && (!wantsCertificate || c.isFree)) return false;
    if (minRating !== null && Number.isFinite(minRating) && c.rating < minRating) return false;
    if (maxCost !== null && Number.isFinite(maxCost) && c.costInr > maxCost) return false;
    return true;
  });
}

export async function getCourseRecommendationsForUser(
  userId,
  {
    skillId = null,
    wantsCertificate = false,
    pricing = 'all',
    minRating = null,
    maxCost = null
  } = {}
) {
  const [gapReport, allSkillScores, completionsRes, coursesRes] = await Promise.all([
    getSkillGapReport(userId),
    getUserSkillScores(userId),
    query(
      `SELECT ucc.course_id, ucc.completed_at, c.skill_id, c.level_order, c.title
       FROM user_course_completions ucc
       JOIN courses c ON c.id = ucc.course_id
       WHERE ucc.user_id = $1
       ORDER BY ucc.completed_at DESC`,
      [userId]
    ),
    query(
      `SELECT c.*, s.slug AS skill_slug, s.name AS skill_name
       FROM courses c
       JOIN skills s ON s.id = c.skill_id
       ORDER BY c.is_free DESC, c.rating DESC, c.cost_inr ASC, c.level_order ASC`
    )
  ]);

  const completedSet = new Set(completionsRes.rows.map((r) => r.course_id));
  const allCourses = coursesRes.rows.map((r) => formatCourseRow(r, completedSet));

  // Build weak skills list: target role gaps first, then any remaining skills < 70
  const weakSkills = [];
  const seenSkillIds = new Set();
  for (const item of gapReport.items || []) {
    if (item.gap > 0 || item.studentScore < 70) {
      weakSkills.push({
        skillId: item.skillId,
        skillSlug: item.skillSlug,
        skillName: item.skillName,
        studentScore: item.studentScore,
        requiredScore: item.requiredScore,
        gap: Math.max(0, item.gap)
      });
      seenSkillIds.add(item.skillId);
    }
  }
  for (const sk of allSkillScores) {
    if (!seenSkillIds.has(sk.skillId) && sk.score < 70) {
      weakSkills.push({
        skillId: sk.skillId,
        skillSlug: sk.slug,
        skillName: sk.name,
        studentScore: sk.score,
        requiredScore: 70,
        gap: Math.max(0, 70 - sk.score)
      });
      seenSkillIds.add(sk.skillId);
    }
  }

  const filterOpts = { wantsCertificate, pricing, minRating, maxCost };
  const targetSkillIds = skillId ? [Number(skillId)] : weakSkills.map((w) => w.skillId);

  const recommendationsBySkill = [];
  for (const sId of targetSkillIds) {
    const weakMeta =
      weakSkills.find((w) => w.skillId === sId) ||
      (() => {
        const found = allSkillScores.find((s) => s.skillId === sId);
        return found
          ? {
              skillId: found.skillId,
              skillSlug: found.slug,
              skillName: found.name,
              studentScore: found.score,
              requiredScore: 70,
              gap: Math.max(0, 70 - found.score)
            }
          : null;
      })();
    if (!weakMeta) continue;

    const skillCourses = rankCourses(
      filterCourses(
        allCourses.filter((c) => c.skillId === sId),
        filterOpts
      )
    );

    if (skillCourses.length > 0) {
      recommendationsBySkill.push({
        ...weakMeta,
        courses: skillCourses
      });
    }
  }

  // Next-level suggestions based on completed courses
  const nextLevelSuggestions = [];
  const addedNextIds = new Set();
  for (const comp of completionsRes.rows) {
    const nextLevel = Number(comp.level_order) + 1;
    const candidates = rankCourses(
      filterCourses(
        allCourses.filter(
          (c) =>
            c.skillId === comp.skill_id &&
            c.levelOrder >= nextLevel &&
            !completedSet.has(c.id) &&
            !addedNextIds.has(c.id)
        ),
        filterOpts
      )
    );
    for (const cand of candidates) {
      addedNextIds.add(cand.id);
      nextLevelSuggestions.push({
        ...cand,
        unlockedAfterCourseTitle: comp.title
      });
    }
  }

  const flatRanked = rankCourses(
    recommendationsBySkill.flatMap((group) => group.courses)
  );

  return {
    filters: {
      skillId: skillId ? Number(skillId) : null,
      wantsCertificate: Boolean(wantsCertificate),
      pricing,
      minRating,
      maxCost
    },
    policyNote: wantsCertificate
      ? 'Free resources are ranked first, followed by paid resume-certificate options (Coursera, Udemy, NPTEL Certification Exam).'
      : 'Showing curated free resources first (NPTEL/SWAYAM, freeCodeCamp, YouTube, Coursera Audit). Enable "I want a resume certificate" to also see paid certificate options.',
    weakSkills,
    completedCount: completedSet.size,
    recommendationsBySkill,
    rankedCourses: flatRanked,
    nextLevelSuggestions
  };
}

export async function markCourseCompletedForUser(userId, courseId, { wantsCertificate = false } = {}) {
  const courseRes = await query(
    `SELECT c.*, s.slug AS skill_slug, s.name AS skill_name
     FROM courses c
     JOIN skills s ON s.id = c.skill_id
     WHERE c.id = $1`,
    [courseId]
  );
  if (courseRes.rows.length === 0) return null;
  const completedCourse = courseRes.rows[0];

  await query(
    `INSERT INTO user_course_completions (user_id, course_id, completed_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (user_id, course_id) DO NOTHING`,
    [userId, courseId]
  );

  const completionsRes = await query(
    `SELECT course_id FROM user_course_completions WHERE user_id = $1`,
    [userId]
  );
  const completedSet = new Set(completionsRes.rows.map((r) => r.course_id));

  const nextLevel = Number(completedCourse.level_order) + 1;
  const nextRes = await query(
    `SELECT c.*, s.slug AS skill_slug, s.name AS skill_name
     FROM courses c
     JOIN skills s ON s.id = c.skill_id
     WHERE c.skill_id = $1 AND c.level_order >= $2 AND c.id <> $3
     ORDER BY c.is_free DESC, c.rating DESC, c.cost_inr ASC, c.level_order ASC`,
    [completedCourse.skill_id, nextLevel, courseId]
  );

  let nextCourses = rankCourses(
    filterCourses(
      nextRes.rows
        .map((r) => formatCourseRow(r, completedSet))
        .filter((c) => !c.isCompleted),
      { wantsCertificate }
    )
  );

  // If no higher-level course exists in the same skill, suggest next-level courses from other skills
  if (nextCourses.length === 0) {
    const otherRes = await query(
      `SELECT c.*, s.slug AS skill_slug, s.name AS skill_name
       FROM courses c
       JOIN skills s ON s.id = c.skill_id
       WHERE c.skill_id <> $1 AND c.level_order >= $2
       ORDER BY c.is_free DESC, c.rating DESC, c.cost_inr ASC`,
      [completedCourse.skill_id, Math.min(3, nextLevel)]
    );
    nextCourses = rankCourses(
      filterCourses(
        otherRes.rows
          .map((r) => formatCourseRow(r, completedSet))
          .filter((c) => !c.isCompleted),
        { wantsCertificate }
      )
    ).slice(0, 3);
  }

  return {
    completedCourse: formatCourseRow(completedCourse, completedSet),
    nextLevelSuggestions: nextCourses
  };
}
