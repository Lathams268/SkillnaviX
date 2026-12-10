import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  getCourseRecommendationsForUser,
  markCourseCompletedForUser
} from '../services/courseService.js';

const idParamSchema = z.coerce.number().int().positive();

export function createCoursesRouter() {
  const router = express.Router();

  // Ranked course recommendations for weak skills
  router.get('/recommendations', requireAuth, async (req, res, next) => {
    try {
      const skillId = req.query.skillId ? Number(req.query.skillId) : null;
      const wantsCertificate =
        req.query.wantsCertificate === 'true' || req.query.certificate === 'true';
      const pricing = ['all', 'free', 'paid'].includes(String(req.query.pricing || '').toLowerCase())
        ? String(req.query.pricing).toLowerCase()
        : 'all';
      const minRating = req.query.minRating !== undefined && req.query.minRating !== ''
        ? Number(req.query.minRating)
        : null;
      const maxCost = req.query.maxCost !== undefined && req.query.maxCost !== ''
        ? Number(req.query.maxCost)
        : null;

      const data = await getCourseRecommendationsForUser(req.user.id, {
        skillId: Number.isInteger(skillId) && skillId > 0 ? skillId : null,
        wantsCertificate,
        pricing,
        minRating: Number.isFinite(minRating) ? minRating : null,
        maxCost: Number.isFinite(maxCost) ? maxCost : null
      });
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  });

  // Mark course complete & receive next-level course suggestions
  router.post('/:courseId/complete', requireAuth, async (req, res, next) => {
    try {
      const parsedId = idParamSchema.safeParse(req.params.courseId);
      if (!parsedId.success) {
        return res.status(404).json({ error: 'COURSE_NOT_FOUND', message: 'Course not found.' });
      }
      const wantsCertificate = Boolean(req.body?.wantsCertificate);
      const result = await markCourseCompletedForUser(req.user.id, parsedId.data, {
        wantsCertificate
      });
      if (!result) {
        return res.status(404).json({ error: 'COURSE_NOT_FOUND', message: 'Course not found.' });
      }
      return res.json({
        message: 'Course marked as completed! Next-level courses suggested below.',
        ...result
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
