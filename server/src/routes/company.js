import express from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  createContactRequestForStudent,
  listContactRequestsForStudent,
  respondToContactRequest,
  searchVerifiedStudentsForCompany
} from '../services/companyPortalService.js';

const idParamSchema = z.coerce.number().int().positive();

const contactRequestSchema = z.object({
  roleTitle: z.string().trim().min(2, 'Role title is required').max(160),
  message: z.string().trim().max(1000).optional().default('')
});

const respondSchema = z.object({
  decision: z.enum(['approved', 'declined'])
});

export function createCompanyRouter() {
  const router = express.Router();

  // Company searches opted-in students strictly by verified skills
  router.get('/students', requireAuth, requireRole('company', 'admin'), async (req, res, next) => {
    try {
      const skillsParam = String(req.query.skills || '').trim();
      const skillSlugs = skillsParam
        ? skillsParam
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      const minScore =
        req.query.minScore !== undefined && req.query.minScore !== ''
          ? Number(req.query.minScore)
          : 60;
      const studyYear =
        req.query.year !== undefined && req.query.year !== '' ? Number(req.query.year) : null;

      const data = await searchVerifiedStudentsForCompany(req.user.id, {
        skillSlugs,
        minScore,
        studyYear
      });
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  });

  // Company requests student's contact details (student must explicitly agree before sharing)
  router.post(
    '/students/:studentId/request-contact',
    requireAuth,
    requireRole('company', 'admin'),
    async (req, res, next) => {
      try {
        const parsedId = idParamSchema.safeParse(req.params.studentId);
        if (!parsedId.success) {
          return res.status(404).json({ error: 'STUDENT_NOT_FOUND', message: 'Student not found.' });
        }
        const parsedBody = contactRequestSchema.safeParse(req.body);
        if (!parsedBody.success) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: parsedBody.error.issues[0]?.message || 'Invalid contact request payload.'
          });
        }

        const requestRecord = await createContactRequestForStudent(
          req.user,
          parsedId.data,
          parsedBody.data
        );
        return res.status(201).json({
          message: 'Contact request sent. Contact details will unlock only if the student approves.',
          request: requestRecord
        });
      } catch (err) {
        if (err.status) {
          return res.status(err.status).json({ error: err.code || 'COMPANY_ERROR', message: err.message });
        }
        return next(err);
      }
    }
  );

  // Student views incoming company contact requests
  router.get('/my-requests', requireAuth, async (req, res, next) => {
    try {
      const requests = await listContactRequestsForStudent(req.user.id);
      return res.json({ requests });
    } catch (err) {
      return next(err);
    }
  });

  // Student approves or declines sharing their contact details with a company
  router.post('/requests/:requestId/respond', requireAuth, async (req, res, next) => {
    try {
      const parsedId = idParamSchema.safeParse(req.params.requestId);
      if (!parsedId.success) {
        return res.status(404).json({ error: 'REQUEST_NOT_FOUND', message: 'Contact request not found.' });
      }
      const parsedBody = respondSchema.safeParse(req.body);
      if (!parsedBody.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Decision must be "approved" or "declined".'
        });
      }

      const updated = await respondToContactRequest(
        req.user.id,
        parsedId.data,
        parsedBody.data.decision
      );
      if (!updated) {
        return res.status(404).json({ error: 'REQUEST_NOT_FOUND', message: 'Contact request not found.' });
      }

      return res.json({
        message:
          parsedBody.data.decision === 'approved'
            ? 'Contact details shared with the company.'
            : 'Contact request declined. Your contact details remain private.',
        request: updated
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
