import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Phone, AlertCircle, CheckCircle2, User } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { MobileShell } from '../components/MobileShell.jsx';
import { cleanAuthIdentifier } from '../utils/phone.js';

export function OtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { establishSession } = useAuth();
  const initialState = location.state || {};

  const [identifier, setIdentifier] = useState(initialState.identifier || '');
  const [channel, setChannel] = useState(initialState.channel || 'email');
  const [target, setTarget] = useState(initialState.target || initialState.identifier || '');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(initialState.expiresInSeconds || 300);
  const [resendCooldown, setResendCooldown] = useState(initialState.resendCooldownSeconds || 60);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const boxRefs = useRef([]);

  useEffect(() => {
    boxRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const otpCode = digits.join('');

  function handleDigitChange(index, rawValue) {
    const cleaned = String(rawValue || '').replace(/\D/g, '');
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Support typing or autofill of multiple digits in one box
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < cleaned.length && index + i < 6; i += 1) {
        next[index + i] = cleaned[i];
      }
      setDigits(next);
      const focusIdx = Math.min(5, index + cleaned.length);
      boxRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < 5) {
      boxRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        boxRefs.current[index - 1]?.focus();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      boxRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      boxRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    boxRefs.current[focusIdx]?.focus();
  }

  async function handleVerify(e) {
    e.preventDefault();
    const cleanedId = cleanAuthIdentifier(identifier);
    if (!cleanedId) {
      setError('Enter your registered email or mobile number.');
      return;
    }
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await api.post('/auth/otp/verify', {
        identifier: cleanedId,
        otp: otpCode,
        purpose: 'signup'
      });
      establishSession(data.token, data.user);
      navigate('/subjects', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    const cleanedId = cleanAuthIdentifier(identifier);
    if (!cleanedId) {
      setError('Enter your registered email or mobile number first.');
      return;
    }
    if (resendCooldown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);
    try {
      const data = await api.post('/auth/otp/send', {
        identifier: cleanedId,
        purpose: 'signup'
      });
      setChannel(data.otp.channel);
      setTarget(data.otp.target);
      setDigits(['', '', '', '', '', '']);
      setSecondsLeft(data.otp.expiresInSeconds || 300);
      setResendCooldown(data.otp.resendCooldownSeconds || 60);
      setInfo(`A fresh 6-digit code was sent to your ${data.otp.channel}.`);
      boxRefs.current[0]?.focus();
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setResendCooldown(err.data.retryAfterSeconds);
      }
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  const isMobileChannel = channel === 'mobile';

  return (
    <MobileShell
      step={2}
      stepLabel="Step 2 of 3 · Verify"
      footer={
        <>
          <button
            type="submit"
            form="p1-otp-form"
            className="p1-btn-primary"
            disabled={submitting || otpCode.length !== 6 || secondsLeft === 0}
          >
            {submitting ? 'Verifying...' : 'Verify and continue'}
          </button>
          <p className="p1-footer-link">
            Did not get it?{' '}
            <button
              type="button"
              className="p1-link"
              onClick={handleResend}
              disabled={resending || resendCooldown > 0}
            >
              {resending
                ? 'Sending...'
                : resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : 'Resend code'}
            </button>
          </p>
        </>
      }
    >
      <div className="p1-otp-hero">
        <div className="p1-otp-circle">
          {isMobileChannel ? <Phone size={28} /> : <Mail size={28} />}
        </div>

        <h1 className="p1-title">
          {isMobileChannel ? 'Check your phone' : 'Check your inbox'}
        </h1>
        <p className="p1-subtitle" style={{ maxWidth: '320px' }}>
          Enter the 6-digit code we sent{target ? ` to ${target}` : ' you'}. It works for 5 minutes.
        </p>
      </div>

      {info && (
        <div className="p1-alert p1-alert-success">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{info}</span>
        </div>
      )}

      {error && (
        <div className="p1-alert p1-alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      <form id="p1-otp-form" onSubmit={handleVerify}>
        {!initialState.identifier && (
          <div className="p1-field">
            <label className="p1-label" htmlFor="otp-id-input">
              Email or mobile
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <User size={19} />
              </span>
              <input
                id="otp-id-input"
                className="p1-input"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 10-digit mobile"
              />
            </div>
          </div>
        )}

        <div className="p1-otp-boxes" onPaste={handlePaste} role="group" aria-label="6-digit verification code">
          {digits.map((val, idx) => (
            <input
              key={idx}
              ref={(el) => {
                boxRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              maxLength={6}
              className="p1-otp-box"
              value={val}
              aria-label={`Digit ${idx + 1}`}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            />
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <span className="p1-timer-pill">
            {secondsLeft > 0 ? `Expires in ${mins}:${secs}` : 'Code expired — tap Resend code'}
          </span>
        </div>
      </form>
    </MobileShell>
  );
}
