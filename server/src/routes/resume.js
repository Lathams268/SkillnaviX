import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import {
  analyzeAndStoreResume,
  deleteStudentResume,
  listStudentResumes
} from '../services/resumeService.js';
import { getUserSkillScores } from '../services/skillService.js';

const idParamSchema = z.coerce.number().int().positive();

const uploadResumeSchema = z.object({
  filename: z.string().trim().min(1).max(250).optional().default('resume.txt'),
  mimeType: z.string().trim().max(120).optional().default('text/plain'),
  fileBase64: z.string().optional().nullable(),
  resumeText: z.string().max(250000).optional().nullable(),
  githubUsername: z.string().trim().max(100).optional().nullable(),
  consentGiven: z.boolean()
});

export function createResumeRouter() {
  const router = express.Router();

  // List student's encrypted resume records & current verified vs unverified skills
  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const [resumes, skills] = await Promise.all([
        listStudentResumes(req.user.id),
        getUserSkillScores(req.user.id)
      ]);
      return res.json({
        resumes,
        skills,
        unverifiedSkillsCount: skills.filter((s) => s.score > 0 && !s.isVerified).length,
        verifiedSkillsCount: skills.filter((s) => s.score > 0 && s.isVerified).length
      });
    } catch (err) {
      return next(err);
    }
  });

  // Upload & analyze resume + optional GitHub username (consent required, encrypted at rest)
  router.post('/analyze', requireAuth, async (req, res, next) => {
    try {
      const parsed = uploadResumeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid resume upload payload.'
        });
      }

      const result = await analyzeAndStoreResume(req.user.id, parsed.data);
      return res.status(201).json(result);
    } catch (err) {
      if (err.status) {
        return res.status(err.status).json({ error: err.code || 'RESUME_ERROR', message: err.message });
      }
      return next(err);
    }
  });

  // Delete stored encrypted resume file (and unverified resume-sourced skills if no resumes remain)
  router.delete('/:id', requireAuth, async (req, res, next) => {
    try {
      const parsedId = idParamSchema.safeParse(req.params.id);
      if (!parsedId.success) {
        return res.status(404).json({ error: 'RESUME_NOT_FOUND', message: 'Resume record not found.' });
      }
      const clearUnverified = req.query.clearUnverified !== 'false';
      const deleted = await deleteStudentResume(req.user.id, parsedId.data, {
        clearUnverifiedSkills: clearUnverified
      });
      if (!deleted) {
        return res.status(404).json({ error: 'RESUME_NOT_FOUND', message: 'Resume record not found.' });
      }
      return res.json({
        message: 'Encrypted resume permanently deleted.',
        ...deleted
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
