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
      await tx.query('DELETE FROM subjects');
    }

    const existingSubjects = await tx.query('SELECT COUNT(*)::int AS count FROM subjects');
    if (existingSubjects.rows[0].count > 0 && !reset) {
      return;
    }

    const subjectIdBySlug = new Map();

    for (const subj of SUBJECTS_SEED) {
      const res = await tx.query(
        `INSERT INTO subjects (slug, name, category, description, icon, display_order, is_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           category = EXCLUDED.category,
           description = EXCLUDED.description,
           icon = EXCLUDED.icon,
           display_order = EXCLUDED.display_order,
           is_available = EXCLUDED.is_available
         RETURNING id`,
        [subj.slug, subj.name, subj.category, subj.description, subj.icon, subj.displayOrder, subj.isAvailable]
      );
      const subjectId = res.rows[0].id;
      subjectIdBySlug.set(subj.slug, subjectId);

      // Every subject has three levels: Basic, Intermediate, Advanced
      const defaultLevels = [
        { name: 'Basic', order: 1, desc: `Foundations of ${subj.name}.` },
        { name: 'Intermediate', order: 2, desc: `Applied patterns and core problem solving in ${subj.name}.` },
        { name: 'Advanced', order: 3, desc: `Production engineering and advanced mastery in ${subj.name}.` }
      ];

      for (const lvl of defaultLevels) {
        await tx.query(
          `INSERT INTO levels (subject_id, name, level_order, description)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (subject_id, level_order) DO NOTHING`,
          [subjectId, lvl.name, lvl.order, lvl.desc]
        );
      }
    }

    // Seed full Python curriculum (Basic, Intermediate, Advanced + chapters + 15 questions per chapter)
    const pythonId = subjectIdBySlug.get('python');
    if (pythonId) {
      for (const levelData of PYTHON_CURRICULUM) {
        const levelRes = await tx.query(
          `INSERT INTO levels (subject_id, name, level_order, description)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (subject_id, level_order) DO UPDATE SET
             description = EXCLUDED.description
           RETURNING id`,
          [pythonId, levelData.levelName, levelData.levelOrder, levelData.levelDescription]
        );
        const levelId = levelRes.rows[0].id;

        for (const ch of levelData.chapters) {
          const chRes = await tx.query(
            `INSERT INTO chapters (
               subject_id, level_id, chapter_order, title, topic, summary,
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

          await tx.query('DELETE FROM questions WHERE chapter_id = $1 AND test_type = $2', [chapterId, 'chapter']);
          for (const q of ch.questions) {
            await tx.query(
              `INSERT INTO questions (test_type, chapter_id, topic, prompt, options, correct_option_index, explanation)
               VALUES ('chapter', $1, $2, $3, $4::jsonb, $5, $6)`,
              [chapterId, ch.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation]
            );
          }
        }
      }
    }

    // Seed Maths Aptitude question bank
    const existingAptitude = await tx.query(
      `SELECT COUNT(*)::int AS count FROM questions WHERE test_type = 'aptitude'`
    );
    if (existingAptitude.rows[0].count === 0) {
      for (const q of MATHS_APTITUDE_QUESTIONS) {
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
          (SELECT COUNT(*)::int FROM subjects) AS subjects,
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
