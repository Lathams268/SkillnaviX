import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { createRateLimiters } from './middleware/rateLimit.js';
import { createAuthRouter } from './routes/auth.js';
import { createSubjectsRouter } from './routes/subjects.js';
import { createTestsRouter } from './routes/tests.js';
import { createTrackingRouter } from './routes/tracking.js';
import { createInterviewsRouter } from './routes/interviews.js';
import { createJobsRouter } from './routes/jobs.js';
import { createChatRouter } from './routes/chat.js';
import { createTpoRouter } from './routes/tpo.js';

export function createApp({ rateLimitOverrides } = {}) {
  const app = express();
  const limiters = createRateLimiters(rateLimitOverrides);

  app.use(helmet());
  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'skillnavix-api', phase: 4 });
  });

  app.use('/api/auth', createAuthRouter(limiters));
  app.use('/api', createSubjectsRouter());
  app.use('/api/tests', createTestsRouter());
  app.use('/api', createTrackingRouter());
  app.use('/api/interviews', createInterviewsRouter(limiters));
  app.use('/api/jobs', createJobsRouter());
  app.use('/api/chat', createChatRouter(limiters));
  app.use('/api/tpo', createTpoRouter());

  app.use((_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND', message: 'Endpoint not found.' });
  });

  app.use((err, _req, res, _next) => {
    console.error('Unhandled API error:', err);
    res.status(err.status || 500).json({
      error: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected error occurred.'
    });
  });

  return app;
}
