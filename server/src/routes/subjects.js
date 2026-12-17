import express from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import {
  buildRoadmapForUser,
  ensureSubjectProgressInitialized
} from '../services/roadmapService.js';
import { getApprovedStudyNoteForChapter } from '../services/studyNoteService.js';
import {
  getTopicYoutubeVideos,
  SUPPORTED_VIDEO_LANGUAGES
} from '../services/youtubeService.js';

const selectSubjectSchema = z.object({
  subjectId: z.coerce.number().int().positive('Invalid subjectId')
});

const idParamSchema = z.coerce.number().int().positive();

export function createSubjectsRouter() {
  const router = express.Router();

  // List all domains & core subjects
  router.get('/subjects', requireAuth, async (req, res, next) => {
    try {
      const resSubjects = await query(
        `SELECT
           d.id,
           d.slug,
           d.name,
           d.category,
           d.description,
           d.icon,
           d.display_order,
           COUNT(DISTINCT c.id)::int AS chapter_count,
           COUNT(DISTINCT l.id)::int AS level_count
         FROM domains d
         LEFT JOIN levels l ON l.domain_id = d.id
         LEFT JOIN chapters c ON c.domain_id = d.id
         GROUP BY d.id
         ORDER BY d.display_order ASC, d.id ASC`
      );

      return res.json({
        selectedSubjectId: req.user.selectedSubjectId,
        subjects: resSubjects.rows.map((row) => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          category: row.category,
          description: row.description,
          icon: row.icon,
          levelCount: row.level_count,
          chapterCount: row.chapter_count,
          isSeeded: row.chapter_count > 0
        }))
      });
    } catch (err) {
      return next(err);
    }
  });

  // Select a domain or core subject for the student
  router.post('/subjects/select', requireAuth, async (req, res, next) => {
    try {
      const parsed = selectSubjectSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid subject selection.'
        });
      }

      const { subjectId } = parsed.data;
      const subjectCheck = await query('SELECT id, name, slug FROM domains WHERE id = $1', [subjectId]);
      if (subjectCheck.rows.length === 0) {
        return res.status(404).json({
          error: 'SUBJECT_NOT_FOUND',
          message: 'Selected subject was not found.'
        });
      }

      await query(
        'UPDATE users SET domain_id = $1, last_activity_at = NOW(), updated_at = NOW() WHERE id = $2',
        [subjectId, req.user.id]
      );

      await ensureSubjectProgressInitialized(req.user.id, subjectId);
      const roadmap = await buildRoadmapForUser(req.user.id, subjectId);

      return res.json({
        message: `${subjectCheck.rows[0].name} selected as your learning track.`,
        selectedSubjectId: subjectId,
        roadmap
      });
    } catch (err) {
      return next(err);
    }
  });

  // Get roadmap for selected (or requested) subject
  router.get('/roadmap', requireAuth, async (req, res, next) => {
    try {
      const rawSubjectId = req.query.subjectId || req.user.selectedSubjectId;
      if (!rawSubjectId) {
        return res.status(400).json({
          error: 'NO_SUBJECT_SELECTED',
          message: 'Please select a domain or core subject first.'
        });
      }
      const parsedSubject = idParamSchema.safeParse(rawSubjectId);
      if (!parsedSubject.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid subjectId.'
        });
      }
      const subjectId = parsedSubject.data;

      const roadmap = await buildRoadmapForUser(req.user.id, subjectId);
      if (!roadmap) {
        return res.status(404).json({
          error: 'SUBJECT_NOT_FOUND',
          message: 'Subject not found.'
        });
      }

      return res.json({ roadmap });
    } catch (err) {
      return next(err);
    }
  });

  // Get learn content (YouTube references & notes) for an unlocked chapter
  router.get('/chapters/:chapterId', requireAuth, async (req, res, next) => {
    try {
      const parsedChapter = idParamSchema.safeParse(req.params.chapterId);
      if (!parsedChapter.success) {
        return res.status(404).json({
          error: 'CHAPTER_NOT_FOUND',
          message: 'Chapter not found.'
        });
      }
      const chapterId = parsedChapter.data;
      const chRes = await query(
        `SELECT
           c.*,
           l.name AS level_name,
           l.level_order,
           d.name AS subject_name,
           d.slug AS subject_slug
         FROM chapters c
         JOIN levels l ON l.id = c.level_id
         JOIN domains d ON d.id = c.domain_id
         WHERE c.id = $1`,
        [chapterId]
      );

      if (chRes.rows.length === 0) {
        return res.status(404).json({
          error: 'CHAPTER_NOT_FOUND',
          message: 'Chapter not found.'
        });
      }

      const ch = chRes.rows[0];
      await ensureSubjectProgressInitialized(req.user.id, ch.domain_id);

      const progRes = await query(
        `SELECT is_unlocked, is_passed, best_score, attempts_used
         FROM user_chapter_progress
         WHERE user_id = $1 AND chapter_id = $2`,
        [req.user.id, chapterId]
      );

      const progress = progRes.rows[0] || {
        is_unlocked: false,
        is_passed: false,
        best_score: 0,
        attempts_used: 0
      };

      if (!progress.is_unlocked) {
        return res.status(403).json({
          error: 'CHAPTER_LOCKED',
          message: 'Complete and pass the previous chapter test (70%+) to unlock this chapter.'
        });
      }

      const [recentAttemptsRes, approvedStudyNote] = await Promise.all([
        query(
          `SELECT id, topic, score_percentage, passed, status, attempt_date, tab_switch_count
           FROM test_attempts
           WHERE user_id = $1 AND chapter_id = $2
           ORDER BY attempt_date DESC
           LIMIT 10`,
          [req.user.id, chapterId]
        ),
        getApprovedStudyNoteForChapter(chapterId)
      ]);

      return res.json({
        chapter: {
          id: ch.id,
          subjectId: ch.domain_id,
          subjectName: ch.subject_name,
          subjectSlug: ch.subject_slug,
          levelId: ch.level_id,
          levelName: ch.level_name,
          levelOrder: ch.level_order,
          chapterOrder: ch.chapter_order,
          title: ch.title,
          topic: ch.topic,
          summary: ch.summary,
          notesMarkdown: approvedStudyNote ? approvedStudyNote.contentMarkdown : ch.notes_markdown,
          approvedStudyNote,
          youtubeReferences: ch.youtube_references,
          testConfig: {
            questionCount: ch.question_count,
            passPercentage: ch.pass_percentage,
            timeLimitSeconds: ch.time_limit_seconds,
            maxAttempts: ch.max_attempts
          },
          progress: {
            isUnlocked: progress.is_unlocked,
            isPassed: progress.is_passed,
            bestScore: progress.best_score,
            attemptsUsed: progress.attempts_used,
            attemptsRemaining: Math.max(0, ch.max_attempts - progress.attempts_used)
          },
          recentAttempts: recentAttemptsRes.rows.map((a) => ({
            id: a.id,
            topic: a.topic,
            scorePercentage: a.score_percentage,
            passed: a.passed,
            status: a.status,
            attemptDate: a.attempt_date,
            tabSwitchCount: a.tab_switch_count
          }))
        }
      });
    } catch (err) {
      return next(err);
    }
  });

  // Real YouTube Data API v3 videos for a chapter, in the student's chosen language, cached in PostgreSQL
  router.get('/chapters/:chapterId/videos', requireAuth, async (req, res, next) => {
    try {
      const parsedChapter = idParamSchema.safeParse(req.params.chapterId);
      if (!parsedChapter.success) {
        return res.status(404).json({ error: 'CHAPTER_NOT_FOUND', message: 'Chapter not found.' });
      }
      const chapterId = parsedChapter.data;
      const chRes = await query(
        `SELECT c.id, c.domain_id, c.title, c.topic, c.youtube_references, d.name AS subject_name
         FROM chapters c
         JOIN domains d ON d.id = c.domain_id
         WHERE c.id = $1`,
        [chapterId]
      );
      if (chRes.rows.length === 0) {
        return res.status(404).json({ error: 'CHAPTER_NOT_FOUND', message: 'Chapter not found.' });
      }

      const ch = chRes.rows[0];
      await ensureSubjectProgressInitialized(req.user.id, ch.domain_id);

      const progRes = await query(
        `SELECT is_unlocked FROM user_chapter_progress WHERE user_id = $1 AND chapter_id = $2`,
        [req.user.id, chapterId]
      );
      if (!progRes.rows[0]?.is_unlocked) {
        return res.status(403).json({
          error: 'CHAPTER_LOCKED',
          message: 'Unlock this chapter first to view topic videos.'
        });
      }

      const lang = req.query.lang ? String(req.query.lang) : 'en';
      const result = await getTopicYoutubeVideos({
        topicKey: `chapter:${ch.id}`,
        searchQuery: `${ch.subject_name} ${ch.topic}`,
        language: lang,
        fallbackVideos: Array.isArray(ch.youtube_references) ? ch.youtube_references : [],
        minCount: 3,
        maxResults: 4
      });

      return res.json({
        chapterId: ch.id,
        topic: ch.topic,
        subjectName: ch.subject_name,
        supportedLanguages: SUPPORTED_VIDEO_LANGUAGES.map(({ code, label }) => ({ code, label })),
        ...result
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
