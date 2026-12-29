import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { getDriverName, query } from './db/index.js';
import { requireAuth, requireRole } from './middleware/auth.js';
import {
  enforceHttpsMiddleware,
  getServiceMetrics,
  requestLoggerMiddleware
} from './middleware/observability.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { createAuthRouter } from './routes/auth.js';
import { createSubjectsRouter } from './routes/subjects.js';
import { createTestsRouter } from './routes/tests.js';
import { createTrackingRouter } from './routes/tracking.js';
import { createInterviewsRouter } from './routes/interviews.js';
import { createJobsRouter } from './routes/jobs.js';
import { createChatRouter } from './routes/chat.js';
import { createTpoRouter } from './routes/tpo.js';
import { createCoursesRouter } from './routes/courses.js';
import { createSimulatorRouter } from './routes/simulator.js';
import { createResumeRouter } from './routes/resume.js';
import { createCompanyRouter } from './routes/company.js';
import { createLaunchRouter } from './routes/launch.js';
import { createNotesRouter } from './routes/notes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ rateLimitOverrides, otpOptions } = {}) {
  const app = express();
  const limiters = createRateLimiters(rateLimitOverrides);

  app.set('trust proxy', 1);
  app.use(enforceHttpsMiddleware);
  app.use(
    helmet({
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
      },
      contentSecurityPolicy: false
    })
  );
  if (config.clientOrigin) {
    app.use(
      cors({
        origin: config.clientOrigin,
        credentials: true
      })
    );
  }
  app.use(requestLoggerMiddleware);
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', async (_req, res) => {
    const metrics = getServiceMetrics();
    try {
      await query('SELECT 1');
      return res.json({
        status: 'ok',
        service: 'skillnavix-api',
        phase: 6,
        db: 'ok',
        dbDriver: getDriverName() || 'uninitialized',
        uptimeSeconds: metrics.uptimeSeconds,
        timestamp: new Date().toISOString()
      });
    } catch {
      return res.status(503).json({
        status: 'error',
        service: 'skillnavix-api',
        phase: 6,
        db: 'unreachable',
        dbDriver: getDriverName() || 'uninitialized',
        uptimeSeconds: metrics.uptimeSeconds,
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get('/api/health/metrics', requireAuth, requireRole('tpo', 'admin'), (_req, res) => {
    res.json({
      status: 'ok',
      service: 'skillnavix-api',
      phase: 6,
      dbDriver: getDriverName() || 'uninitialized',
      metrics: getServiceMetrics()
    });
  });

  app.use('/api', limiters.generalLimiter);
  app.use('/api/auth', createAuthRouter(limiters, otpOptions));
  app.use('/api', createSubjectsRouter());
  app.use('/api/tests', createTestsRouter(limiters));
  app.use('/api', createTrackingRouter());
  app.use('/api/interviews', createInterviewsRouter(limiters));
  app.use('/api/jobs', createJobsRouter());
  app.use('/api/chat', createChatRouter(limiters));
  app.use('/api/tpo', createTpoRouter());
  app.use('/api/courses', createCoursesRouter());
  app.use('/api/simulator', createSimulatorRouter());
  app.use('/api/resume', createResumeRouter());
  app.use('/api/company', createCompanyRouter());
  app.use('/api/notes', createNotesRouter(limiters));
  app.use('/api', createLaunchRouter(limiters));

  const shouldServeClient =
    config.serveClient ||
    (process.env.NODE_ENV === 'production' && process.env.SERVE_CLIENT !== 'false');

  if (shouldServeClient) {
    const clientDist = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(clientDist));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use((_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'Endpoint not found.' });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        error: 'INVALID_JSON',
        message: 'Invalid JSON request payload.'
      });
    }
    console.error('Unhandled API error:', err?.message || err);
    return res.status(err.status || 500).json({
      error: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.status ? err.message : 'An unexpected error occurred.'
    });
  });

  return app;
}
