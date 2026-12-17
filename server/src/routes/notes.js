import express from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  generateAllPendingStudyNotes,
  getApprovedStudyNoteForChapter,
  getStudyNoteTopicInventory,
  listApprovedAptitudeStudyNotes,
  listStudyNotesForReview,
  reviewStudyNote
} from '../services/studyNoteService.js';
import {
  getTopicYoutubeVideos,
  SUPPORTED_VIDEO_LANGUAGES
} from '../services/youtubeService.js';

const idParamSchema = z.coerce.number().int().positive();

const generateSchema = z.object({
  topicKey: z.string().trim().min(2).max(160).optional(),
  limit: z.coerce.number().int().min(1).max(20).optional().default(1),
  force: z.boolean().optional().default(false)
});

const reviewSchema = z.object({
  status: z.enum(['approved', 'rejected', 'draft']),
  reviewNotes: z.string().trim().max(1000).optional().default(''),
  contentMarkdown: z.string().trim().min(50).max(50000).optional()
});

export function createNotesRouter({ aiLimiter }) {
  const router = express.Router();

  // --- Student-facing endpoints: ONLY approved notes are ever returned ---

  router.get('/chapter/:chapterId', requireAuth, async (req, res, next) => {
    try {
      const parsed = idParamSchema.safeParse(req.params.chapterId);
      if (!parsed.success) {
        return res.status(404).json({ error: 'CHAPTER_NOT_FOUND', message: 'Chapter not found.' });
      }
      const note = await getApprovedStudyNoteForChapter(parsed.data);
      return res.json({ note });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/aptitude', requireAuth, async (_req, res, next) => {
    try {
      const notes = await listApprovedAptitudeStudyNotes();
      return res.json({ notes });
    } catch (err) {
      return next(err);
    }
  });

  // Real YouTube Data API v3 videos for any study-note topic (e.g. aptitude topics), cached in PostgreSQL
  router.get('/videos', requireAuth, async (req, res, next) => {
    try {
      const topicKey = String(req.query.topicKey || '').trim().slice(0, 140);
      const title = String(req.query.title || '').trim().slice(0, 160);
      const lang = req.query.lang ? String(req.query.lang) : 'en';

      if (!topicKey || !title) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'topicKey and title query parameters are required.'
        });
      }

      const result = await getTopicYoutubeVideos({
        topicKey,
        searchQuery: `engineering maths aptitude ${title}`,
        language: lang,
        fallbackVideos: [],
        minCount: 3,
        maxResults: 4
      });

      return res.json({
        topicKey,
        title,
        supportedLanguages: SUPPORTED_VIDEO_LANGUAGES.map(({ code, label }) => ({ code, label })),
        ...result
      });
    } catch (err) {
      return next(err);
    }
  });

  // --- Reviewer / Admin / Mentor / TPO endpoints ---

  router.get(
    '/inventory',
    requireAuth,
    requireRole('mentor', 'tpo', 'admin'),
    async (_req, res, next) => {
      try {
        const inventory = await getStudyNoteTopicInventory();
        return res.json(inventory);
      } catch (err) {
        return next(err);
      }
    }
  );

  router.get(
    '/review',
    requireAuth,
    requireRole('mentor', 'tpo', 'admin'),
    async (req, res, next) => {
      try {
        const [notes, inventory] = await Promise.all([
          listStudyNotesForReview({
            status: req.query.status ? String(req.query.status) : null,
            sectionType: req.query.sectionType ? String(req.query.sectionType) : null
          }),
          getStudyNoteTopicInventory()
        ]);
        return res.json({
          notes,
          summary: inventory.summary,
          sectionsWithoutTopics: inventory.sectionsWithoutTopics,
          pendingTopics: inventory.topics.filter((t) => !t.existingNoteId)
        });
      } catch (err) {
        return next(err);
      }
    }
  );

  router.post(
    '/generate',
    requireAuth,
    requireRole('mentor', 'tpo', 'admin'),
    aiLimiter,
    async (req, res, next) => {
      try {
        const parsed = generateSchema.safeParse(req.body || {});
        if (!parsed.success) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid generation request.'
          });
        }

        const result = await generateAllPendingStudyNotes({
          topicKeyFilter: parsed.data.topicKey || null,
          limit: parsed.data.topicKey ? 1 : parsed.data.limit,
          force: parsed.data.force,
          delayMs: 500
        });

        if (result.generatedCount === 0 && result.failedCount > 0) {
          return res.status(503).json({
            error: 'NOTE_GENERATION_FAILED',
            message: result.failures[0]?.error || 'Could not generate study note.',
            result
          });
        }

        return res.status(201).json({
          message:
            result.generatedCount > 0
              ? `Generated ${result.generatedCount} draft note(s) awaiting review.`
              : 'All targeted topics already have saved notes.',
          ...result
        });
      } catch (err) {
        if (err.status) {
          return res.status(err.status).json({ error: err.code || 'GEMINI_ERROR', message: err.message });
        }
        return next(err);
      }
    }
  );

  router.patch(
    '/:id/review',
    requireAuth,
    requireRole('mentor', 'tpo', 'admin'),
    async (req, res, next) => {
      try {
        const parsedId = idParamSchema.safeParse(req.params.id);
        if (!parsedId.success) {
          return res.status(404).json({ error: 'NOTE_NOT_FOUND', message: 'Study note not found.' });
        }
        const parsedBody = reviewSchema.safeParse(req.body || {});
        if (!parsedBody.success) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: parsedBody.error.issues[0]?.message || 'Invalid review payload.'
          });
        }

        const updated = await reviewStudyNote(parsedId.data, req.user.id, parsedBody.data);
        if (!updated) {
          return res.status(404).json({ error: 'NOTE_NOT_FOUND', message: 'Study note not found.' });
        }

        return res.json({
          message:
            updated.status === 'approved'
              ? 'Study note approved and is now visible to students.'
              : `Study note marked as ${updated.status}.`,
          note: updated
        });
      } catch (err) {
        return next(err);
      }
    }
  );

  return router;
}
