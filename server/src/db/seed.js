import bcrypt from 'bcryptjs';
import { initSchema, query, withTransaction, closeDb } from './index.js';
import { SUBJECTS_SEED, PYTHON_CURRICULUM, MATHS_APTITUDE_QUESTIONS } from './seedData.js';
import { PYTHON_FUNDAMENTALS_LESSON } from '../content/pythonFundamentalsLesson.js';
import {
  EXTRA_COURSES_BY_SLUG,
  PYTHON_UPGRADED_LESSONS,
  APTITUDE_FULL_LESSONS,
  attachTricksSection
} from '../content/courses/index.js';
import {
  SKILLS_SEED,
  TARGET_ROLES_SEED,
  SAMPLE_MENTOR_SEED,
  SAMPLE_STUDENTS_SEED
} from './seedPhase2Data.js';
import { COMPANIES_SEED } from './seedPhase3Data.js';
import {
  CURATED_RECRUITERS_SEED,
  EXTRA_SAMPLE_STUDENTS_PHASE4,
  SAMPLE_JOB_LISTINGS_SEED,
  SAMPLE_STUDENT_PHASE4_UPDATES,
  SAMPLE_TPO_SEED
} from './seedPhase4Data.js';
import {
  CURATED_COURSES_SEED,
  SAMPLE_COMPANY_USER_SEED,
  SAMPLE_STUDENT_PHASE5_OPT_IN
} from './seedPhase5Data.js';

