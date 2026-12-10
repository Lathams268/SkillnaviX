import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  createFailureReviewForUser,
  getDailyInterviewUsage,
  getInterviewDetailForUser,
  getInterviewHistoryForUser,
  listCompaniesWithRoles,
  listFailureReviewsForUser,
  runInterviewLevelCheck,
  startMockInterviewSession,
  submitMockInterviewSession
} from '../services/interviewService.js';
import { transcribeVoiceAnswerAndPurge } from '../services/aiService.js';

const idParamSchema = z.coerce.number().int().positive();

const startInterviewSchema = z.object({
  companyRoleId: z.coerce.number().int().positive('Invalid companyRoleId'),
  consentGiven: z.boolean()
});

const submitInterviewSchema = z.object({
  consentGiven: z.boolean().optional().default(true),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answerText: z.string().trim().max(4000).default('')
      })
    )
    .min(1, 'Provide text answers for the interview questions.')
});

const failureReviewSchema = z.object({
  companyName: z.string().trim().min(2, 'Company name is required').max(120),
  roleName: z.string().trim().min(2, 'Role name is required').max(120),
  questionsAsked: z.string().trim().min(5, 'Describe the questions asked').max(4000),
  studentAnswers: z.string().trim().min(5, 'Describe the answers you gave').max(4000),
  notes: z.string().trim().max(2000).optional(),
  consentGiven: z.boolean()
});

const transcribeVoiceSchema = z.object({
  audioBase64: z.string().optional().nullable(),
  mimeType: z.string().max(80).optional().default('audio/webm'),
  transcriptText: z.string().trim().max(6000).optional().nullable(),
  consentGiven: z.boolean()
});

export function createInterviewsRouter({ aiLimiter }) {
  const router = express.Router();

  router.get('/companies', requireAuth, async (req, res, next) => {
    try {
      const [catalog, usage] = await Promise.all([
        listCompaniesWithRoles(),
        getDailyInterviewUsage(req.user.id)
      ]);
      return res.json({
        ...catalog,
        usage
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/level-check', requireAuth, async (req, res, next) => {
    try {
      const parsed = idParamSchema.safeParse(req.query.companyRoleId);
      if (!parsed.success) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Valid companyRoleId is required.' });
      }
      const check = await runInterviewLevelCheck(req.user.id, parsed.data);
      if (!check) {
        return res.status(404).json({ error: 'COMPANY_ROLE_NOT_FOUND', message: 'Company role not found.' });
      }
      return res.json(check);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/start', requireAuth, aiLimiter, async (req, res, next) => {
    try {
      const parsed = startInterviewSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid interview start payload.'
        });
      }
      if (!parsed.data.consentGiven) {
        return res.status(400).json({
          error: 'CONSENT_REQUIRED',
          message: 'Please confirm consent before starting the AI mock interview.'
        });
      }

      const result = await startMockInterviewSession(req.user.id, parsed.data);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'AI_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  router.post('/:id/submit', requireAuth, aiLimiter, async (req, res, next) => {
    try {
      const parsedId = idParamSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        return res.status(404).json({ error: 'INTERVIEW_NOT_FOUND', message: 'Interview not found.' });
      }
      const parsedBody = submitInterviewSchema.safeParse(req.body);
      if (!parsedBody.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsedBody.error.issues[0]?.message || 'Invalid answers submission.'
        });
      }
      if (!parsedBody.data.consentGiven) {
        return res.status(400).json({
          error: 'CONSENT_REQUIRED',
          message: 'User consent is required before submitting answers.'
        });
      }

      const result = await submitMockInterviewSession(req.user.id, parsedId.data, parsedBody.data);
      return res.json({ interview: result });
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'AI_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  // Phase 6 Voice Interview STT: transcribes audio, analyzes filler/grammar/clarity, deletes raw audio immediately
  router.post('/transcribe', requireAuth, aiLimiter, async (req, res, next) => {
    try {
      const parsed = transcribeVoiceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid voice transcription payload.'
        });
      }
      if (!parsed.data.consentGiven) {
        return res.status(400).json({
          error: 'CONSENT_REQUIRED',
          message: 'Microphone and transcription consent is required before voice analysis.'
        });
      }

      const result = await transcribeVoiceAnswerAndPurge(parsed.data);
      return res.json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'STT_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  router.get('/history', requireAuth, async (req, res, next) => {
    try {
      const interviews = await getInterviewHistoryForUser(req.user.id);
      return res.json({ interviews });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/failures', requireAuth, aiLimiter, async (req, res, next) => {
    try {
      const parsed = failureReviewSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid failure review submission.'
        });
      }
      if (!parsed.data.consentGiven) {
        return res.status(400).json({
          error: 'CONSENT_REQUIRED',
          message: 'User consent is required before analyzing your interview report.'
        });
      }

      const review = await createFailureReviewForUser(req.user.id, parsed.data);
      return res.status(201).json({ review });
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'AI_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  router.get('/failures', requireAuth, async (req, res, next) => {
    try {
      const reviews = await listFailureReviewsForUser(req.user.id);
      return res.json({ reviews });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/:id', requireAuth, async (req, res, next) => {
    try {
      const parsedId = idParamSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        return res.status(404).json({ error: 'INTERVIEW_NOT_FOUND', message: 'Interview not found.' });
      }
      const detail = await getInterviewDetailForUser(req.user.id, parsedId.data);
      if (!detail) {
        return res.status(404).json({ error: 'INTERVIEW_NOT_FOUND', message: 'Interview not found.' });
      }
      return res.json({ interview: detail });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
