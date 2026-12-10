import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  generateJobAlertsForStudent,
  getJobsForStudent,
  getJobSourceStatus,
  listCuratedRecruiters,
  listJobAlertsForStudent,
  syncJobListings
} from '../services/jobService.js';

export function createJobsRouter() {
  const router = express.Router();

  // Student job & internship feed with canonical skill matching & eligibility check
  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const data = await getJobsForStudent(req.user.id, {
        source: req.query.source,
        listingType: req.query.type,
        eligibleOnly: req.query.eligibleOnly,
        search: req.query.search
      });
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  });

  // Curated 15-20 top recruiters + official API source status (never returns API keys)
  router.get('/recruiters', requireAuth, async (_req, res, next) => {
    try {
      const recruiters = await listCuratedRecruiters();
      return res.json({
        sources: getJobSourceStatus(),
        recruiters
      });
    } catch (err) {
      return next(err);
    }
  });

  // Student job alerts (in-app + email status)
  router.get('/alerts', requireAuth, async (req, res, next) => {
    try {
      const alerts = await listJobAlertsForStudent(req.user.id);
      return res.json({
        unreadCount: alerts.filter((a) => !a.isRead).length,
        alerts
      });
    } catch (err) {
      return next(err);
    }
  });

  // Trigger eligibility & skill-match check for current student and create job alerts
  router.post('/alerts/check', requireAuth, async (req, res, next) => {
    try {
      const result = await generateJobAlertsForStudent(req.user.id);
      const alerts = await listJobAlertsForStudent(req.user.id);
      return res.json({
        ...result,
        unreadCount: alerts.filter((a) => !a.isRead).length,
        allAlerts: alerts
      });
    } catch (err) {
      return next(err);
    }
  });

  // Official API job sync trigger (TPO / Admin)
  router.post('/sync', requireAuth, requireRole('tpo', 'admin'), async (_req, res, next) => {
    try {
      const run = await syncJobListings({ triggerType: 'manual' });
      return res.json({
        message: 'Official job listing sync completed.',
        run
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
