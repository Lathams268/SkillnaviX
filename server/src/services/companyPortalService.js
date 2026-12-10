import { query } from '../db/index.js';
import { getMasterSkillsWithSynonyms } from './skillService.js';

export async function searchVerifiedStudentsForCompany(
  companyUserId,
  { skillSlugs = [], minScore = 60, studyYear = null } = {}
) {
  const filterConditions = [
    "u.role = 'student'",
    'u.email_verified = TRUE',
    'u.company_opt_in = TRUE'
  ];
  const params = [];
  let idx = 1;

  if (studyYear !== null && Number.isInteger(Number(studyYear))) {
    filterConditions.push(`u.study_year = $${idx++}`);
    params.push(Number(studyYear));
  }

  const studentsRes = await query(
    `SELECT u.id, u.name, u.email, u.mobile, u.study_year, u.domain_id, u.target_role_id,
            d.name AS domain_name, tr.name AS target_role_name
     FROM users u
     LEFT JOIN domains d ON d.id = u.domain_id
     LEFT JOIN target_roles tr ON tr.id = u.target_role_id
     WHERE ${filterConditions.join(' AND ')}
     ORDER BY u.id ASC`,
    params
  );

  const masterSkills = await getMasterSkillsWithSynonyms();
  const optedInStudents = studentsRes.rows;
  const studentIds = optedInStudents.map((s) => s.id);

  // Strictly fetch ONLY verified skill scores (is_verified = TRUE AND score > 0)
  const verifiedSkillsByUser = new Map();
  const requestsByStudent = new Map();

  if (studentIds.length > 0) {
    const usRes = await query(
      `SELECT us.user_id, us.skill_id, us.score, us.last_assessed_at, s.slug, s.name
       FROM user_skills us
       JOIN skills s ON s.id = us.skill_id
       WHERE us.user_id = ANY($1::int[])
         AND us.is_verified = TRUE
         AND us.score > 0
       ORDER BY us.score DESC, s.id ASC`,
      [studentIds]
    );
    for (const row of usRes.rows) {
      if (!verifiedSkillsByUser.has(row.user_id)) verifiedSkillsByUser.set(row.user_id, []);
      verifiedSkillsByUser.get(row.user_id).push({
        skillId: row.skill_id,
        slug: row.slug,
        name: row.name,
        score: Number(row.score),
        isVerified: true,
        lastAssessedAt: row.last_assessed_at
      });
    }

    const reqRes = await query(
      `SELECT id, student_user_id, role_title, message, status, created_at, responded_at
       FROM company_contact_requests
       WHERE company_user_id = $1 AND student_user_id = ANY($2::int[])`,
      [companyUserId, studentIds]
    );
    for (const r of reqRes.rows) {
      requestsByStudent.set(r.student_user_id, r);
    }
  }

  const requestedSlugs = (Array.isArray(skillSlugs) ? skillSlugs : [])
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean);
  const scoreFloor = Number.isFinite(Number(minScore)) ? Math.max(0, Math.min(100, Number(minScore))) : 60;

  const candidates = [];
  optedInStudents.forEach((stu, i) => {
    const verifiedSkills = verifiedSkillsByUser.get(stu.id) || [];
    if (verifiedSkills.length === 0) {
      // Only surface students with at least one verified skill
      if (requestedSlugs.length > 0) return;
    }

    if (requestedSlugs.length > 0) {
      const bySlug = new Map(verifiedSkills.map((sk) => [sk.slug, sk.score]));
      const matchesAll = requestedSlugs.every((slug) => (bySlug.get(slug) ?? 0) >= scoreFloor);
      if (!matchesAll) return;
    } else if (scoreFloor > 0) {
      const hasAnyAboveFloor = verifiedSkills.some((sk) => sk.score >= scoreFloor);
      if (!hasAnyAboveFloor) return;
    }

    const avgVerifiedScore =
      verifiedSkills.length > 0
        ? Math.round(verifiedSkills.reduce((acc, s) => acc + s.score, 0) / verifiedSkills.length)
        : 0;

    const reqRow = requestsByStudent.get(stu.id) || null;
    const isApproved = reqRow?.status === 'approved';

    candidates.push({
      studentId: stu.id,
      candidateCode: `CAND-${String(i + 1).padStart(3, '0')}`,
      studyYear: stu.study_year || null,
      domainName: stu.domain_name || 'General',
      targetRoleName: stu.target_role_name || 'Software Engineer',
      verifiedSkills,
      verifiedSkillCount: verifiedSkills.length,
      averageVerifiedScore: avgVerifiedScore,
      contactRequest: reqRow
        ? {
            id: reqRow.id,
            roleTitle: reqRow.role_title,
            status: reqRow.status,
            createdAt: reqRow.created_at,
            respondedAt: reqRow.responded_at
          }
        : null,
      contactShared: isApproved,
      // Strictly gate personal contact details behind explicit student approval
      contactDetails: isApproved
        ? {
            fullName: stu.name,
            email: stu.email,
            mobile: stu.mobile || null
          }
        : null
    });
  });

  candidates.sort((a, b) => b.averageVerifiedScore - a.averageVerifiedScore);

  const optedOutRes = await query(
    `SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'student' AND email_verified = TRUE AND company_opt_in = FALSE`
  );

  return {
    privacyPolicy:
      'Only students who explicitly opted in appear here. Only test-verified skill scores are displayed; personal contact details are shared strictly after the student approves your request.',
    filters: {
      skills: requestedSlugs,
      minScore: scoreFloor,
      studyYear: studyYear ? Number(studyYear) : null
    },
    availableSkills: masterSkills.map((s) => ({ id: s.id, slug: s.slug, name: s.name })),
    summary: {
      optedInStudentsCount: optedInStudents.length,
      excludedOptedOutCount: optedOutRes.rows[0]?.cnt || 0,
      matchingCandidatesCount: candidates.length
    },
    candidates
  };
}

