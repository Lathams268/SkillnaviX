import { initSchema, query, withTransaction, closeDb } from './index.js';
import { SUBJECTS_SEED, PYTHON_CURRICULUM, MATHS_APTITUDE_QUESTIONS } from './seedData.js';

export async function seedDatabase({ reset = false } = {}) {
  await initSchema();

  await withTransaction(async (tx) => {
    if (reset) {
      await tx.query('DELETE FROM test_attempts');
      await tx.query('DELETE FROM user_chapter_progress');
      await tx.query('DELETE FROM questions');
      await tx.query('DELETE FROM chapters');
      await tx.query('DELETE FROM levels');
      await tx.query('DELETE FROM domains');
    }

    const domainIdBySlug = new Map();

    for (const subj of SUBJECTS_SEED) {
      const existing = await tx.query(
        `SELECT id FROM domains WHERE slug = $1 OR LOWER(name) = LOWER($2) LIMIT 1`,
        [subj.slug, subj.name]
      );

      let domainId;
      if (existing.rows.length > 0) {
        const updated = await tx.query(
          `UPDATE domains
           SET slug = COALESCE(slug, $1),
               category = $2,
               icon = $3,
               display_order = $4,
               is_available = $5
           WHERE id = $6
           RETURNING id`,
          [subj.slug, subj.category, subj.icon, subj.displayOrder, subj.isAvailable, existing.rows[0].id]
        );
        domainId = updated.rows[0].id;
      } else {
        const inserted = await tx.query(
          `INSERT INTO domains (slug, name, category, description, icon, display_order, is_available)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [subj.slug, subj.name, subj.category, subj.description, subj.icon, subj.displayOrder, subj.isAvailable]
        );
        domainId = inserted.rows[0].id;
      }

      domainIdBySlug.set(subj.slug, domainId);

      // Every domain/subject has three levels: Basic, Intermediate, Advanced
      const defaultLevels = [
        { name: 'Basic', order: 1, desc: `Foundations of ${subj.name}.` },
        { name: 'Intermediate', order: 2, desc: `Applied patterns and core problem solving in ${subj.name}.` },
        { name: 'Advanced', order: 3, desc: `Production engineering and advanced mastery in ${subj.name}.` }
      ];

      for (const lvl of defaultLevels) {
        await tx.query(
          `INSERT INTO levels (domain_id, name, level_order, description)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (domain_id, level_order) DO NOTHING`,
          [domainId, lvl.name, lvl.order, lvl.desc]
        );
      }
    }

    // Seed full Python curriculum (Basic, Intermediate, Advanced + chapters + 15 questions per chapter)
    const pythonId = domainIdBySlug.get('python');
    if (pythonId) {
      for (const levelData of PYTHON_CURRICULUM) {
        const levelRes = await tx.query(
          `INSERT INTO levels (domain_id, name, level_order, description)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (domain_id, level_order) DO UPDATE SET
             description = EXCLUDED.description
           RETURNING id`,
          [pythonId, levelData.levelName, levelData.levelOrder, levelData.levelDescription]
        );
        const levelId = levelRes.rows[0].id;

        for (const ch of levelData.chapters) {
          const chRes = await tx.query(
            `INSERT INTO chapters (
               domain_id, level_id, chapter_order, title, topic, summary,
               notes_markdown, youtube_references, question_count, pass_percentage,
               time_limit_seconds, max_attempts
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12)
             ON CONFLICT (level_id, chapter_order) DO UPDATE SET
               title = EXCLUDED.title,
               topic = EXCLUDED.topic,
               summary = EXCLUDED.summary,
               notes_markdown = EXCLUDED.notes_markdown,
               youtube_references = EXCLUDED.youtube_references,
               question_count = EXCLUDED.question_count,
               pass_percentage = EXCLUDED.pass_percentage,
               time_limit_seconds = EXCLUDED.time_limit_seconds,
               max_attempts = EXCLUDED.max_attempts
             RETURNING id`,
            [
              pythonId,
              levelId,
              ch.chapterOrder,
              ch.title,
              ch.topic,
              ch.summary,
              ch.notesMarkdown,
              JSON.stringify(ch.youtubeReferences),
              ch.questionCount,
              ch.passPercentage,
              ch.timeLimitSeconds,
              ch.maxAttempts
            ]
          );
          const chapterId = chRes.rows[0].id;

          for (const q of ch.questions) {
            const existsQ = await tx.query(
              `SELECT id FROM questions WHERE test_type = 'chapter' AND chapter_id = $1 AND prompt = $2 LIMIT 1`,
              [chapterId, q.prompt]
            );
            if (existsQ.rows.length === 0) {
              await tx.query(
                `INSERT INTO questions (test_type, chapter_id, topic, prompt, options, correct_option_index, explanation)
                 VALUES ('chapter', $1, $2, $3, $4::jsonb, $5, $6)`,
                [chapterId, ch.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation]
              );
            }
          }
        }
      }
    }

    // Seed Maths Aptitude question bank idempotently
    for (const q of MATHS_APTITUDE_QUESTIONS) {
      const existsApt = await tx.query(
        `SELECT id FROM questions WHERE test_type = 'aptitude' AND chapter_id IS NULL AND prompt = $1 LIMIT 1`,
        [q.prompt]
      );
      if (existsApt.rows.length === 0) {
        await tx.query(
          `INSERT INTO questions (test_type, chapter_id, topic, prompt, options, correct_option_index, explanation)
           VALUES ('aptitude', NULL, $1, $2, $3::jsonb, $4, $5)`,
          [q.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation]
        );
      }
    }
  });
}

// Allow running directly via `node src/db/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const reset = process.argv.includes('--reset');
  seedDatabase({ reset })
    .then(async () => {
      const counts = await query(
        `SELECT
          (SELECT COUNT(*)::int FROM domains) AS domains,
          (SELECT COUNT(*)::int FROM levels) AS levels,
          (SELECT COUNT(*)::int FROM chapters) AS chapters,
          (SELECT COUNT(*)::int FROM questions WHERE test_type = 'chapter') AS chapter_questions,
          (SELECT COUNT(*)::int FROM questions WHERE test_type = 'aptitude') AS aptitude_questions`
      );
      console.log('Seed completed:', counts.rows[0]);
      await closeDb();
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await closeDb();
      process.exit(1);
    });
}
