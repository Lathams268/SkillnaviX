import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  askDoubtQuestion,
  clearDoubtChatHistory,
  getDoubtChatHistory
} from '../services/doubtChatService.js';

const askSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, 'Please type your doubt (at least 2 characters).')
    .max(2000, 'Question is too long (max 2000 characters).'),
  chapterId: z.coerce.number().int().positive().nullable().optional()
});

export function createChatRouter({ chatLimiter }) {
  const router = express.Router();

  // Load saved chat history & student's active roadmap scope
  router.get('/messages', requireAuth, async (req, res, next) => {
    try {
      const data = await getDoubtChatHistory(req.user.id);
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  });

  // Ask a doubt (24/7 AI scoped to student's subjects & roadmap, rate-limited, safe fallback)
  router.post('/ask', requireAuth, chatLimiter, async (req, res, next) => {
    try {
      const parsed = askSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid chat message.'
        });
      }

      const result = await askDoubtQuestion(req.user.id, parsed.data);
      if (result.isFallback) {
        return res.status(502).json({
          error: 'AI_CHAT_UNAVAILABLE',
          message: result.fallbackMessage,
          ...result
        });
      }
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'CHAT_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  router.delete('/messages', requireAuth, async (req, res, next) => {
    try {
      await clearDoubtChatHistory(req.user.id);
      return res.json({ ok: true, message: 'Chat history cleared.' });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