function normalizeAlias(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildSeedDedupeKey(companyName, title, listingType = 'job') {
  const norm = (v) =>
    String(v || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  return `${norm(companyName)}::${norm(title)}::${norm(listingType)}`;
}

export async function seedDatabase({ reset = false } = {}) {
  await initSchema();

  await withTransaction(async (tx) => {
    if (reset) {
      await tx.query('DELETE FROM topic_youtube_videos');
      await tx.query('DELETE FROM study_notes');
      await tx.query('DELETE FROM anonymous_usage_events');
      await tx.query('DELETE FROM pilot_feedback');
      await tx.query('DELETE FROM company_contact_requests');
      await tx.query('DELETE FROM student_resumes');
      await tx.query('DELETE FROM user_course_completions');
      await tx.query('DELETE FROM courses');
      await tx.query('DELETE FROM doubt_chat_messages');
      await tx.query('DELETE FROM job_sync_runs');
      await tx.query('DELETE FROM job_listing_skills');
      await tx.query('DELETE FROM job_listings');
      await tx.query('DELETE FROM curated_recruiters');
      await tx.query('DELETE FROM interview_failure_reviews');
      await tx.query('DELETE FROM mock_interviews');
      await tx.query('DELETE FROM company_role_skills');
      await tx.query('DELETE FROM company_roles');
      await tx.query('DELETE FROM companies');
      await tx.query('DELETE FROM notifications');
      await tx.query('DELETE FROM mentor_students');
      await tx.query('DELETE FROM user_skills');
      await tx.query('DELETE FROM test_attempts');
      await tx.query('DELETE FROM user_chapter_progress');
      await tx.query('DELETE FROM questions');
      await tx.query('DELETE FROM chapters');
      await tx.query('DELETE FROM levels');
      await tx.query('DELETE FROM role_skill_requirements');
      await tx.query('DELETE FROM target_roles');
      await tx.query('DELETE FROM skill_synonyms');
      await tx.query('DELETE FROM skills');
      await tx.query('DELETE FROM users');
      await tx.query('DELETE FROM domains');
    }

    // 1. Seed master skills and synonyms (marked is_sample = TRUE)
    const skillIdBySlug = new Map();
    const skillIdByAlias = new Map();

    for (const sk of SKILLS_SEED) {
      const existingSkill = await tx.query(
        `SELECT id FROM skills WHERE slug = $1 OR LOWER(name) = LOWER($2) LIMIT 1`,
        [sk.slug, sk.name]
      );

      let skillId;
      if (existingSkill.rows.length > 0) {
        const upd = await tx.query(
          `UPDATE skills
           SET slug = COALESCE(slug, $1),
               category = COALESCE(category, $2),
               description = COALESCE(description, $3)
           WHERE id = $4
           RETURNING id`,
          [sk.slug, sk.category, sk.description, existingSkill.rows[0].id]
        );
        skillId = upd.rows[0].id;
      } else {
        const ins = await tx.query(
          `INSERT INTO skills (slug, name, category, description, is_sample)
           VALUES ($1, $2, $3, $4, TRUE)
           RETURNING id`,
          [sk.slug, sk.name, sk.category, sk.description]
        );
        skillId = ins.rows[0].id;
      }

      skillIdBySlug.set(sk.slug, skillId);
      skillIdByAlias.set(normalizeAlias(sk.name), skillId);

      for (const alias of sk.synonyms) {
        const norm = normalizeAlias(alias);
        skillIdByAlias.set(norm, skillId);
        await tx.query(
          `INSERT INTO skill_synonyms (skill_id, synonym, normalized_synonym, is_sample)
           VALUES ($1, $2, $3, TRUE)
           ON CONFLICT (normalized_synonym) DO UPDATE SET
             skill_id = EXCLUDED.skill_id,
             synonym = EXCLUDED.synonym`,
          [skillId, alias, norm]
        );
      }
    }

    // 2. Seed domains & core subjects (non-destructive)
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

    // 3. Seed ALL 12 Domain & Core Subject curricula (Python + Java + DSA + Full Stack + DS + AI/ML + Cloud + Security + Embedded + OS + DBMS + CN)
    const pythonId = domainIdBySlug.get('python');
    const pythonChaptersInOrder = [];
    const subjectCategoryBySlug = new Map(SUBJECTS_SEED.map((s) => [s.slug, s.category]));

    async function seedCourseCurriculum(slug, curriculum, { collectChapters = null } = {}) {
      const domId = domainIdBySlug.get(slug);
      if (!domId) return;
      const sectionType = subjectCategoryBySlug.get(slug) === 'core_subject' ? 'core_subject' : 'domain';

      for (const levelData of curriculum) {
        const levelRes = await tx.query(
          `INSERT INTO levels (domain_id, name, level_order, description)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (domain_id, level_order) DO UPDATE SET
             description = EXCLUDED.description
           RETURNING id`,
          [domId, levelData.levelName, levelData.levelOrder, levelData.levelDescription]
        );
        const levelId = levelRes.rows[0].id;

        for (const ch of levelData.chapters) {
          const baseNotes =
            slug === 'python' && PYTHON_UPGRADED_LESSONS[ch.topic]
              ? PYTHON_UPGRADED_LESSONS[ch.topic]
              : ch.notesMarkdown;
          const effectiveNotes = attachTricksSection(baseNotes, ch.topic);
          const chSkillId =
            skillIdByAlias.get(normalizeAlias(ch.topic)) ||
            skillIdBySlug.get(slug) ||
            null;

          const chRes = await tx.query(
            `INSERT INTO chapters (
               domain_id, level_id, chapter_order, title, topic, summary,
               notes_markdown, youtube_references, question_count, pass_percentage,
               time_limit_seconds, max_attempts, skill_id
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12, $13)
             ON CONFLICT (level_id, chapter_order) DO UPDATE SET
               title = EXCLUDED.title,
               topic = EXCLUDED.topic,
               summary = EXCLUDED.summary,
               notes_markdown = EXCLUDED.notes_markdown,
               youtube_references = EXCLUDED.youtube_references,
               question_count = EXCLUDED.question_count,
               pass_percentage = EXCLUDED.pass_percentage,
               time_limit_seconds = EXCLUDED.time_limit_seconds,
               max_attempts = EXCLUDED.max_attempts,
               skill_id = COALESCE(chapters.skill_id, EXCLUDED.skill_id)
             RETURNING id, topic, pass_percentage, time_limit_seconds, skill_id`,
            [
              domId,
              levelId,
              ch.chapterOrder,
              ch.title,
              ch.topic,
              ch.summary,
              effectiveNotes,
              JSON.stringify(ch.youtubeReferences || []),
              ch.questionCount,
              ch.passPercentage,
              ch.timeLimitSeconds,
              ch.maxAttempts,
              chSkillId
            ]
          );
          const chapterRow = chRes.rows[0];
          if (collectChapters) collectChapters.push(chapterRow);

          // Upsert hand-written full lesson into study_notes (approved), preserving any reviewer-edited AI notes
          const topicKey = `chapter:${chapterRow.id}`;
          await tx.query(
            `INSERT INTO study_notes (
               section_type, domain_id, chapter_id, topic_key, topic_title,
               status, content_markdown, verification_report, model_name,
               source_type, lesson_format, is_original, review_notes, reviewed_at, updated_at
             )
             VALUES (
               $1, $2, $3, $4, $5,
               'approved', $6, $7::jsonb, 'handwritten',
               'handwritten', 'full_lesson', TRUE, 'Hand-written and code-verified full lesson.', NOW(), NOW()
             )
             ON CONFLICT (topic_key) DO UPDATE SET
               topic_title = EXCLUDED.topic_title,
               content_markdown = EXCLUDED.content_markdown,
               verification_report = EXCLUDED.verification_report,
               source_type = 'handwritten',
               lesson_format = 'full_lesson',
               updated_at = NOW()
             WHERE study_notes.source_type = 'handwritten'`,
            [
              sectionType,
              domId,
              chapterRow.id,
              topicKey,
              ch.title,
              effectiveNotes,
              JSON.stringify({
                passed: true,
                lessonFormat: 'full_lesson',
                sourceType: 'handwritten',
                missingSections: []
              })
            ]
          );

          for (const q of ch.questions || []) {
            const existsQ = await tx.query(
              `SELECT id, skill_id FROM questions WHERE test_type = 'chapter' AND chapter_id = $1 AND prompt = $2 LIMIT 1`,
              [chapterRow.id, q.prompt]
            );
            if (existsQ.rows.length === 0) {
              await tx.query(
                `INSERT INTO questions (test_type, chapter_id, topic, prompt, options, correct_option_index, explanation, skill_id)
                 VALUES ('chapter', $1, $2, $3, $4::jsonb, $5, $6, $7)`,
                [chapterRow.id, ch.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation, chSkillId]
              );
            } else if (!existsQ.rows[0].skill_id && chSkillId) {
              await tx.query(`UPDATE questions SET skill_id = $1 WHERE id = $2`, [chSkillId, existsQ.rows[0].id]);
            }
          }
        }
      }
    }

    await seedCourseCurriculum('python', PYTHON_CURRICULUM, { collectChapters: pythonChaptersInOrder });
    for (const [slug, curriculum] of Object.entries(EXTRA_COURSES_BY_SLUG)) {
      await seedCourseCurriculum(slug, curriculum);
    }

    // Seed all 13 hand-written Engineering Maths Aptitude full lessons (approved)
    for (const aptLesson of APTITUDE_FULL_LESSONS) {
      await tx.query(
        `INSERT INTO study_notes (
           section_type, domain_id, chapter_id, topic_key, topic_title,
           status, content_markdown, verification_report, model_name,
           source_type, lesson_format, is_original, review_notes, reviewed_at, updated_at
         )
         VALUES (
           'aptitude', NULL, NULL, $1, $2,
           'approved', $3, $4::jsonb, 'handwritten',
           'handwritten', 'full_lesson', TRUE, 'Hand-written and Python-verified aptitude lesson.', NOW(), NOW()
         )
         ON CONFLICT (topic_key) DO UPDATE SET
           topic_title = EXCLUDED.topic_title,
           content_markdown = EXCLUDED.content_markdown,
           verification_report = EXCLUDED.verification_report,
           source_type = 'handwritten',
           lesson_format = 'full_lesson',
           updated_at = NOW()
         WHERE study_notes.source_type = 'handwritten'`,
        [
          aptLesson.topicKey,
          aptLesson.topicTitle,
          aptLesson.contentMarkdown,
          JSON.stringify({
            passed: true,
            lessonFormat: 'full_lesson',
            sourceType: 'handwritten',
            missingSections: []
          })
        ]
      );
    }

    // 4. Seed Maths Aptitude questions + link skill_id
    for (const q of MATHS_APTITUDE_QUESTIONS) {
      const qSkillId = skillIdByAlias.get(normalizeAlias(q.topic)) || null;
      const existsApt = await tx.query(
        `SELECT id, skill_id FROM questions WHERE test_type = 'aptitude' AND chapter_id IS NULL AND prompt = $1 LIMIT 1`,
        [q.prompt]
      );
      if (existsApt.rows.length === 0) {
        await tx.query(
          `INSERT INTO questions (test_type, chapter_id, topic, prompt, options, correct_option_index, explanation, skill_id)
           VALUES ('aptitude', NULL, $1, $2, $3::jsonb, $4, $5, $6)`,
          [q.topic, q.prompt, JSON.stringify(q.options), q.correctOptionIndex, q.explanation, qSkillId]
        );
      } else if (!existsApt.rows[0].skill_id && qSkillId) {
        await tx.query(`UPDATE questions SET skill_id = $1 WHERE id = $2`, [qSkillId, existsApt.rows[0].id]);
      }
    }

    // 5. Seed Target Roles & Role Skill Requirements (all marked is_sample = TRUE)
    const roleIdBySlug = new Map();
    for (const roleDef of TARGET_ROLES_SEED) {
      const roleRes = await tx.query(
        `INSERT INTO target_roles (slug, name, description, is_sample)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           is_sample = EXCLUDED.is_sample
         RETURNING id`,
        [roleDef.slug, roleDef.name, roleDef.description, roleDef.isSample]
      );
      const roleId = roleRes.rows[0].id;
      roleIdBySlug.set(roleDef.slug, roleId);

      for (const reqItem of roleDef.requirements) {
        const sId = skillIdBySlug.get(reqItem.skillSlug);
        if (!sId) continue;
        await tx.query(
          `INSERT INTO role_skill_requirements (target_role_id, skill_id, required_score, is_sample)
           VALUES ($1, $2, $3, TRUE)
           ON CONFLICT (target_role_id, skill_id) DO UPDATE SET
             required_score = EXCLUDED.required_score,
             is_sample = TRUE`,
          [roleId, sId, reqItem.requiredScore]
        );
      }
    }

    // 6. Seed 1 Sample Mentor & Sample Students + Sample Test Attempts (is_sample = TRUE)
    let mentorId = null;
    const existingMentor = await tx.query('SELECT id FROM users WHERE email = $1', [
      SAMPLE_MENTOR_SEED.email
    ]);
    if (existingMentor.rows.length > 0) {
      mentorId = existingMentor.rows[0].id;
    } else {
      const mentorHash = await bcrypt.hash(SAMPLE_MENTOR_SEED.password, 10);
      const insMentor = await tx.query(
        `INSERT INTO users (name, email, auid, password_hash, role, email_verified, is_sample)
         VALUES ($1, $2, $3, $4, 'mentor', TRUE, TRUE)
         RETURNING id`,
        [SAMPLE_MENTOR_SEED.name, SAMPLE_MENTOR_SEED.email, SAMPLE_MENTOR_SEED.auid, mentorHash]
      );
      mentorId = insMentor.rows[0].id;
    }

    for (const stu of SAMPLE_STUDENTS_SEED) {
      const roleId = roleIdBySlug.get(stu.targetRoleSlug) || null;
      const existingStu = await tx.query('SELECT id FROM users WHERE email = $1', [stu.email]);

      let studentId;
      let isNewStudent = false;
      if (existingStu.rows.length > 0) {
        studentId = existingStu.rows[0].id;
      } else {
        isNewStudent = true;
        const stuHash = await bcrypt.hash(stu.password, 10);
        const insStu = await tx.query(
          `INSERT INTO users (
             name, email, auid, password_hash, role, email_verified,
             domain_id, target_role_id, last_activity_at, is_sample
           )
           VALUES ($1, $2, $3, $4, 'student', TRUE, $5, $6, NOW() - ($7 || ' days')::interval, TRUE)
           RETURNING id`,
          [stu.name, stu.email, stu.auid, stuHash, pythonId, roleId, String(stu.inactiveDaysAgo)]
        );
        studentId = insStu.rows[0].id;
      }

      if (stu.assignedToSampleMentor && mentorId) {
        await tx.query(
          `INSERT INTO mentor_students (mentor_id, student_id, is_sample)
           VALUES ($1, $2, TRUE)
           ON CONFLICT (mentor_id, student_id) DO NOTHING`,
          [mentorId, studentId]
        );
      }

      // Only populate sample progress & attempts when creating the sample student for the first time
      if (isNewStudent && pythonId && pythonChaptersInOrder.length > 0) {
        for (let i = 0; i < pythonChaptersInOrder.length; i += 1) {
          const ch = pythonChaptersInOrder[i];
          const shouldUnlockFirst = i === 0;
          await tx.query(
            `INSERT INTO user_chapter_progress (user_id, chapter_id, is_unlocked, unlocked_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, chapter_id) DO NOTHING`,
            [studentId, ch.id, shouldUnlockFirst, shouldUnlockFirst ? new Date() : null]
          );
        }

        for (const att of stu.attempts) {
          const ch = pythonChaptersInOrder[att.chapterOrderInTrack - 1];
          if (!ch) continue;
          const totalQuestions = 10;
          const correctAnswers = Math.round((att.scorePercentage / 100) * totalQuestions);
          const passed = att.scorePercentage >= ch.pass_percentage;

          await tx.query(
            `INSERT INTO test_attempts (
               user_id, test_type, domain_id, chapter_id, topic,
               question_ids, answers, total_questions, correct_answers, score_percentage,
               passed, pass_mark, status, time_limit_seconds,
               started_at, expires_at, submitted_at, attempt_date, is_sample
             )
             VALUES (
               $1, 'chapter', $2, $3, $4,
               '[]'::jsonb, '{}'::jsonb, $5, $6, $7,
               $8, $9, 'submitted', $10,
               NOW() - ($11 || ' days')::interval,
               NOW() - ($11 || ' days')::interval + INTERVAL '10 minutes',
               NOW() - ($11 || ' days')::interval,
               NOW() - ($11 || ' days')::interval,
               TRUE
             )`,
            [
              studentId,
              pythonId,
              ch.id,
              ch.topic,
              totalQuestions,
              correctAnswers,
              att.scorePercentage,
              passed,
              ch.pass_percentage,
              ch.time_limit_seconds,
              String(att.daysAgo)
            ]
          );

          await tx.query(
            `UPDATE user_chapter_progress
             SET is_unlocked = TRUE,
                 attempts_used = attempts_used + 1,
                 best_score = GREATEST(best_score, $1),
                 is_passed = is_passed OR $2,
                 unlocked_at = COALESCE(unlocked_at, NOW() - ($3 || ' days')::interval),
                 passed_at = CASE WHEN $2 AND passed_at IS NULL THEN NOW() - ($3 || ' days')::interval ELSE passed_at END
             WHERE user_id = $4 AND chapter_id = $5`,
            [att.scorePercentage, passed, String(att.daysAgo), studentId, ch.id]
          );

          if (passed && att.chapterOrderInTrack < pythonChaptersInOrder.length) {
            const nextCh = pythonChaptersInOrder[att.chapterOrderInTrack];
            await tx.query(
              `UPDATE user_chapter_progress
               SET is_unlocked = TRUE,
                   unlocked_at = COALESCE(unlocked_at, NOW() - ($1 || ' days')::interval)
               WHERE user_id = $2 AND chapter_id = $3`,
              [String(att.daysAgo), studentId, nextCh.id]
            );
          }

          if (ch.skill_id) {
            const status = att.scorePercentage >= 70 ? 'proficient' : 'in_progress';
            await tx.query(
              `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, last_assessed_at, updated_at)
               VALUES ($1, $2, $3, $4, 1, NOW() - ($5 || ' days')::interval, NOW())
               ON CONFLICT (user_id, skill_id) DO UPDATE SET
                 score = EXCLUDED.score,
                 status = EXCLUDED.status,
                 attempts_count = user_skills.attempts_count + 1,
                 last_assessed_at = EXCLUDED.last_assessed_at,
                 updated_at = NOW()`,
              [studentId, ch.skill_id, status, att.scorePercentage, String(att.daysAgo)]
            );
          }
        }
      }
    }
    // 7. Seed Phase 3 sample companies, roles, and required skill scores (is_sample = TRUE)
    for (const comp of COMPANIES_SEED) {
      const compRes = await tx.query(
        `INSERT INTO companies (slug, name, industry, description, is_sample)
         VALUES ($1, $2, $3, $4, TRUE)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           industry = EXCLUDED.industry,
           description = EXCLUDED.description,
           is_sample = TRUE
         RETURNING id`,
        [comp.slug, comp.name, comp.industry, comp.description]
      );
      const companyId = compRes.rows[0].id;

      for (const role of comp.roles) {
        const targetRoleId = role.targetRoleSlug ? roleIdBySlug.get(role.targetRoleSlug) || null : null;
        const roleRes = await tx.query(
          `INSERT INTO company_roles (company_id, target_role_id, slug, title, description, min_avg_score, is_sample)
           VALUES ($1, $2, $3, $4, $5, $6, TRUE)
           ON CONFLICT (company_id, slug) DO UPDATE SET
             target_role_id = EXCLUDED.target_role_id,
             title = EXCLUDED.title,
             description = EXCLUDED.description,
             min_avg_score = EXCLUDED.min_avg_score,
             is_sample = TRUE
           RETURNING id`,
          [companyId, targetRoleId, role.slug, role.title, comp.description, role.minAvgScore ?? 60]
        );
        const companyRoleId = roleRes.rows[0].id;

        for (const sk of role.skills) {
          const skillId = skillIdBySlug.get(sk.skillSlug);
          if (!skillId) continue;
          await tx.query(
            `INSERT INTO company_role_skills (company_role_id, skill_id, required_score, is_sample)
             VALUES ($1, $2, $3, TRUE)
             ON CONFLICT (company_role_id, skill_id) DO UPDATE SET
               required_score = EXCLUDED.required_score,
               is_sample = TRUE`,
            [companyRoleId, skillId, sk.requiredScore]
          );
        }
      }
    }

    // 8. Phase 4 Ecosystem Seed: TPO user, student year/consent updates, curated recruiters & sample job listings
    const existingTpo = await tx.query('SELECT id FROM users WHERE email = $1', [SAMPLE_TPO_SEED.email]);
    if (existingTpo.rows.length === 0) {
      const tpoHash = await bcrypt.hash(SAMPLE_TPO_SEED.password, 10);
      await tx.query(
        `INSERT INTO users (name, email, auid, password_hash, role, email_verified, is_sample)
         VALUES ($1, $2, $3, $4, 'tpo', TRUE, TRUE)`,
        [SAMPLE_TPO_SEED.name, SAMPLE_TPO_SEED.email, SAMPLE_TPO_SEED.auid, tpoHash]
      );
    }

    for (const upd of SAMPLE_STUDENT_PHASE4_UPDATES) {
      await tx.query(
        `UPDATE users
         SET study_year = COALESCE(study_year, $1),
             tpo_consent = CASE WHEN tpo_consent_updated_at IS NULL THEN $2 ELSE tpo_consent END,
             tpo_consent_updated_at = COALESCE(tpo_consent_updated_at, NOW())
         WHERE email = $3 AND is_sample = TRUE`,
        [upd.studyYear, upd.tpoConsent, upd.email]
      );
    }

    for (const stu of EXTRA_SAMPLE_STUDENTS_PHASE4) {
      const roleId = roleIdBySlug.get(stu.targetRoleSlug) || null;
      const existingStu = await tx.query('SELECT id FROM users WHERE email = $1', [stu.email]);
      let studentId;
      let isNewStudent = false;

      if (existingStu.rows.length > 0) {
        studentId = existingStu.rows[0].id;
      } else {
        isNewStudent = true;
        const stuHash = await bcrypt.hash(stu.password, 10);
        const insStu = await tx.query(
          `INSERT INTO users (
             name, email, auid, password_hash, role, email_verified,
             domain_id, target_role_id, study_year, tpo_consent, tpo_consent_updated_at,
             last_activity_at, is_sample
           )
           VALUES ($1, $2, $3, $4, 'student', TRUE, $5, $6, $7, $8, NOW(), NOW() - ($9 || ' days')::interval, TRUE)
           RETURNING id`,
          [
            stu.name,
            stu.email,
            stu.auid,
            stuHash,
            pythonId,
            roleId,
            stu.studyYear,
            stu.tpoConsent,
            String(stu.inactiveDaysAgo)
          ]
        );
        studentId = insStu.rows[0].id;
      }

      if (isNewStudent && pythonId && pythonChaptersInOrder.length > 0) {
        for (let i = 0; i < pythonChaptersInOrder.length; i += 1) {
          const ch = pythonChaptersInOrder[i];
          await tx.query(
            `INSERT INTO user_chapter_progress (user_id, chapter_id, is_unlocked, unlocked_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, chapter_id) DO NOTHING`,
            [studentId, ch.id, i === 0, i === 0 ? new Date() : null]
          );
        }

        for (const att of stu.attempts) {
          const ch = pythonChaptersInOrder[att.chapterOrderInTrack - 1];
          if (!ch) continue;
          const totalQuestions = 10;
          const correctAnswers = Math.round((att.scorePercentage / 100) * totalQuestions);
          const passed = att.scorePercentage >= ch.pass_percentage;

          await tx.query(
            `INSERT INTO test_attempts (
               user_id, test_type, domain_id, chapter_id, topic,
               question_ids, answers, total_questions, correct_answers, score_percentage,
               passed, pass_mark, status, time_limit_seconds,
               started_at, expires_at, submitted_at, attempt_date, is_sample
             )
             VALUES (
               $1, 'chapter', $2, $3, $4,
               '[]'::jsonb, '{}'::jsonb, $5, $6, $7,
               $8, $9, 'submitted', $10,
               NOW() - ($11 || ' days')::interval,
               NOW() - ($11 || ' days')::interval + INTERVAL '10 minutes',
               NOW() - ($11 || ' days')::interval,
               NOW() - ($11 || ' days')::interval,
               TRUE
             )`,
            [
              studentId,
              pythonId,
              ch.id,
              ch.topic,
              totalQuestions,
              correctAnswers,
              att.scorePercentage,
              passed,
              ch.pass_percentage,
              ch.time_limit_seconds,
              String(att.daysAgo)
            ]
          );

          await tx.query(
            `UPDATE user_chapter_progress
             SET is_unlocked = TRUE,
                 attempts_used = attempts_used + 1,
                 best_score = GREATEST(best_score, $1),
                 is_passed = is_passed OR $2,
                 unlocked_at = COALESCE(unlocked_at, NOW() - ($3 || ' days')::interval),
                 passed_at = CASE WHEN $2 AND passed_at IS NULL THEN NOW() - ($3 || ' days')::interval ELSE passed_at END
             WHERE user_id = $4 AND chapter_id = $5`,
            [att.scorePercentage, passed, String(att.daysAgo), studentId, ch.id]
          );

          if (passed && att.chapterOrderInTrack < pythonChaptersInOrder.length) {
            const nextCh = pythonChaptersInOrder[att.chapterOrderInTrack];
            await tx.query(
              `UPDATE user_chapter_progress
               SET is_unlocked = TRUE,
                   unlocked_at = COALESCE(unlocked_at, NOW() - ($1 || ' days')::interval)
               WHERE user_id = $2 AND chapter_id = $3`,
              [String(att.daysAgo), studentId, nextCh.id]
            );
          }

          if (ch.skill_id) {
            const status = att.scorePercentage >= 70 ? 'proficient' : 'in_progress';
            await tx.query(
              `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, last_assessed_at, updated_at)
               VALUES ($1, $2, $3, $4, 1, NOW() - ($5 || ' days')::interval, NOW())
               ON CONFLICT (user_id, skill_id) DO UPDATE SET
                 score = EXCLUDED.score,
                 status = EXCLUDED.status,
                 attempts_count = user_skills.attempts_count + 1,
                 last_assessed_at = EXCLUDED.last_assessed_at,
                 updated_at = NOW()`,
              [studentId, ch.skill_id, status, att.scorePercentage, String(att.daysAgo)]
            );
          }
        }

        for (const extra of stu.extraSkills || []) {
          const sId = skillIdBySlug.get(extra.skillSlug);
          if (!sId) continue;
          const status = extra.score >= 70 ? 'proficient' : 'in_progress';
          await tx.query(
            `INSERT INTO user_skills (user_id, skill_id, status, score, attempts_count, last_assessed_at, updated_at)
             VALUES ($1, $2, $3, $4, 1, NOW() - INTERVAL '2 days', NOW())
             ON CONFLICT (user_id, skill_id) DO UPDATE SET
               score = GREATEST(user_skills.score, EXCLUDED.score),
               status = EXCLUDED.status,
               updated_at = NOW()`,
            [studentId, sId, status, extra.score]
          );
        }
      }
    }

    for (const rec of CURATED_RECRUITERS_SEED) {
      await tx.query(
        `INSERT INTO curated_recruiters (
           slug, name, industry, careers_url, primary_domain_slug,
           eligible_years, default_skills, is_active, is_sample
         )
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, TRUE, TRUE)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           industry = EXCLUDED.industry,
           careers_url = EXCLUDED.careers_url,
           primary_domain_slug = EXCLUDED.primary_domain_slug,
           eligible_years = EXCLUDED.eligible_years,
           default_skills = EXCLUDED.default_skills`,
        [
          rec.slug,
          rec.name,
          rec.industry,
          rec.careersUrl,
          rec.primaryDomainSlug,
          JSON.stringify(rec.eligibleYears),
          JSON.stringify(rec.defaultSkills)
        ]
      );
    }

    for (const job of SAMPLE_JOB_LISTINGS_SEED) {
      const dedupeKey = buildSeedDedupeKey(job.companyName, job.title, job.listingType);
      const domId = job.domainSlug ? domainIdBySlug.get(job.domainSlug) || null : null;

      const jobRes = await tx.query(
        `INSERT INTO job_listings (
           source, external_id, dedupe_key, company_name, title, listing_type,
           location, description, apply_url, domain_id, domain_slug,
           eligible_years, raw_skills, is_active, is_sample
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, TRUE, $14)
         ON CONFLICT (dedupe_key) DO UPDATE SET
           description = EXCLUDED.description,
           apply_url = EXCLUDED.apply_url,
           domain_id = COALESCE(EXCLUDED.domain_id, job_listings.domain_id),
           domain_slug = COALESCE(EXCLUDED.domain_slug, job_listings.domain_slug),
           eligible_years = EXCLUDED.eligible_years,
           raw_skills = EXCLUDED.raw_skills,
           is_active = TRUE
         RETURNING id`,
        [
          job.source,
          job.externalId,
          dedupeKey,
          job.companyName,
          job.title,
          job.listingType,
          job.location,
          job.description,
          job.applyUrl,
          domId,
          job.domainSlug || null,
          JSON.stringify(job.eligibleYears || [2, 3, 4]),
          JSON.stringify(job.rawSkills || []),
          Boolean(job.isSample)
        ]
      );
      const listingId = jobRes.rows[0].id;

      for (const term of job.rawSkills || []) {
        const sId = skillIdByAlias.get(normalizeAlias(term));
        if (!sId) continue;
        await tx.query(
          `INSERT INTO job_listing_skills (job_listing_id, skill_id, matched_term)
           VALUES ($1, $2, $3)
           ON CONFLICT (job_listing_id, skill_id) DO NOTHING`,
          [listingId, sId, term]
        );
      }
    }

    // 9. Phase 5 Growth Seed: curated courses, 1 demo company user, and sample student opt-in defaults
    for (const course of CURATED_COURSES_SEED) {
      const skillId = skillIdBySlug.get(course.skillSlug);
      if (!skillId) continue;
      await tx.query(
        `INSERT INTO courses (
           slug, skill_id, title, provider, official_url, is_free, has_certificate,
           cost_inr, rating, level, level_order, duration_hours, description, is_sample
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, TRUE)
         ON CONFLICT (slug) DO UPDATE SET
           skill_id = EXCLUDED.skill_id,
           title = EXCLUDED.title,
           provider = EXCLUDED.provider,
           official_url = EXCLUDED.official_url,
           is_free = EXCLUDED.is_free,
           has_certificate = EXCLUDED.has_certificate,
           cost_inr = EXCLUDED.cost_inr,
           rating = EXCLUDED.rating,
           level = EXCLUDED.level,
           level_order = EXCLUDED.level_order,
           duration_hours = EXCLUDED.duration_hours,
           description = EXCLUDED.description`,
        [
          course.slug,
          skillId,
          course.title,
          course.provider,
          course.officialUrl,
          Boolean(course.isFree),
          Boolean(course.hasCertificate),
          Number(course.costInr || 0),
          Number(course.rating || 4.5),
          course.level,
          Number(course.levelOrder || 1),
          Number(course.durationHours || 10),
          course.description || ''
        ]
      );
    }

    const existingCompany = await tx.query('SELECT id FROM users WHERE email = $1', [
      SAMPLE_COMPANY_USER_SEED.email
    ]);
    if (existingCompany.rows.length === 0) {
      const companyHash = await bcrypt.hash(SAMPLE_COMPANY_USER_SEED.password, 10);
      await tx.query(
        `INSERT INTO users (name, company_name, email, auid, password_hash, role, email_verified, is_sample)
         VALUES ($1, $2, $3, $4, $5, 'company', TRUE, TRUE)`,
        [
          SAMPLE_COMPANY_USER_SEED.name,
          SAMPLE_COMPANY_USER_SEED.companyName,
          SAMPLE_COMPANY_USER_SEED.email,
          SAMPLE_COMPANY_USER_SEED.auid,
          companyHash
        ]
      );
    }

    for (const opt of SAMPLE_STUDENT_PHASE5_OPT_IN) {
      await tx.query(
        `UPDATE users
         SET company_opt_in = CASE WHEN company_opt_in_updated_at IS NULL THEN $1 ELSE company_opt_in END,
             company_opt_in_updated_at = COALESCE(company_opt_in_updated_at, NOW())
         WHERE email = $2 AND is_sample = TRUE`,
        [opt.companyOptIn, opt.email]
      );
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
          (SELECT COUNT(*)::int FROM questions WHERE test_type = 'aptitude') AS aptitude_questions,
          (SELECT COUNT(*)::int FROM skills) AS skills,
          (SELECT COUNT(*)::int FROM skill_synonyms) AS skill_synonyms,
          (SELECT COUNT(*)::int FROM target_roles) AS target_roles,
          (SELECT COUNT(*)::int FROM users WHERE is_sample = TRUE) AS sample_users,
          (SELECT COUNT(*)::int FROM test_attempts WHERE is_sample = TRUE) AS sample_attempts,
          (SELECT COUNT(*)::int FROM companies WHERE is_sample = TRUE) AS sample_companies,
          (SELECT COUNT(*)::int FROM company_roles WHERE is_sample = TRUE) AS sample_company_roles,
          (SELECT COUNT(*)::int FROM curated_recruiters) AS curated_recruiters,
          (SELECT COUNT(*)::int FROM job_listings) AS job_listings,
          (SELECT COUNT(*)::int FROM courses) AS courses`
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
