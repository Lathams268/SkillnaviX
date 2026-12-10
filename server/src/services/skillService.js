import { query } from '../db/index.js';

export function normalizeSkillAlias(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function resolveSkillByAlias(topicOrAlias, db = { query }) {
  const norm = normalizeSkillAlias(topicOrAlias);
  if (!norm) return null;

  const synRes = await db.query(
    `SELECT s.id, s.slug, s.name, s.category, s.description, s.is_sample
     FROM skill_synonyms ss
     JOIN skills s ON s.id = ss.skill_id
     WHERE ss.normalized_synonym = $1
     LIMIT 1`,
    [norm]
  );
  if (synRes.rows.length > 0) return synRes.rows[0];

  const directRes = await db.query(
    `SELECT id, slug, name, category, description, is_sample
     FROM skills
     WHERE slug = $1 OR LOWER(name) = $2
     LIMIT 1`,
    [norm.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), norm]
  );
  return directRes.rows[0] || null;
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
}

async function upsertUserSkillScore(userId, skillId, score, { incrementAttempts = true } = {}, db = { query }) {
  const bounded = clampScore(score);
  const status = bounded >= 70 ? 'proficient' : bounded > 0 ? 'in_progress' : 'not_started';

  await db.query(
    `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, is_verified, source, last_assessed_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, TRUE, 'assessment', NOW(), NOW())
     ON CONFLICT (user_id, skill_id) DO UPDATE SET
       status = EXCLUDED.status,
       score = EXCLUDED.score,
       attempts_count = user_skills.attempts_count + $5,
       is_verified = TRUE,
       source = 'assessment',
       last_assessed_at = NOW(),
       updated_at = NOW()`,
    [userId, skillId, status, bounded, incrementAttempts ? 1 : 0]
  );
}

export async function syncUserSkillsFromAttempt(userId, attemptRow, db = { query }) {
  if (!attemptRow || !['submitted', 'expired'].includes(attemptRow.status)) {
    return [];
  }

  const updatedSkills = [];

  if (attemptRow.test_type === 'chapter') {
    let skillId = null;
    if (attemptRow.chapter_id) {
      const chRes = await db.query('SELECT skill_id, topic FROM chapters WHERE id = $1', [attemptRow.chapter_id]);
      if (chRes.rows.length > 0) {
        skillId = chRes.rows[0].skill_id;
        if (!skillId) {
          const resolved = await resolveSkillByAlias(chRes.rows[0].topic, db);
          skillId = resolved?.id || null;
        }
      }
    }
    if (!skillId) {
      const resolved = await resolveSkillByAlias(attemptRow.topic, db);
      skillId = resolved?.id || null;
    }

    if (skillId) {
      // Average the latest finished attempt score across each chapter mapped to this skill
      const chaptersForSkill = await db.query(
        `SELECT DISTINCT ON (t.chapter_id) t.chapter_id, t.score_percentage
         FROM test_attempts t
         LEFT JOIN chapters c ON c.id = t.chapter_id
         WHERE t.user_id = $1
           AND t.test_type = 'chapter'
           AND t.status IN ('submitted', 'expired')
           AND (c.skill_id = $2 OR LOWER(t.topic) = (SELECT LOWER(name) FROM skills WHERE id = $2))
         ORDER BY t.chapter_id, t.submitted_at DESC NULLS LAST, t.id DESC`,
        [userId, skillId]
      );

      let finalScore = attemptRow.score_percentage;
      if (chaptersForSkill.rows.length > 0) {
        const sum = chaptersForSkill.rows.reduce((acc, r) => acc + Number(r.score_percentage || 0), 0);
        finalScore = Math.round(sum / chaptersForSkill.rows.length);
      }

      await upsertUserSkillScore(userId, skillId, finalScore, { incrementAttempts: true }, db);
      updatedSkills.push({ skillId, score: clampScore(finalScore) });
    }
    return updatedSkills;
  }

  if (attemptRow.test_type === 'aptitude') {
    const questionIds = Array.isArray(attemptRow.question_ids) ? attemptRow.question_ids : [];
    const answers = attemptRow.answers && typeof attemptRow.answers === 'object' ? attemptRow.answers : {};
    if (questionIds.length === 0) return updatedSkills;

    const qRes = await db.query(
      `SELECT id, topic, skill_id, correct_option_index
       FROM questions
       WHERE id = ANY($1::int[])`,
      [questionIds]
    );

    const statsBySkill = new Map();
    for (const q of qRes.rows) {
      let sId = q.skill_id;
      if (!sId) {
        const resolved = await resolveSkillByAlias(q.topic, db);
        sId = resolved?.id || null;
      }
      if (!sId) continue;

      if (!statsBySkill.has(sId)) {
        statsBySkill.set(sId, { total: 0, correct: 0 });
      }
      const entry = statsBySkill.get(sId);
      entry.total += 1;
      if (typeof answers[q.id] === 'number' && answers[q.id] === q.correct_option_index) {
        entry.correct += 1;
      }
    }

    for (const [sId, st] of statsBySkill.entries()) {
      const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
      await upsertUserSkillScore(userId, sId, pct, { incrementAttempts: true }, db);
      updatedSkills.push({ skillId: sId, score: clampScore(pct) });
    }
  }

  return updatedSkills;
}

export async function getMasterSkillsWithSynonyms() {
  const skillsRes = await query(
    `SELECT id, slug, name, category, description, is_sample
     FROM skills
     ORDER BY id ASC`
  );
  const synRes = await query(
    `SELECT skill_id, synonym, normalized_synonym
     FROM skill_synonyms
     ORDER BY id ASC`
  );

  const synsBySkill = new Map();
  for (const row of synRes.rows) {
    if (!synsBySkill.has(row.skill_id)) synsBySkill.set(row.skill_id, []);
    synsBySkill.get(row.skill_id).push(row.synonym);
  }

  return skillsRes.rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    category: s.category,
    description: s.description,
    isSample: s.is_sample,
    synonyms: synsBySkill.get(s.id) || []
  }));
}

export async function getUserSkillScores(userId) {
  const res = await query(
    `SELECT
       s.id,
       s.slug,
       s.name,
       s.category,
       s.description,
       s.is_sample,
       COALESCE(us.score, 0) AS score,
       COALESCE(us.status, 'not_started') AS status,
       COALESCE(us.attempts_count, 0) AS attempts_count,
       COALESCE(us.is_verified, FALSE) AS is_verified,
       COALESCE(us.source, 'assessment') AS source,
       us.last_assessed_at
     FROM skills s
     LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = $1
     ORDER BY COALESCE(us.score, 0) ASC, s.id ASC`,
    [userId]
  );

  return res.rows.map((r) => ({
    skillId: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    description: r.description,
    isSample: r.is_sample,
    score: r.score,
    status: r.status,
    attemptsCount: r.attempts_count,
    isVerified: Boolean(r.is_verified) && r.score > 0,
    source: r.source,
    lastAssessedAt: r.last_assessed_at
  }));
}
