const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { isConsoleOtpMode, sendOtp, sendOtpMail } = require('./lib/mailer');

describe('backend OTP console mode & production guard', () => {
  it('prints OTP in terminal without calling TextBee when OTP_MODE=console in non-production', async () => {
    const prevMode = process.env.OTP_MODE;
    const prevEnv = process.env.NODE_ENV;
    const prevKey = process.env.TEXTBEE_API_KEY;
    const prevDev = process.env.TEXTBEE_DEVICE_ID;
    const logs = [];
    const origLog = console.log;
    console.log = (...args) => logs.push(args.join(' '));

    let fetchCalled = false;
    const mockFetch = async () => {
      fetchCalled = true;
      return { ok: true, json: async () => ({}) };
    };

    try {
      process.env.OTP_MODE = 'console';
      process.env.NODE_ENV = 'development';
      process.env.TEXTBEE_API_KEY = 'dummy-key';
      process.env.TEXTBEE_DEVICE_ID = 'dummy-device';

      assert.equal(isConsoleOtpMode(), true);
      const res = await sendOtp('+91 98765 43210', '482910', { fetchImpl: mockFetch });
      assert.equal(res.mode, 'console');
      assert.equal(res.channel, 'mobile');
      assert.equal(res.target, '9876543210');
      assert.equal(fetchCalled, false);
      assert.ok(logs.some((line) => line.includes('482910')));
    } finally {
      console.log = origLog;
      if (prevMode === undefined) delete process.env.OTP_MODE;
      else process.env.OTP_MODE = prevMode;
      if (prevEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevEnv;
      if (prevKey === undefined) delete process.env.TEXTBEE_API_KEY;
      else process.env.TEXTBEE_API_KEY = prevKey;
      if (prevDev === undefined) delete process.env.TEXTBEE_DEVICE_ID;
      else process.env.TEXTBEE_DEVICE_ID = prevDev;
    }
  });

  it('disables console mode when NODE_ENV=production and invokes TextBee instead', async () => {
    const prevMode = process.env.OTP_MODE;
    const prevEnv = process.env.NODE_ENV;
    const prevKey = process.env.TEXTBEE_API_KEY;
    const prevDev = process.env.TEXTBEE_DEVICE_ID;
    const prevSmtp = process.env.SMTP_HOST;
    const logs = [];
    const origLog = console.log;
    console.log = (...args) => logs.push(args.join(' '));

    let textBeeCalls = 0;
    const mockFetch = async (url) => {
      textBeeCalls += 1;
      assert.ok(url.includes('api.textbee.dev'));
      return { ok: true, json: async () => ({ ok: true }) };
    };

    try {
      process.env.OTP_MODE = 'console';
      process.env.NODE_ENV = 'production';
      process.env.TEXTBEE_API_KEY = 'prod-key';
      process.env.TEXTBEE_DEVICE_ID = 'prod-device';
      delete process.env.SMTP_HOST;

      assert.equal(isConsoleOtpMode(), false);
      const res = await sendOtp('9876543210', '654321', { fetchImpl: mockFetch });
      assert.equal(res.mode, 'textbee');
      assert.equal(textBeeCalls, 1);
      assert.equal(logs.some((line) => line.includes('654321')), false);

      // Email in production must not print OTP to console when SMTP is unconfigured
      await assert.rejects(() => sendOtpMail('user@example.com', '111222'), /not configured/i);
    } finally {
      console.log = origLog;
      if (prevMode === undefined) delete process.env.OTP_MODE;
      else process.env.OTP_MODE = prevMode;
      if (prevEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevEnv;
      if (prevKey === undefined) delete process.env.TEXTBEE_API_KEY;
      else process.env.TEXTBEE_API_KEY = prevKey;
      if (prevDev === undefined) delete process.env.TEXTBEE_DEVICE_ID;
      else process.env.TEXTBEE_DEVICE_ID = prevDev;
      if (prevSmtp === undefined) delete process.env.SMTP_HOST;
      else process.env.SMTP_HOST = prevSmtp;
    }
  });
});
