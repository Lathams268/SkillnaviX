import crypto from 'node:crypto';
import { config } from '../config.js';

const startedAtMs = Date.now();
const metrics = {
  totalRequests: 0,
  error5xxCount: 0,
  error4xxCount: 0,
  totalDurationMs: 0,
  lastRequestAt: null
};

export function getServiceMetrics() {
  const avgLatencyMs =
    metrics.totalRequests > 0
      ? Math.round((metrics.totalDurationMs / metrics.totalRequests) * 100) / 100
      : 0;
  return {
    uptimeSeconds: Math.floor((Date.now() - startedAtMs) / 1000),
    totalRequests: metrics.totalRequests,
    error4xxCount: metrics.error4xxCount,
    error5xxCount: metrics.error5xxCount,
    avgLatencyMs,
    lastRequestAt: metrics.lastRequestAt,
    memoryRssMb: Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10
  };
}

/**
 * Enforces HTTPS in production (when ENFORCE_HTTPS=true or NODE_ENV=production behind reverse proxy).
 * Allows localhost/127.0.0.1 health checks during local testing unless strictly enforced via x-forwarded-proto.
 */
export function enforceHttpsMiddleware(req, res, next) {
  const explicitEnforce = process.env.ENFORCE_HTTPS === 'true';
  const prodEnforce =
    process.env.ENFORCE_HTTPS !== 'false' &&
    (process.env.NODE_ENV === 'production' || config.nodeEnv === 'production') &&
    process.env.ALLOW_HTTP_DEV !== 'true';

  if (!explicitEnforce && !prodEnforce) return next();

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const isSecure = req.secure || forwardedProto === 'https';

  // Allow direct local loopback testing (e.g. http://localhost:4000 with NODE_ENV=production)
  // when not behind a reverse proxy and ENFORCE_HTTPS is not explicitly forced.
  const hostName = String(req.hostname || '').toLowerCase();
  const isLoopback = hostName === 'localhost' || hostName === '127.0.0.1' || hostName === '::1';
  if (!explicitEnforce && isLoopback && !forwardedProto) {
    return next();
  }

  if (!isSecure) {
    if (req.path.startsWith('/api/')) {
      return res.status(403).json({
        error: 'HTTPS_REQUIRED',
        message: 'HTTPS is required for all SkillnaviX API requests in production.'
      });
    }
    const host = req.headers.host;
    if (host) {
      return res.redirect(301, `https://${host}${req.originalUrl}`);
    }
    return res.status(403).json({ error: 'HTTPS_REQUIRED', message: 'HTTPS is required.' });
  }

  return next();
}

/**
 * Structured JSON request logger (never logs Authorization headers, passwords, emails, or request bodies).
 */
export function requestLoggerMiddleware(req, res, next) {
  const start = Date.now();
  const requestId = crypto.randomBytes(6).toString('hex');
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    metrics.totalRequests += 1;
    metrics.totalDurationMs += durationMs;
    metrics.lastRequestAt = new Date().toISOString();
    if (res.statusCode >= 500) metrics.error5xxCount += 1;
    else if (res.statusCode >= 400) metrics.error4xxCount += 1;

    if (process.env.NODE_ENV !== 'test') {
      const logEntry = {
        ts: metrics.lastRequestAt,
        level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
        requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs
      };
      console.log(JSON.stringify(logEntry));
    }
  });

  next();
}
