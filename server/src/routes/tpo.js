import express from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getTpoBatchDashboard } from '../services/tpoService.js';

const yearQuerySchema = z.coerce.number().int().min(1).max(5);
const idQuerySchema = z.coerce.number().int().positive();

export function createTpoRouter() {
  const router = express.Router();

  // Batch-level, aggregate/anonymised placement analytics (TPO & Admin only; respects student consent)
  router.get('/dashboard', requireAuth, requireRole('tpo', 'admin'), async (req, res, next) => {
    try {
      let studyYear = null;
      let domainId = null;

      if (req.query.year) {
        const parsedYear = yearQuerySchema.safeParse(req.query.year);
        if (!parsedYear.success) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid year filter (1-5).' });
        }
        studyYear = parsedYear.data;
      }

      if (req.query.domainId) {
        const parsedDom = idQuerySchema.safeParse(req.query.domainId);
        if (!parsedDom.success) {
          return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid domainId filter.' });
        }
        domainId = parsedDom.data;
      }

      const dashboard = await getTpoBatchDashboard({ studyYear, domainId });
      return res.json(dashboard);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
