import { query } from '../db/index.js';

export async function getOrderedSubjectChapters(subjectId, db = { query }) {
  const res = await db.query(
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
       c.notes_markdown,
       c.youtube_references,
       c.question_count,
       c.pass_percentage,
       c.time_limit_seconds,
       c.max_attempts
     FROM chapters c
     JOIN levels l ON l.id = c.level_id
     WHERE c.domain_id = $1
     ORDER BY l.level_order ASC, c.chapter_order ASC`,
    [subjectId]
  );
  return res.rows;
}

export async function ensureSubjectProgressInitialized(userId, subjectId, db = { query }) {
  const chapters = await getOrderedSubjectChapters(subjectId, db);
  if (chapters.length === 0) return chapters;

  for (let i = 0; i < chapters.length; i += 1) {
    const ch = chapters[i];
    const shouldUnlockFirst = i === 0 && ch.level_order === 1;
    await db.query(
      `INSERT INTO user_chapter_progress (user_id, chapter_id, is_unlocked, unlocked_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, chapter_id) DO NOTHING`,
      [userId, ch.id, shouldUnlockFirst, shouldUnlockFirst ? new Date() : null]
    );
  }

  return chapters;
}

export async function buildRoadmapForUser(userId, subjectId) {
  const subjectRes = await query('SELECT * FROM domains WHERE id = $1', [subjectId]);
  if (subjectRes.rows.length === 0) {
    return null;
  }
  const subject = subjectRes.rows[0];

  await ensureSubjectProgressInitialized(userId, subjectId);

  const levelsRes = await query(
    `SELECT id, name, level_order, description
     FROM levels
     WHERE domain_id = $1
     ORDER BY level_order ASC`,
    [subjectId]
  );

  const chaptersRes = await query(
    `SELECT
       c.id,
       c.level_id,
       c.chapter_order,
       c.title,
       c.topic,
       c.summary,
       c.youtube_references,
       c.question_count,
       c.pass_percentage,
       c.time_limit_seconds,
       c.max_attempts,
       l.level_order,
       COALESCE(p.is_unlocked, FALSE) AS is_unlocked,
       COALESCE(p.is_passed, FALSE) AS is_passed,
       COALESCE(p.best_score, 0) AS best_score,
       COALESCE(p.attempts_used, 0) AS attempts_used,
       p.unlocked_at,
       p.passed_at
     FROM chapters c
     JOIN levels l ON l.id = c.level_id
     LEFT JOIN user_chapter_progress p
       ON p.chapter_id = c.id AND p.user_id = $1
     WHERE c.domain_id = $2
     ORDER BY l.level_order ASC, c.chapter_order ASC`,
    [userId, subjectId]
  );

  const chaptersByLevel = new Map();
  for (const row of chaptersRes.rows) {
    if (!chaptersByLevel.has(row.level_id)) {
      chaptersByLevel.set(row.level_id, []);
    }
    chaptersByLevel.get(row.level_id).push({
      id: row.id,
      chapterOrder: row.chapter_order,
      title: row.title,
      topic: row.topic,
      summary: row.summary,
      youtubeReferences: Array.isArray(row.youtube_references) ? row.youtube_references : [],
      questionCount: row.question_count,
      passPercentage: row.pass_percentage,
      timeLimitSeconds: row.time_limit_seconds,
      maxAttempts: row.max_attempts,
      isUnlocked: row.is_unlocked,
      isPassed: row.is_passed,
      bestScore: row.best_score,
      attemptsUsed: row.attempts_used,
      attemptsRemaining: Math.max(0, row.max_attempts - row.attempts_used),
      unlockedAt: row.unlocked_at,
      passedAt: row.passed_at
    });
  }

  const levels = levelsRes.rows.map((lvl) => {
    const levelChapters = chaptersByLevel.get(lvl.id) || [];
    const isUnlocked =
      lvl.level_order === 1 || levelChapters.some((ch) => ch.isUnlocked);
    const isCompleted =
      levelChapters.length > 0 && levelChapters.every((ch) => ch.isPassed);

    return {
      id: lvl.id,
      name: lvl.name,
      levelOrder: lvl.level_order,
      description: lvl.description,
      isUnlocked,
      isCompleted,
      chapters: levelChapters
    };
  });

  const totalChapters = chaptersRes.rows.length;
  const passedChapters = chaptersRes.rows.filter((ch) => ch.is_passed).length;
  const allLevelsCompleted = totalChapters > 0 && passedChapters === totalChapters;

  const aptitudeStatsRes = await query(
    `SELECT
       COUNT(*)::int AS attempts_count,
       MAX(score_percentage)::int AS best_score,
       BOOL_OR(passed) AS has_passed
     FROM test_attempts
     WHERE user_id = $1 AND test_type = 'aptitude' AND status IN ('submitted', 'expired')`,
    [userId]
  );
  const apt = aptitudeStatsRes.rows[0] || {};

  return {
    subject: {
      id: subject.id,
      slug: subject.slug,
      name: subject.name,
      category: subject.category,
      description: subject.description,
      icon: subject.icon
    },
    progressSummary: {
      totalChapters,
      passedChapters,
      completionPercentage: totalChapters > 0 ? Math.round((passedChapters / totalChapters) * 100) : 0,
      allLevelsCompleted
    },
    aptitudeGate: {
      isUnlocked: allLevelsCompleted,
      attemptsCount: apt.attempts_count || 0,
      bestScore: apt.best_score ?? null,
      hasPassed: Boolean(apt.has_passed)
    },
    levels
  };
}

export async function unlockNextChapterAfterPass(userId, passedChapterId, db = { query }) {
  const currentRes = await db.query(
    `SELECT c.domain_id AS subject_id, l.level_order, c.chapter_order
     FROM chapters c
     JOIN levels l ON l.id = c.level_id
     WHERE c.id = $1`,
    [passedChapterId]
  );
  if (currentRes.rows.length === 0) return { nextChapter: null, allLevelsCompleted: false };

  const { subject_id: subjectId } = currentRes.rows[0];
  const ordered = await getOrderedSubjectChapters(subjectId, db);
  const idx = ordered.findIndex((c) => c.id === passedChapterId);

  let nextChapter = null;
  if (idx >= 0 && idx + 1 < ordered.length) {
    const candidate = ordered[idx + 1];
    await db.query(
      `INSERT INTO user_chapter_progress (user_id, chapter_id, is_unlocked, unlocked_at)
       VALUES ($1, $2, TRUE, NOW())
       ON CONFLICT (user_id, chapter_id) DO UPDATE SET
         is_unlocked = TRUE,
         unlocked_at = COALESCE(user_chapter_progress.unlocked_at, NOW())`,
      [userId, candidate.id]
    );
    nextChapter = {
      id: candidate.id,
      title: candidate.title,
      levelName: candidate.level_name,
      levelOrder: candidate.level_order,
      chapterOrder: candidate.chapter_order
    };
  }

  const passedRes = await db.query(
    `SELECT COUNT(*)::int AS passed_count
     FROM user_chapter_progress p
     JOIN chapters c ON c.id = p.chapter_id
     WHERE p.user_id = $1 AND c.domain_id = $2 AND p.is_passed = TRUE`,
    [userId, subjectId]
  );

  const allLevelsCompleted =
    ordered.length > 0 && passedRes.rows[0].passed_count === ordered.length;

  return { nextChapter, allLevelsCompleted };
}
