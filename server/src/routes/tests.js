import express from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { query, withTransaction } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { syncUserSkillsFromAttempt } from '../services/skillService.js';
import {
  buildRoadmapForUser,
  ensureSubjectProgressInitialized,
  unlockNextChapterAfterPass
} from '../services/roadmapService.js';
import { generateAndSaveAptitudeQuestions } from '../services/aptitudeAiService.js';

export const SECURITY_POLICY = {
  noScreenshotsNotice:
    'Screenshots, screen capture, copying, pasting, and tab switching are not allowed during tests. Android enforces secure window blocking (FLAG_SECURE); iOS screenshot attempts are detected, flagged, and warned.',
  detectTabSwitchAndBlur: true,
  disableCopyPasteAndRightClick: true,
  singleActiveSession: true,
  screenshotBlockingFlag: true,
  androidSecureWindowFlag: true,
  iosScreenshotDetectionFlag: true
};

const idParamSchema = z.coerce.number().int().positive();

const proctoringEventSchema = z.object({
  eventType: z.enum([
    'tab_switch',
    'window_blur',
    'copy_attempt',
    'paste_attempt',
    'right_click',
    'screenshot_shortcut',
    'ios_screenshot_detected',
    'android_secure_flag_enabled',
    'android_secure_flag_error'
  ]),
  details: z.string().max(240).optional()
});

const submitTestSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(3)).default({}),
  timedOut: z.boolean().optional().default(false)
});

const aiAptitudeStartSchema = z.object({
  count: z.coerce.number().int().min(5).max(12).optional().default(6),
  timeLimitSeconds: z.coerce.number().int().min(300).max(1800).optional().default(600),
  topics: z.array(z.string().trim().min(2).max(80)).max(8).optional(),
  subjectId: z.coerce.number().int().positive().optional()
});

async function expireStaleAttempts(userId, db = { query }) {
  await db.query(
    `UPDATE test_attempts
     SET status = 'expired', submitted_at = COALESCE(submitted_at, expires_at)
     WHERE user_id = $1 AND status = 'in_progress' AND expires_at <= NOW()`,
    [userId]
  );
}

async function getActiveAttempt(userId, db = { query }) {
  const res = await db.query(
    `SELECT id, test_type, chapter_id, topic, expires_at
     FROM test_attempts
     WHERE user_id = $1 AND status = 'in_progress' AND expires_at > NOW()
     ORDER BY started_at DESC
     LIMIT 1`,
    [userId]
  );
  return res.rows[0] || null;
}

async function buildAttemptResultPayload(attemptRow, db = { query }) {
  const questionIds = Array.isArray(attemptRow.question_ids) ? attemptRow.question_ids : [];
  const answersMap = attemptRow.answers && typeof attemptRow.answers === 'object' ? attemptRow.answers : {};

  let questionsById = new Map();
  if (questionIds.length > 0) {
    const qRes = await db.query(
      `SELECT id, topic, prompt, options, correct_option_index, explanation
       FROM questions
       WHERE id = ANY($1::int[])`,
      [questionIds]
    );
    questionsById = new Map(qRes.rows.map((q) => [q.id, q]));
  }

  const breakdown = questionIds
    .map((qId) => {
      const q = questionsById.get(qId);
      if (!q) return null;
      const selectedIndex =
        typeof answersMap[qId] === 'number' ? answersMap[qId] : null;
      const isCorrect = selectedIndex === q.correct_option_index;
      return {
        id: q.id,
        topic: q.topic,
        prompt: q.prompt,
        options: q.options,
        selectedIndex,
        correctIndex: q.correct_option_index,
        isCorrect,
        explanation: q.explanation
      };
    })
    .filter(Boolean);

  return {
    attempt: {
      id: attemptRow.id,
      testType: attemptRow.test_type,
      subjectId: attemptRow.domain_id,
      chapterId: attemptRow.chapter_id,
      topic: attemptRow.topic,
      totalQuestions: attemptRow.total_questions,
      correctAnswers: attemptRow.correct_answers,
      scorePercentage: attemptRow.score_percentage,
      passMark: attemptRow.pass_mark,
      passed: attemptRow.passed,
      status: attemptRow.status,
      startedAt: attemptRow.started_at,
      submittedAt: attemptRow.submitted_at,
      attemptDate: attemptRow.attempt_date,
      tabSwitchCount: attemptRow.tab_switch_count,
      proctoringEvents: attemptRow.proctoring_events || [],
      screenshotBlockingEnabled: attemptRow.screenshot_blocking_enabled
    },
    breakdown
  };
}

