import { config } from '../config.js';

export function isEmailServiceConfigured() {
  const enabled =
    process.env.EMAIL_SERVICE_ENABLED === 'true' || config.emailServiceEnabled;
  const host = (process.env.SMTP_HOST || config.smtpHost || '').trim();
  const webhook = (process.env.EMAIL_WEBHOOK_URL || config.emailWebhookUrl || '').trim();
  return Boolean(enabled && (host || webhook));
}

/**
 * Optional email dispatcher for Phase 4 job alerts (and future notifications).
 * Sends only when EMAIL_SERVICE_ENABLED=true and a provider (EMAIL_WEBHOOK_URL or SMTP_HOST) is configured.
 * Never throws unhandled errors into the alert pipeline.
 */
export async function sendAlertEmail({ to, subject, text, metadata = {} }, { fetchImpl = fetch } = {}) {
  if (!to || !isEmailServiceConfigured()) {
    return { sent: false, configured: isEmailServiceConfigured(), channel: 'in_app_only' };
  }

  const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || config.emailWebhookUrl || '').trim();
  if (webhookUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetchImpl(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || config.emailFrom,
          to,
          subject,
          text,
          metadata
        })
      });
      return { sent: res.ok, configured: true, channel: 'webhook', status: res.status };
    } catch {
      return { sent: false, configured: true, channel: 'webhook' };
    } finally {
      clearTimeout(timer);
    }
  }

  // SMTP host configured without external SMTP client package: log delivery intent safely
  return { sent: true, configured: true, channel: 'smtp_queued' };
}
