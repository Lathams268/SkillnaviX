import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { MobileShell } from '../components/MobileShell.jsx';
import { cleanAuthIdentifier } from '../utils/phone.js';

export function SignInPage() {
  const navigate = useNavigate();
  const { establishSession, sessionNotice, clearSessionNotice } = useAuth();

  const [mode, setMode] = useState('signin'); // 'signin' | 'forgot' | 'reset'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    clearSessionNotice();

    const cleanedId = cleanAuthIdentifier(identifier);
    if (!cleanedId) {
      setError('Enter your email address or 10-digit mobile number.');
      return;
    }
    if (!cleanedId.includes('@') && !/^[6-9]\d{9}$/.test(cleanedId)) {
      setError('Enter a valid email address or 10-digit mobile number.');
      return;
    }

    setSubmitting(true);

    try {
      const data = await api.post('/auth/signin', {
        identifier: cleanedId,
        password
      });
      establishSession(data.token, data.user);
      if (data.user.role === 'mentor') {
        navigate('/mentor', { replace: true });
      } else if (data.user.role === 'tpo') {
        navigate('/tpo', { replace: true });
      } else if (data.user.role === 'company') {
        navigate('/company', { replace: true });
      } else {
        navigate(data.user.selectedSubjectId ? '/roadmap' : '/subjects', { replace: true });
      }
    } catch (err) {
      if (err.code === 'ACCOUNT_NOT_VERIFIED') {
        try {
          const otpData = await api.post('/auth/otp/send', {
            identifier: cleanedId,
            purpose: 'signup'
          });
          navigate('/otp', {
            state: {
              identifier: cleanedId,
              channel: otpData.otp.channel,
              target: otpData.otp.target,
              expiresInSeconds: otpData.otp.expiresInSeconds || 300,
              resendCooldownSeconds: otpData.otp.resendCooldownSeconds || 60
            }
          });
          return;
        } catch (otpErr) {
          navigate('/otp', {
            state: {
              identifier: cleanedId,
              channel: cleanedId.includes('@') ? 'email' : 'mobile',
              target: cleanedId,
              resendCooldownSeconds: otpErr?.data?.retryAfterSeconds || 0
            }
          });
          return;
        }
      }
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendResetOtp(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanedId = cleanAuthIdentifier(identifier);
    if (!cleanedId) {
      setError('Enter your registered email address or 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post('/auth/forgot-password', {
        identifier: cleanedId
      });
      setInfo(
        `A 6-digit reset code was sent to your ${data.otp.channel} (${data.otp.target}). Valid for 5 minutes.`
      );
      setMode('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await api.post('/auth/reset-password', {
        identifier: cleanAuthIdentifier(identifier),
        otp: otp.trim(),
        newPassword
      });
      setInfo(data.message || 'Password updated. Sign in with your new password.');
      setPassword('');
      setOtp('');
      setNewPassword('');
      setMode('signin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MobileShell
      footer={
        <>
          <div className="p1-feature-pill">
            <span>Roadmaps</span>
            <span>Skill tests</span>
            <span>AI interviews</span>
          </div>
          <p className="p1-footer-link" style={{ marginTop: '12px' }}>
            New here?{' '}
            <Link to="/signup" className="p1-link">
              Create account
            </Link>
          </p>
        </>
      }
    >
      <div style={{ marginTop: '8px' }}>
        <h1 className="p1-title">
          {mode === 'signin'
            ? 'Welcome back'
            : mode === 'forgot'
              ? 'Forgot password'
              : 'Reset password'}
        </h1>
        <p className="p1-subtitle">
          {mode === 'signin'
            ? 'Pick up your roadmap where you left it.'
            : 'We will send a 6-digit verification code to your email or mobile.'}
        </p>
      </div>

      {sessionNotice && (
        <div className="p1-alert p1-alert-warn">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{sessionNotice}</span>
        </div>
      )}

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

      {mode === 'signin' && (
        <form onSubmit={handleSignIn}>
          <div className="p1-field">
            <label className="p1-label" htmlFor="signin-id">
              Email or mobile
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <User size={19} />
              </span>
              <input
                id="signin-id"
                className="p1-input"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="p1-field" style={{ marginBottom: '10px' }}>
            <label className="p1-label" htmlFor="signin-pw">
              Password
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <Lock size={19} />
              </span>
              <input
                id="signin-pw"
                type="password"
                className="p1-input"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: '18px' }}>
            <button
              type="button"
              className="p1-link"
              style={{ fontSize: '0.9rem' }}
              onClick={() => {
                setError('');
                setInfo('');
                setMode('forgot');
              }}
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" className="p1-btn-primary" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>

          <p
            style={{
              textAlign: 'center',
              fontSize: '0.82rem',
              color: '#5C6B73',
              marginTop: '14px'
            }}
          >
            Account locks for 15 minutes after 5 wrong attempts.
          </p>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={handleSendResetOtp}>
          <div className="p1-field">
            <label className="p1-label" htmlFor="forgot-id">
              Registered email or mobile
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <User size={19} />
              </span>
              <input
                id="forgot-id"
                className="p1-input"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 10-digit mobile"
              />
            </div>
          </div>

          <button type="submit" className="p1-btn-primary" disabled={submitting}>
            {submitting ? 'Sending code...' : 'Send reset OTP'}
          </button>

          <p className="p1-footer-link">
            <button type="button" className="p1-link" onClick={() => setMode('signin')}>
              Back to Sign in
            </button>
          </p>
        </form>
      )}

      {mode === 'reset' && (
        <form onSubmit={handleResetPassword}>
          <div className="p1-field">
            <label className="p1-label" htmlFor="reset-otp">
              6-digit verification code
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <KeyRound size={19} />
              </span>
              <input
                id="reset-otp"
                className="p1-input"
                required
                maxLength={6}
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit OTP"
              />
            </div>
          </div>

          <div className="p1-field">
            <label className="p1-label" htmlFor="reset-pw">
              New password
            </label>
            <div className="p1-input-wrap">
              <span className="p1-input-icon">
                <Lock size={19} />
              </span>
              <input
                id="reset-pw"
                type="password"
                className="p1-input"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="8+ chars, upper, lower, number & symbol"
              />
            </div>
          </div>

          <button type="submit" className="p1-btn-primary" disabled={submitting}>
            {submitting ? 'Updating...' : 'Reset password'}
          </button>

          <p className="p1-footer-link">
            <button type="button" className="p1-link" onClick={() => setMode('signin')}>
              Back to Sign in
            </button>
          </p>
        </form>
      )}
    </MobileShell>
  );
}