export function createTestsRouter({ aiLimiter } = {}) {
  const router = express.Router();
  const aiRateLimit = aiLimiter || ((_req, _res, next) => next());

  // Attempt history (saves every attempt with topic, score, and date)
  router.get('/history', requireAuth, async (req, res, next) => {
    try {
      await expireStaleAttempts(req.user.id);
      const resHistory = await query(
        `SELECT
           t.id,
           t.test_type,
           t.domain_id AS subject_id,
           t.chapter_id,
           t.topic,
           t.total_questions,
           t.correct_answers,
           t.score_percentage,
           t.pass_mark,
           t.passed,
           t.status,
           t.attempt_date,
           t.submitted_at,
           t.tab_switch_count,
           t.screenshot_blocking_enabled,
           c.title AS chapter_title,
           d.name AS subject_name
         FROM test_attempts t
         LEFT JOIN chapters c ON c.id = t.chapter_id
         LEFT JOIN domains d ON d.id = t.domain_id
         WHERE t.user_id = $1
         ORDER BY t.attempt_date DESC
         LIMIT 100`,
        [req.user.id]
      );

      return res.json({
        attempts: resHistory.rows.map((a) => ({
          id: a.id,
          testType: a.test_type,
          subjectId: a.subject_id,
          subjectName: a.subject_name,
          chapterId: a.chapter_id,
          chapterTitle: a.chapter_title,
          topic: a.topic,
          totalQuestions: a.total_questions,
          correctAnswers: a.correct_answers,
          scorePercentage: a.score_percentage,
          passMark: a.pass_mark,
          passed: a.passed,
          status: a.status,
          attemptDate: a.attempt_date,
          submittedAt: a.submitted_at,
          tabSwitchCount: a.tab_switch_count,
          screenshotBlockingEnabled: a.screenshot_blocking_enabled
        }))
      });
    } catch (err) {
      return next(err);
    }
  });

  // Start a chapter test gate
  router.post('/chapters/:chapterId/start', requireAuth, async (req, res, next) => {
    try {
      const parsedChapter = idParamSchema.safeParse(req.params.chapterId);
      if (!parsedChapter.success) {
        return res.status(404).json({ error: 'CHAPTER_NOT_FOUND', message: 'Chapter not found.' });
      }
      const chapterId = parsedChapter.data;
      const result = await withTransaction(async (tx) => {
        await expireStaleAttempts(req.user.id, tx);

        const active = await getActiveAttempt(req.user.id, tx);
        if (active) {
          return {
            errorStatus: 409,
            body: {
              error: 'ACTIVE_TEST_SESSION_EXISTS',
              message: 'Only one active test session is allowed at a time. Resume or submit your active test first.',
              activeAttemptId: active.id,
              testType: active.test_type,
              chapterId: active.chapter_id
            }
          };
        }

        const chRes = await tx.query(
          `SELECT c.*, l.name AS level_name
           FROM chapters c
           JOIN levels l ON l.id = c.level_id
           WHERE c.id = $1`,
          [chapterId]
        );
        if (chRes.rows.length === 0) {
          return {
            errorStatus: 404,
            body: { error: 'CHAPTER_NOT_FOUND', message: 'Chapter not found.' }
          };
        }
        const chapter = chRes.rows[0];

        await ensureSubjectProgressInitialized(req.user.id, chapter.domain_id, tx);

        const progRes = await tx.query(
          `SELECT is_unlocked, is_passed, attempts_used
           FROM user_chapter_progress
           WHERE user_id = $1 AND chapter_id = $2
           FOR UPDATE`,
          [req.user.id, chapterId]
        );
        const progress = progRes.rows[0];
        if (!progress || !progress.is_unlocked) {
          return {
            errorStatus: 403,
            body: {
              error: 'CHAPTER_LOCKED',
              message: 'This chapter is locked. Pass the previous chapter test first.'
            }
          };
        }

        if (progress.attempts_used >= chapter.max_attempts) {
          return {
            errorStatus: 403,
            body: {
              error: 'ATTEMPT_LIMIT_REACHED',
              message: `Maximum attempts (${chapter.max_attempts}) reached for this chapter.`,
              attemptsUsed: progress.attempts_used,
              maxAttempts: chapter.max_attempts
            }
          };
        }

        const qRes = await tx.query(
          `SELECT id, topic, prompt, options
           FROM questions
           WHERE test_type = 'chapter' AND chapter_id = $1
           ORDER BY RANDOM()
           LIMIT $2`,
          [chapterId, chapter.question_count]
        );

        const minRequired = Math.min(5, chapter.question_count || 5);
        if (qRes.rows.length < minRequired) {
          return {
            errorStatus: 500,
            body: {
              error: 'INSUFFICIENT_QUESTIONS',
              message: 'Question bank does not yet have enough questions for this chapter.'
            }
          };
        }

        const questionIds = qRes.rows.map((q) => q.id);
        const expiresAt = new Date(Date.now() + chapter.time_limit_seconds * 1000);

        const attemptRes = await tx.query(
          `INSERT INTO test_attempts (
             user_id, test_type, domain_id, chapter_id, topic,
             question_ids, total_questions, pass_mark, status,
             time_limit_seconds, expires_at, screenshot_blocking_enabled
           )
           VALUES ($1, 'chapter', $2, $3, $4, $5::jsonb, $6, $7, 'in_progress', $8, $9, TRUE)
           RETURNING *`,
          [
            req.user.id,
            chapter.domain_id,
            chapter.id,
            chapter.topic,
            JSON.stringify(questionIds),
            qRes.rows.length,
            chapter.pass_percentage,
            chapter.time_limit_seconds,
            expiresAt
          ]
        );

        await tx.query(
          `UPDATE user_chapter_progress
           SET attempts_used = attempts_used + 1
           WHERE user_id = $1 AND chapter_id = $2`,
          [req.user.id, chapterId]
        );

        await tx.query('UPDATE users SET last_activity_at = NOW(), updated_at = NOW() WHERE id = $1', [
          req.user.id
        ]);

        const attempt = attemptRes.rows[0];
        await tx.query('UPDATE users SET last_activity_at = NOW(), updated_at = NOW() WHERE id = $1', [
          req.user.id
        ]);
        return {
          errorStatus: null,
          body: {
            attempt: {
              id: attempt.id,
              testType: attempt.test_type,
              chapterId: attempt.chapter_id,
              chapterTitle: chapter.title,
              levelName: chapter.level_name,
              topic: attempt.topic,
              totalQuestions: attempt.total_questions,
              passMark: attempt.pass_mark,
              timeLimitSeconds: attempt.time_limit_seconds,
              startedAt: attempt.started_at,
              expiresAt: attempt.expires_at,
              attemptNumber: progress.attempts_used + 1,
              maxAttempts: chapter.max_attempts,
              screenshotBlockingEnabled: attempt.screenshot_blocking_enabled
            },
            questions: qRes.rows,
            securityPolicy: SECURITY_POLICY
          }
        };
      });

      if (result.errorStatus) {
        return res.status(result.errorStatus).json(result.body);
      }
      return res.status(201).json(result.body);
    } catch (err) {
      return next(err);
    }
  });

  // Start Maths Aptitude test (after all levels are completed)
  router.post('/aptitude/start', requireAuth, async (req, res, next) => {
    try {
      const rawSubjectId = req.body?.subjectId || req.user.selectedSubjectId;
      if (!rawSubjectId) {
        return res.status(400).json({
          error: 'NO_SUBJECT_SELECTED',
          message: 'Please select a subject and complete all levels before taking the Maths Aptitude test.'
        });
      }
      const parsedSubject = idParamSchema.safeParse(rawSubjectId);
      if (!parsedSubject.success) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid subjectId.' });
      }
      const subjectId = parsedSubject.data;

      const roadmap = await buildRoadmapForUser(req.user.id, subjectId);
      if (!roadmap) {
        return res.status(404).json({ error: 'SUBJECT_NOT_FOUND', message: 'Subject not found.' });
      }

      if (!roadmap.aptitudeGate.isUnlocked) {
        return res.status(403).json({
          error: 'APTITUDE_LOCKED',
          message: 'Complete and pass all chapters across Basic, Intermediate, and Advanced levels to unlock the Maths Aptitude test.'
        });
      }

      const result = await withTransaction(async (tx) => {
        await expireStaleAttempts(req.user.id, tx);

        const active = await getActiveAttempt(req.user.id, tx);
        if (active) {
          return {
            errorStatus: 409,
            body: {
              error: 'ACTIVE_TEST_SESSION_EXISTS',
              message: 'Only one active test session is allowed at a time.',
              activeAttemptId: active.id,
              testType: active.test_type,
              chapterId: active.chapter_id
            }
          };
        }

        const qRes = await tx.query(
          `SELECT id, topic, prompt, options
           FROM questions
           WHERE test_type = 'aptitude'
           ORDER BY RANDOM()
           LIMIT $1`,
          [config.aptitudeQuestionCount]
        );

        if (qRes.rows.length < 10) {
          return {
            errorStatus: 500,
            body: {
              error: 'INSUFFICIENT_QUESTIONS',
              message: 'Aptitude question bank does not have enough questions.'
            }
          };
        }

        const questionIds = qRes.rows.map((q) => q.id);
        const expiresAt = new Date(Date.now() + config.aptitudeTimeLimitSeconds * 1000);

        const attemptRes = await tx.query(
          `INSERT INTO test_attempts (
             user_id, test_type, domain_id, chapter_id, topic,
             question_ids, total_questions, pass_mark, status,
             time_limit_seconds, expires_at, screenshot_blocking_enabled
           )
           VALUES ($1, 'aptitude', $2, NULL, 'Engineering Maths Aptitude', $3::jsonb, $4, $5, 'in_progress', $6, $7, TRUE)
           RETURNING *`,
          [
            req.user.id,
            subjectId,
            JSON.stringify(questionIds),
            qRes.rows.length,
            config.aptitudePassPercentage,
            config.aptitudeTimeLimitSeconds,
            expiresAt
          ]
        );

        const attempt = attemptRes.rows[0];
        await tx.query('UPDATE users SET last_activity_at = NOW(), updated_at = NOW() WHERE id = $1', [
          req.user.id
        ]);
        return {
          errorStatus: null,
          body: {
            attempt: {
              id: attempt.id,
              testType: attempt.test_type,
              subjectId: attempt.domain_id,
              topic: attempt.topic,
              totalQuestions: attempt.total_questions,
              passMark: attempt.pass_mark,
              timeLimitSeconds: attempt.time_limit_seconds,
              startedAt: attempt.started_at,
              expiresAt: attempt.expires_at,
              screenshotBlockingEnabled: attempt.screenshot_blocking_enabled
            },
            questions: qRes.rows,
            securityPolicy: SECURITY_POLICY
          }
        };
      });

      if (result.errorStatus) {
        return res.status(result.errorStatus).json(result.body);
      }
      return res.status(201).json(result.body);
    } catch (err) {
      return next(err);
    }
  });

  // Timed AI Aptitude Test: generates & validates questions via Gemini API on the server,
  // saves them to PostgreSQL, starts a timed attempt, and gracefully falls back to saved questions on API limits.
  router.post('/aptitude/ai-start', requireAuth, aiRateLimit, async (req, res, next) => {
    try {
      const parsed = aiAptitudeStartSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid AI aptitude test configuration.'
        });
      }

      const { count, timeLimitSeconds, topics, subjectId } = parsed.data;
      const effectiveSubjectId = subjectId || req.user.selectedSubjectId || null;

      await expireStaleAttempts(req.user.id);
      const existingActive = await getActiveAttempt(req.user.id);
      if (existingActive) {
        return res.status(409).json({
          error: 'ACTIVE_TEST_SESSION_EXISTS',
          message: 'Only one active test session is allowed at a time. Resume or submit your active test first.',
          activeAttemptId: existingActive.id,
          testType: existingActive.test_type,
          chapterId: existingActive.chapter_id
        });
      }

      // Generate and validate original MCQs via Gemini API on the server (saves valid ones into `questions`)
      const aiGen = await generateAndSaveAptitudeQuestions({
        topics,
        count
      });

      const result = await withTransaction(async (tx) => {
        await expireStaleAttempts(req.user.id, tx);
        const active = await getActiveAttempt(req.user.id, tx);
        if (active) {
          return {
            errorStatus: 409,
            body: {
              error: 'ACTIVE_TEST_SESSION_EXISTS',
              message: 'Only one active test session is allowed at a time.',
              activeAttemptId: active.id,
              testType: active.test_type,
              chapterId: active.chapter_id
            }
          };
        }

        const chosenQuestions = [...aiGen.savedQuestions].slice(0, count);
        const chosenIds = new Set(chosenQuestions.map((q) => q.id));

        if (chosenQuestions.length < count) {
          const needed = count - chosenQuestions.length;
          const excludeIds = Array.from(chosenIds);
          const fallbackRes =
            excludeIds.length > 0
              ? await tx.query(
                  `SELECT id, topic, prompt, options
                   FROM questions
                   WHERE test_type = 'aptitude' AND NOT (id = ANY($1::int[]))
                   ORDER BY RANDOM()
                   LIMIT $2`,
                  [excludeIds, needed]
                )
              : await tx.query(
                  `SELECT id, topic, prompt, options
                   FROM questions
                   WHERE test_type = 'aptitude'
                   ORDER BY RANDOM()
                   LIMIT $1`,
                  [needed]
                );
          for (const row of fallbackRes.rows) {
            chosenQuestions.push(row);
          }
        }

        if (chosenQuestions.length === 0) {
          return {
            errorStatus: 500,
            body: {
              error: 'INSUFFICIENT_QUESTIONS',
              message: 'No aptitude questions are available right now.'
            }
          };
        }

        const questionIds = chosenQuestions.map((q) => q.id);
        const expiresAt = new Date(Date.now() + timeLimitSeconds * 1000);
        const attemptTopic =
          topics && topics.length === 1
            ? `AI Aptitude: ${topics[0]}`
            : 'AI Engineering Maths Aptitude';

        const attemptRes = await tx.query(
          `INSERT INTO test_attempts (
             user_id, test_type, domain_id, chapter_id, topic,
             question_ids, total_questions, pass_mark, status,
             time_limit_seconds, expires_at, screenshot_blocking_enabled
           )
           VALUES ($1, 'aptitude', $2, NULL, $3, $4::jsonb, $5, $6, 'in_progress', $7, $8, TRUE)
           RETURNING *`,
          [
            req.user.id,
            effectiveSubjectId,
            attemptTopic,
            JSON.stringify(questionIds),
            chosenQuestions.length,
            config.aptitudePassPercentage,
            timeLimitSeconds,
            expiresAt
          ]
        );

        const attempt = attemptRes.rows[0];
        await tx.query('UPDATE users SET last_activity_at = NOW(), updated_at = NOW() WHERE id = $1', [
          req.user.id
        ]);

        return {
          errorStatus: null,
          body: {
            attempt: {
              id: attempt.id,
              testType: attempt.test_type,
              subjectId: attempt.domain_id,
              topic: attempt.topic,
              totalQuestions: attempt.total_questions,
              passMark: attempt.pass_mark,
              timeLimitSeconds: attempt.time_limit_seconds,
              startedAt: attempt.started_at,
              expiresAt: attempt.expires_at,
              screenshotBlockingEnabled: attempt.screenshot_blocking_enabled
            },
            questions: chosenQuestions,
            securityPolicy: SECURITY_POLICY,
            aiGeneration: {
              generatedCount: aiGen.generatedCount,
              rejectedCount: aiGen.rejectedCount,
              rateLimited: aiGen.rateLimited,
              fallbackUsed: aiGen.fallbackUsed || aiGen.generatedCount < chosenQuestions.length,
              notice: aiGen.notice
            }
          }
        };
      });

      if (result.errorStatus) {
        return res.status(result.errorStatus).json(result.body);
      }
      return res.status(201).json(result.body);
    } catch (err) {
      return next(err);
    }
  });

  // Resume an in-progress attempt (enforces single active session cleanly across page reloads)
  router.get('/:attemptId/active', requireAuth, async (req, res, next) => {
    try {
      const parsedAttempt = idParamSchema.safeParse(req.params.attemptId);
      if (!parsedAttempt.success) {
        return res.status(404).json({ error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' });
      }
      const attemptId = parsedAttempt.data;
      await expireStaleAttempts(req.user.id);

      const resAttempt = await query(
        `SELECT t.*, c.title AS chapter_title, l.name AS level_name
         FROM test_attempts t
         LEFT JOIN chapters c ON c.id = t.chapter_id
         LEFT JOIN levels l ON l.id = c.level_id
         WHERE t.id = $1 AND t.user_id = $2`,
        [attemptId, req.user.id]
      );

      if (resAttempt.rows.length === 0) {
        return res.status(404).json({ error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' });
      }

      const attempt = resAttempt.rows[0];
      if (attempt.status !== 'in_progress') {
        return res.status(409).json({
          error: 'ATTEMPT_ALREADY_FINISHED',
          message: 'This test attempt has already ended.',
          status: attempt.status
        });
      }

      const questionIds = Array.isArray(attempt.question_ids) ? attempt.question_ids : [];
      const qRes = await query(
        `SELECT id, topic, prompt, options
         FROM questions
         WHERE id = ANY($1::int[])`,
        [questionIds]
      );
      const qMap = new Map(qRes.rows.map((q) => [q.id, q]));
      const orderedQuestions = questionIds.map((id) => qMap.get(id)).filter(Boolean);

      return res.json({
        attempt: {
          id: attempt.id,
          testType: attempt.test_type,
          chapterId: attempt.chapter_id,
          chapterTitle: attempt.chapter_title,
          levelName: attempt.level_name,
          topic: attempt.topic,
          totalQuestions: attempt.total_questions,
          passMark: attempt.pass_mark,
          timeLimitSeconds: attempt.time_limit_seconds,
          startedAt: attempt.started_at,
          expiresAt: attempt.expires_at,
          tabSwitchCount: attempt.tab_switch_count,
          screenshotBlockingEnabled: attempt.screenshot_blocking_enabled
        },
        questions: orderedQuestions,
        securityPolicy: SECURITY_POLICY
      });
    } catch (err) {
      return next(err);
    }
  });

  // Record anti-cheat / proctoring events (tab switch, window blur, copy/paste, right-click)
  router.post('/:attemptId/proctoring-event', requireAuth, async (req, res, next) => {
    try {
      const parsed = proctoringEventSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid proctoring event.'
        });
      }

      const parsedAttempt = idParamSchema.safeParse(req.params.attemptId);
      if (!parsedAttempt.success) {
        return res.status(404).json({ error: 'ACTIVE_ATTEMPT_NOT_FOUND', message: 'Active test attempt not found.' });
      }
      const attemptId = parsedAttempt.data;
      const { eventType, details } = parsed.data;
      const isFocusViolation = eventType === 'tab_switch' || eventType === 'window_blur';
      const isScreenshotViolation =
        eventType === 'ios_screenshot_detected' || eventType === 'screenshot_shortcut';

      const eventEntry = {
        eventType,
        details: details || null,
        timestamp: new Date().toISOString()
      };

      const updated = await query(
        `UPDATE test_attempts
         SET proctoring_events = COALESCE(proctoring_events, '[]'::jsonb) || $1::jsonb,
             tab_switch_count = tab_switch_count + $2,
             screenshot_flagged = screenshot_flagged OR $3,
             screenshot_flag_count = screenshot_flag_count + $4
         WHERE id = $5 AND user_id = $6 AND status = 'in_progress'
         RETURNING id, tab_switch_count, screenshot_flagged, screenshot_flag_count`,
        [
          JSON.stringify([eventEntry]),
          isFocusViolation ? 1 : 0,
          isScreenshotViolation,
          isScreenshotViolation ? 1 : 0,
          attemptId,
          req.user.id
        ]
      );

      if (updated.rows.length === 0) {
        return res.status(404).json({
          error: 'ACTIVE_ATTEMPT_NOT_FOUND',
          message: 'Active test attempt not found.'
        });
      }

      return res.json({
        recorded: true,
        tabSwitchCount: updated.rows[0].tab_switch_count,
        screenshotFlagged: Boolean(updated.rows[0].screenshot_flagged),
        screenshotFlagCount: updated.rows[0].screenshot_flag_count || 0,
        warning:
          eventType === 'ios_screenshot_detected'
            ? 'WARNING: Screenshot detected on iOS. This attempt has been flagged for academic integrity review.'
            : isScreenshotViolation
              ? 'WARNING: Screenshot shortcut blocked and flagged on this test attempt.'
              : isFocusViolation
                ? 'Tab switch or window blur detected and logged for this test attempt.'
                : eventType === 'android_secure_flag_enabled'
                  ? 'Android secure window protection (FLAG_SECURE) is active.'
                  : 'Restricted action blocked and logged.'
      });
    } catch (err) {
      return next(err);
    }
  });

  // Submit test attempt, grade answers, and unlock next chapter/level if passed
  router.post('/:attemptId/submit', requireAuth, async (req, res, next) => {
    try {
      const parsed = submitTestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid answers submission.'
        });
      }

      const parsedAttempt = idParamSchema.safeParse(req.params.attemptId);
      if (!parsedAttempt.success) {
        return res.status(404).json({ error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' });
      }
      const attemptId = parsedAttempt.data;
      const { answers, timedOut } = parsed.data;

      const outcome = await withTransaction(async (tx) => {
        const resAttempt = await tx.query(
          `SELECT * FROM test_attempts
           WHERE id = $1 AND user_id = $2
           FOR UPDATE`,
          [attemptId, req.user.id]
        );

        if (resAttempt.rows.length === 0) {
          return { errorStatus: 404, body: { error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' } };
        }

        const attempt = resAttempt.rows[0];
        if (attempt.status !== 'in_progress') {
          return {
            errorStatus: 409,
            body: { error: 'ATTEMPT_ALREADY_SUBMITTED', message: 'This test attempt has already been submitted.' }
          };
        }

        const questionIds = Array.isArray(attempt.question_ids) ? attempt.question_ids : [];
        const qRes = await tx.query(
          `SELECT id, correct_option_index
           FROM questions
           WHERE id = ANY($1::int[])`,
          [questionIds]
        );
        const answerKey = new Map(qRes.rows.map((q) => [q.id, q.correct_option_index]));

        let correctCount = 0;
        for (const qId of questionIds) {
          if (typeof answers[qId] === 'number' && answers[qId] === answerKey.get(qId)) {
            correctCount += 1;
          }
        }

        const totalQuestions = questionIds.length;
        const scorePercentage =
          totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
        const passed = scorePercentage >= attempt.pass_mark;
        const isClockExpired = new Date(attempt.expires_at).getTime() + 5000 < Date.now();
        const finalStatus = timedOut && isClockExpired ? 'expired' : 'submitted';

        const updatedAttemptRes = await tx.query(
          `UPDATE test_attempts
           SET answers = $1::jsonb,
               correct_answers = $2,
               score_percentage = $3,
               passed = $4,
               status = $5,
               submitted_at = NOW()
           WHERE id = $6
           RETURNING *`,
          [JSON.stringify(answers), correctCount, scorePercentage, passed, finalStatus, attempt.id]
        );
        const savedAttempt = updatedAttemptRes.rows[0];

        let nextUnlockedChapter = null;
        let allLevelsCompleted = false;

        if (attempt.test_type === 'chapter' && attempt.chapter_id) {
          await tx.query(
            `UPDATE user_chapter_progress
             SET best_score = GREATEST(best_score, $1),
                 is_passed = is_passed OR $2,
                 passed_at = CASE WHEN $2 AND passed_at IS NULL THEN NOW() ELSE passed_at END
             WHERE user_id = $3 AND chapter_id = $4`,
            [scorePercentage, passed, req.user.id, attempt.chapter_id]
          );

          if (passed) {
            const unlockRes = await unlockNextChapterAfterPass(req.user.id, attempt.chapter_id, tx);
            nextUnlockedChapter = unlockRes.nextChapter;
            allLevelsCompleted = unlockRes.allLevelsCompleted;
          }
        }

        await syncUserSkillsFromAttempt(req.user.id, savedAttempt, tx);
        await tx.query('UPDATE users SET last_activity_at = NOW(), updated_at = NOW() WHERE id = $1', [
          req.user.id
        ]);

        const resultPayload = await buildAttemptResultPayload(savedAttempt, tx);
        return {
          errorStatus: null,
          body: {
            ...resultPayload,
            nextUnlockedChapter,
            aptitudeUnlocked: allLevelsCompleted
          }
        };
      });

      if (outcome.errorStatus) {
        return res.status(outcome.errorStatus).json(outcome.body);
      }
      return res.json(outcome.body);
    } catch (err) {
      return next(err);
    }
  });

  // Get saved result for a completed attempt
  router.get('/:attemptId/result', requireAuth, async (req, res, next) => {
    try {
      const parsedAttempt = idParamSchema.safeParse(req.params.attemptId);
      if (!parsedAttempt.success) {
        return res.status(404).json({ error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' });
      }
      const attemptId = parsedAttempt.data;
      const resAttempt = await query(
        `SELECT * FROM test_attempts WHERE id = $1 AND user_id = $2`,
        [attemptId, req.user.id]
      );
      if (resAttempt.rows.length === 0) {
        return res.status(404).json({ error: 'ATTEMPT_NOT_FOUND', message: 'Test attempt not found.' });
      }
      const attempt = resAttempt.rows[0];
      if (attempt.status === 'in_progress') {
        return res.status(400).json({
          error: 'ATTEMPT_IN_PROGRESS',
          message: 'This test is still in progress. Submit it first to view results.'
        });
      }

      const payload = await buildAttemptResultPayload(attempt);
      return res.json(payload);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
