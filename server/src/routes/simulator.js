import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { runWhatIfSimulation } from '../services/simulatorService.js';

const whatIfSchema = z
  .object({
    skillId: z.coerce.number().int().positive().optional(),
    targetScore: z.coerce.number().min(0).max(100).optional(),
    adjustments: z
      .array(
        z.object({
          skillId: z.coerce.number().int().positive(),
          targetScore: z.coerce.number().min(0).max(100)
        })
      )
      .max(15)
      .optional()
  })
  .refine(
    (v) =>
      (v.skillId !== undefined && v.targetScore !== undefined) ||
      (Array.isArray(v.adjustments) && v.adjustments.length > 0),
    { message: 'Provide skillId and targetScore (or adjustments array).' }
  );

export function createSimulatorRouter() {
  const router = express.Router();

  // Baseline skills & current role/company/listing match percentages
  router.get('/baseline', requireAuth, async (req, res, next) => {
    try {
      const data = await runWhatIfSimulation(req.user.id, []);
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  });

  // Recalculate all roles, companies, and job listings for target skill score(s)
  router.post('/what-if', requireAuth, async (req, res, next) => {
    try {
      const parsed = whatIfSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid simulation parameters.'
        });
      }

      const adjustments =
        parsed.data.adjustments && parsed.data.adjustments.length > 0
          ? parsed.data.adjustments
          : [{ skillId: parsed.data.skillId, targetScore: parsed.data.targetScore }];

      const result = await runWhatIfSimulation(req.user.id, adjustments);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
