#!/usr/bin/env node
/**
 * Sends one test SMS through TextBee following https://textbee.dev/docs:
 *   POST https://api.textbee.dev/api/v1/gateway/send-sms
 *   Headers: x-api-key, Content-Type: application/json
 *   Body:    { recipients: [E.164], message, deviceId? }
 *
 * Usage:
 *   node backend/scripts/test-sms.js +919876543210
 *   node backend/scripts/test-sms.js 9876543210
 *
 * Never prints TEXTBEE_API_KEY.
 */
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const TEXTBEE_SEND_SMS_URL = 'https://api.textbee.dev/api/v1/gateway/send-sms';

function formatRecipient(raw) {
  const cleaned = String(raw || '').trim().replace(/[\s()-]/g, '');
  if (!cleaned) return '';
  if (/^\+\d{10,15}$/.test(cleaned)) return cleaned;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+${cleaned}`;
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  return cleaned;
}

async function main() {
  const rawArg = process.argv[2];
  const recipient = formatRecipient(rawArg);
  if (!recipient) {
    console.error('Usage: node backend/scripts/test-sms.js <phone-number>');
    process.exit(1);
  }

  const apiKey = (process.env.TEXTBEE_API_KEY || '').trim();
  const deviceId = (process.env.TEXTBEE_DEVICE_ID || '').trim();

  if (!apiKey) {
    console.error('Error: TEXTBEE_API_KEY is missing in backend/.env');
    process.exit(1);
  }

  const payload = {
    recipients: [recipient],
    message: 'SkillnaviX test SMS via TextBee.',
  };
  if (deviceId) {
    payload.deviceId = deviceId;
  }

  console.log(`Endpoint: POST ${TEXTBEE_SEND_SMS_URL}`);
  console.log(`Recipient: ${recipient}`);
  console.log(`Device ID set: ${Boolean(deviceId)}`);

  try {
    const res = await fetch(TEXTBEE_SEND_SMS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const bodyText = await res.text();
    console.log(`HTTP Status: ${res.status} ${res.statusText}`);
    try {
      const parsed = JSON.parse(bodyText);
      console.log('Response Body:', JSON.stringify(parsed, null, 2));
    } catch {
      console.log('Response Body:', bodyText);
    }

    if (!res.ok) {
      process.exitCode = 1;
    }
  } catch (err) {
    console.error('Request failed:', err.message);
    process.exitCode = 1;
  }
}

main();