export async function createContactRequestForStudent(
  companyUser,
  studentId,
  { roleTitle, message = '' }
) {
  // Confirm student exists AND has opted in to company discovery
  const stuRes = await query(
    `SELECT id, name, company_opt_in FROM users WHERE id = $1 AND role = 'student' AND email_verified = TRUE`,
    [studentId]
  );
  if (stuRes.rows.length === 0 || !stuRes.rows[0].company_opt_in) {
    const err = new Error('Student is not available or has not opted in to the Company Portal.');
    err.status = 404;
    err.code = 'STUDENT_NOT_OPTED_IN';
    throw err;
  }

  const companyDisplay = companyUser.companyName || companyUser.fullName || 'Hiring Partner';

  const ins = await query(
    `INSERT INTO company_contact_requests (company_user_id, student_user_id, role_title, message, status)
     VALUES ($1, $2, $3, $4, 'pending')
     ON CONFLICT (company_user_id, student_user_id) DO UPDATE SET
       role_title = EXCLUDED.role_title,
       message = EXCLUDED.message,
       status = CASE WHEN company_contact_requests.status = 'approved' THEN 'approved' ELSE 'pending' END
     RETURNING *`,
    [companyUser.id, studentId, roleTitle, message]
  );

  const reqRow = ins.rows[0];

  // Notify student in-app so they can explicitly approve or decline sharing their contact details
  const title = `Contact Request from ${companyDisplay} for ${roleTitle}`;
  const body = `${companyDisplay} matched your verified skills for "${roleTitle}" and requested your contact details. ${message ? `Message: ${message}` : 'Approve or decline in your Alerts.'}`;

  await query(
    `INSERT INTO notifications (
       user_id, sender_user_id, type, title, message, metadata, is_read, email_sent
     )
     VALUES ($1, $2, 'company_contact_request', $3, $4, $5::jsonb, FALSE, FALSE)`,
    [
      studentId,
      companyUser.id,
      title,
      body,
      JSON.stringify({
        requestId: reqRow.id,
        companyName: companyDisplay,
        recruiterName: companyUser.fullName,
        roleTitle,
        message,
        status: reqRow.status
      })
    ]
  );

  return {
    id: reqRow.id,
    studentId: reqRow.student_user_id,
    roleTitle: reqRow.role_title,
    message: reqRow.message,
    status: reqRow.status,
    createdAt: reqRow.created_at
  };
}

export async function listContactRequestsForStudent(studentId) {
  const res = await query(
    `SELECT r.id, r.role_title, r.message, r.status, r.created_at, r.responded_at,
            u.name AS recruiter_name, u.company_name
     FROM company_contact_requests r
     JOIN users u ON u.id = r.company_user_id
     WHERE r.student_user_id = $1
     ORDER BY r.created_at DESC, r.id DESC`,
    [studentId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    companyName: r.company_name || r.recruiter_name,
    recruiterName: r.recruiter_name,
    roleTitle: r.role_title,
    message: r.message,
    status: r.status,
    createdAt: r.created_at,
    respondedAt: r.responded_at
  }));
}

export async function respondToContactRequest(studentId, requestId, decision) {
  const upd = await query(
    `UPDATE company_contact_requests
     SET status = $1, responded_at = NOW()
     WHERE id = $2 AND student_user_id = $3
     RETURNING *`,
    [decision, requestId, studentId]
  );
  if (upd.rows.length === 0) return null;

  // Keep notification metadata synced for clean UI display
  await query(
    `UPDATE notifications
     SET is_read = TRUE,
         metadata = jsonb_set(metadata, '{status}', to_jsonb($1::text), true)
     WHERE user_id = $2
       AND type = 'company_contact_request'
       AND (metadata->>'requestId')::int = $3`,
    [decision, studentId, requestId]
  );

  const row = upd.rows[0];
  return {
    id: row.id,
    roleTitle: row.role_title,
    status: row.status,
    respondedAt: row.responded_at
  };
}
