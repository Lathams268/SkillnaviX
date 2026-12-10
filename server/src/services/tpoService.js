import { query } from '../db/index.js';
import { getJobSourceStatus, SKILL_PROFICIENCY_THRESHOLD } from './jobService.js';

const ROLE_READY_MIN_MATCH_PCT = 50;

export async function getTpoBatchDashboard({ studyYear = null, domainId = null } = {}) {
  const filterConditions = ["u.role = 'student'", 'u.email_verified = TRUE'];
  const params = [];
  let idx = 1;

  if (studyYear !== null && Number.isInteger(Number(studyYear))) {
    filterConditions.push(`u.study_year = $${idx++}`);
    params.push(Number(studyYear));
  }
  if (domainId !== null && Number.isInteger(Number(domainId))) {
    filterConditions.push(`u.domain_id = $${idx++}`);
    params.push(Number(domainId));
  }

  const allStudentsRes = await query(
    `SELECT u.id, u.domain_id, u.target_role_id, u.study_year, u.tpo_consent,
            d.name AS domain_name, tr.name AS target_role_name
     FROM users u
     LEFT JOIN domains d ON d.id = u.domain_id
     LEFT JOIN target_roles tr ON tr.id = u.target_role_id
     WHERE ${filterConditions.join(' AND ')}
     ORDER BY u.id ASC`,
    params
  );

  const totalStudents = allStudentsRes.rows.length;
  const consentedStudents = allStudentsRes.rows.filter((s) => Boolean(s.tpo_consent));
  const optedOutStudents = totalStudents - consentedStudents.length;
  const consentedIds = consentedStudents.map((s) => s.id);

  // Load target roles & their required skills
  const rolesRes = await query(
    `SELECT id, slug, name, description, is_sample FROM target_roles ORDER BY id ASC`
  );
  const roleReqsRes = await query(
    `SELECT rsr.target_role_id, rsr.skill_id, rsr.required_score, s.slug, s.name AS skill_name
     FROM role_skill_requirements rsr
     JOIN skills s ON s.id = rsr.skill_id
     ORDER BY rsr.target_role_id ASC, s.id ASC`
  );

  const reqsByRole = new Map();
  const trackedSkillInfo = new Map();
  for (const r of roleReqsRes.rows) {
    if (!reqsByRole.has(r.target_role_id)) reqsByRole.set(r.target_role_id, []);
    reqsByRole.get(r.target_role_id).push({
      skillId: r.skill_id,
      slug: r.slug,
      name: r.skill_name,
      requiredScore: r.required_score
    });
    if (!trackedSkillInfo.has(r.skill_id)) {
      trackedSkillInfo.set(r.skill_id, {
        skillId: r.skill_id,
        slug: r.slug,
        name: r.skill_name
      });
    }
  }

  // Load chapter counts per domain
  const domainChapterCountsRes = await query(
    `SELECT domain_id, COUNT(*)::int AS total_chapters FROM chapters GROUP BY domain_id`
  );
  const totalChaptersByDomain = new Map(
    domainChapterCountsRes.rows.map((r) => [r.domain_id, r.total_chapters])
  );

  // Load consenting students' skills, chapter progress, and aptitude passes ONLY for consentedIds
  const skillsByUser = new Map();
  const passedChaptersByUser = new Map();
  const aptitudePassedUsers = new Set();

  if (consentedIds.length > 0) {
    const usRes = await query(
      `SELECT user_id, skill_id, score, status
       FROM user_skills
       WHERE user_id = ANY($1::int[])`,
      [consentedIds]
    );
    for (const row of usRes.rows) {
      if (!skillsByUser.has(row.user_id)) skillsByUser.set(row.user_id, new Map());
      skillsByUser.get(row.user_id).set(row.skill_id, Number(row.score || 0));
    }

    const progRes = await query(
      `SELECT p.user_id, c.domain_id, COUNT(*)::int AS passed_count
       FROM user_chapter_progress p
       JOIN chapters c ON c.id = p.chapter_id
       WHERE p.user_id = ANY($1::int[]) AND p.is_passed = TRUE
       GROUP BY p.user_id, c.domain_id`,
      [consentedIds]
    );
    for (const row of progRes.rows) {
      passedChaptersByUser.set(`${row.user_id}:${row.domain_id}`, row.passed_count);
    }

    const aptRes = await query(
      `SELECT DISTINCT user_id
       FROM test_attempts
       WHERE user_id = ANY($1::int[]) AND test_type = 'aptitude' AND passed = TRUE`,
      [consentedIds]
    );
    for (const row of aptRes.rows) {
      aptitudePassedUsers.add(row.user_id);
    }
  }

  // Compute aggregate progress, most common missing skills, role readiness, and anonymised cohort rows
  const missingSkillStats = new Map();
  for (const [skillId, info] of trackedSkillInfo.entries()) {
    missingSkillStats.set(skillId, {
      ...info,
      missingCount: 0,
      proficientCount: 0,
      scoreSum: 0
    });
  }

  const roleStats = rolesRes.rows.map((role) => ({
    roleId: role.id,
    slug: role.slug,
    name: role.name,
    isSample: role.is_sample,
    requiredSkillCount: (reqsByRole.get(role.id) || []).length,
    readyStudentsCount: 0,
    strongReadyStudentsCount: 0,
    matchSum: 0
  }));

  const yearBuckets = new Map();
  const anonymisedCohort = [];

  let completionSum = 0;
  let avgSkillScoreSum = 0;

  consentedStudents.forEach((stu, index) => {
    const scoreMap = skillsByUser.get(stu.id) || new Map();
    const totalCh = stu.domain_id ? totalChaptersByDomain.get(stu.domain_id) || 0 : 0;
    const passedCh = stu.domain_id
      ? passedChaptersByUser.get(`${stu.id}:${stu.domain_id}`) || 0
      : 0;
    const completionPct = totalCh > 0 ? Math.round((passedCh / totalCh) * 100) : 0;

    // Average score across all tracked skills for this student (or their assessed skills)
    let studentSkillTotal = 0;
    for (const [skillId, stat] of missingSkillStats.entries()) {
      const score = scoreMap.get(skillId) ?? 0;
      studentSkillTotal += score;
      stat.scoreSum += score;
      if (score >= SKILL_PROFICIENCY_THRESHOLD) {
        stat.proficientCount += 1;
      } else {
        stat.missingCount += 1;
      }
    }
    const studentAvgSkill =
      missingSkillStats.size > 0 ? Math.round(studentSkillTotal / missingSkillStats.size) : 0;

    completionSum += completionPct;
    avgSkillScoreSum += studentAvgSkill;

    // Evaluate readiness against every target role
    let readyRolesCount = 0;
    for (const rs of roleStats) {
      const reqs = reqsByRole.get(rs.roleId) || [];
      if (reqs.length === 0) continue;
      let matched = 0;
      for (const req of reqs) {
        const sc = scoreMap.get(req.skillId) ?? 0;
        if (sc >= SKILL_PROFICIENCY_THRESHOLD) {
          matched += 1;
        }
      }
      const matchPct = Math.round((matched / reqs.length) * 100);
      rs.matchSum += matchPct;
      if (matchPct >= ROLE_READY_MIN_MATCH_PCT) {
        rs.readyStudentsCount += 1;
        readyRolesCount += 1;
      }
      if (matchPct >= 75) {
        rs.strongReadyStudentsCount += 1;
      }
    }

    const yearKey = stu.study_year ? `Year ${stu.study_year}` : 'Year Unspecified';
    if (!yearBuckets.has(yearKey)) {
      yearBuckets.set(yearKey, {
        label: yearKey,
        studyYear: stu.study_year || null,
        studentCount: 0,
        completionSum: 0,
        avgSkillSum: 0,
        readyForAnyRoleCount: 0
      });
    }
    const bucket = yearBuckets.get(yearKey);
    bucket.studentCount += 1;
    bucket.completionSum += completionPct;
    bucket.avgSkillSum += studentAvgSkill;
    if (readyRolesCount > 0) bucket.readyForAnyRoleCount += 1;

    // Strictly anonymised row — zero PII (no name, email, mobile, AUID, or user ID)
    anonymisedCohort.push({
      cohortCode: `STU-${String(index + 1).padStart(3, '0')}`,
      studyYear: stu.study_year || null,
      domainName: stu.domain_name || 'Unassigned',
      targetRoleName: stu.target_role_name || 'General',
      completionPercentage: completionPct,
      averageSkillScore: studentAvgSkill,
      aptitudePassed: aptitudePassedUsers.has(stu.id),
      readyRolesCount
    });
  });

  const consentedCount = consentedStudents.length;

  const mostCommonMissingSkills = Array.from(missingSkillStats.values())
    .map((s) => ({
      skillId: s.skillId,
      slug: s.slug,
      name: s.name,
      missingCount: s.missingCount,
      proficientCount: s.proficientCount,
      missingPercentage: consentedCount > 0 ? Math.round((s.missingCount / consentedCount) * 100) : 0,
      averageScore: consentedCount > 0 ? Math.round(s.scoreSum / consentedCount) : 0
    }))
    .sort((a, b) => {
      if (b.missingCount !== a.missingCount) return b.missingCount - a.missingCount;
      return a.averageScore - b.averageScore;
    });

  const roleReadiness = roleStats.map((rs) => ({
    roleId: rs.roleId,
    slug: rs.slug,
    name: rs.name,
    isSample: rs.isSample,
    requiredSkillCount: rs.requiredSkillCount,
    readyStudentsCount: rs.readyStudentsCount,
    strongReadyStudentsCount: rs.strongReadyStudentsCount,
    readyPercentage:
      consentedCount > 0 ? Math.round((rs.readyStudentsCount / consentedCount) * 100) : 0,
    averageMatchPercentage: consentedCount > 0 ? Math.round(rs.matchSum / consentedCount) : 0
  }));

  const yearBreakdown = Array.from(yearBuckets.values())
    .map((b) => ({
      label: b.label,
      studyYear: b.studyYear,
      studentCount: b.studentCount,
      averageCompletionPercentage: Math.round(b.completionSum / b.studentCount),
      averageSkillScore: Math.round(b.avgSkillSum / b.studentCount),
      readyForAnyRoleCount: b.readyForAnyRoleCount
    }))
    .sort((a, b) => (a.studyYear || 99) - (b.studyYear || 99));

  const domainsRes = await query(
    `SELECT id, slug, name FROM domains WHERE is_available = TRUE ORDER BY display_order ASC, id ASC`
  );
  const jobCountRes = await query(
    `SELECT COUNT(*)::int AS active_jobs FROM job_listings WHERE is_active = TRUE`
  );

  return {
    privacyNotice:
      'Aggregate and anonymised batch analytics only. Students who have not granted TPO consent are excluded from all metrics and no personal identifiers (name, email, mobile, or AUID) are exposed.',
    filters: {
      studyYear: studyYear ? Number(studyYear) : null,
      domainId: domainId ? Number(domainId) : null
    },
    availableDomains: domainsRes.rows,
    consentSummary: {
      totalStudents,
      consentedStudents: consentedCount,
      optedOutStudents,
      consentRatePercentage: totalStudents > 0 ? Math.round((consentedCount / totalStudents) * 100) : 0
    },
    batchProgress: {
      averageCompletionPercentage:
        consentedCount > 0 ? Math.round(completionSum / consentedCount) : 0,
      averageSkillScore: consentedCount > 0 ? Math.round(avgSkillScoreSum / consentedCount) : 0,
      aptitudePassedCount: aptitudePassedUsers.size,
      aptitudePassRatePercentage:
        consentedCount > 0 ? Math.round((aptitudePassedUsers.size / consentedCount) * 100) : 0,
      activeJobListingsCount: jobCountRes.rows[0]?.active_jobs || 0
    },
    mostCommonMissingSkills,
    roleReadiness,
    yearBreakdown,
    anonymisedCohort,
    jobSources: getJobSourceStatus()
  };
}
