import express from 'express';
import { z } from 'zod';
import { query } from '../db/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  getAnonymousUsageAnalytics,
  recordAnonymousUsageEvent
} from '../services/analyticsService.js';

const feedbackSchema = z.object({
  category: z.enum(['bug', 'ux', 'content', 'performance', 'feature']),
  rating: z.coerce.number().int().min(1).max(5),
  pagePath: z.string().trim().max(160).optional().default('/'),
  message: z.string().trim().min(5, 'Please share at least 5 characters of feedback.').max(2000)
});

const anonEventSchema = z.object({
  eventType: z.string().trim().min(2).max(64),
  subjectSlug: z.string().trim().max(64).nullable().optional(),
  chapterOrder: z.coerce.number().int().min(1).max(50).nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).optional()
});

export function createLaunchRouter({ feedbackLimiter }) {
  const router = express.Router();

  // --- Pilot In-App Feedback Form ---
  router.post('/feedback', requireAuth, feedbackLimiter, async (req, res, next) => {
    try {
      const parsed = feedbackSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid feedback submission.'
        });
      }

      const ins = await query(
        `INSERT INTO pilot_feedback (user_id, role, category, rating, page_path, message, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'open')
         RETURNING id, role, category, rating, page_path, message, status, created_at`,
        [
          req.user.id,
          req.user.role,
          parsed.data.category,
          parsed.data.rating,
          parsed.data.pagePath,
          parsed.data.message
        ]
      );

      await recordAnonymousUsageEvent({
        eventType: 'feedback_submitted',
        roleBucket: req.user.role,
        metadata: { category: parsed.data.category, rating: parsed.data.rating }
      });

      const r = ins.rows[0];
      return res.status(201).json({
        message: 'Thank you! Your pilot feedback has been recorded.',
        feedback: {
          id: r.id,
          role: r.role,
          category: r.category,
          rating: r.rating,
          pagePath: r.page_path,
          message: r.message,
          status: r.status,
          createdAt: r.created_at
        }
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/feedback/my', requireAuth, async (req, res, next) => {
    try {
      const resRows = await query(
        `SELECT id, category, rating, page_path, message, status, created_at
         FROM pilot_feedback
         WHERE user_id = $1
         ORDER BY created_at DESC, id DESC
         LIMIT 30`,
        [req.user.id]
      );
      return res.json({
        feedback: resRows.rows.map((r) => ({
          id: r.id,
          category: r.category,
          rating: r.rating,
          pagePath: r.page_path,
          message: r.message,
          status: r.status,
          createdAt: r.created_at
        }))
      });
    } catch (err) {
      return next(err);
    }
  });

  // Aggregate & anonymised pilot feedback summary (TPO/Admin)
  router.get('/feedback/summary', requireAuth, requireRole('tpo', 'admin'), async (_req, res, next) => {
    try {
      const [aggRes, catRes, recentRes] = await Promise.all([
        query(
          `SELECT
             COUNT(*)::int AS total,
             COALESCE(ROUND(AVG(rating)::numeric, 2), 0)::float AS avg_rating,
             COUNT(*) FILTER (WHERE status = 'open')::int AS open_count,
             COUNT(*) FILTER (WHERE status = 'resolved')::int AS resolved_count
           FROM pilot_feedback`
        ),
        query(
          `SELECT category, COUNT(*)::int AS count
           FROM pilot_feedback
           GROUP BY category
           ORDER BY count DESC`
        ),
        query(
          `SELECT id, role, category, rating, page_path, message, status, created_at
           FROM pilot_feedback
           ORDER BY created_at DESC, id DESC
           LIMIT 20`
        )
      ]);

      return res.json({
        summary: aggRes.rows[0],
        byCategory: catRes.rows,
        recentAnonymised: recentRes.rows.map((r) => ({
          id: r.id,
          role: r.role,
          category: r.category,
          rating: r.rating,
          pagePath: r.page_path,
          message: r.message,
          status: r.status,
          createdAt: r.created_at
        }))
      });
    } catch (err) {
      return next(err);
    }
  });

  // --- Strictly Anonymous Usage Analytics ---
  router.post('/analytics/event', requireAuth, async (req, res, next) => {
    try {
      const parsed = anonEventSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid analytics event.' });
      }
      // Deliberately drop user_id / PII — store ONLY anonymous event fields
      const saved = await recordAnonymousUsageEvent({
        eventType: parsed.data.eventType,
        roleBucket: req.user.role,
        subjectSlug: parsed.data.subjectSlug || null,
        chapterOrder: parsed.data.chapterOrder || null,
        metadata: parsed.data.metadata || {}
      });
      return res.status(201).json({ recorded: true, event: saved });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/analytics/overview', requireAuth, requireRole('tpo', 'admin'), async (req, res, next) => {
    try {
      const days = req.query.days ? Number(req.query.days) : 30;
      const summary = await getAnonymousUsageAnalytics({ days });
      return res.json(summary);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
