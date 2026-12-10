import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function SignInPage() {
  const navigate = useNavigate();
  const { establishSession, sessionNotice, clearSessionNotice } = useAuth();

  const [mode, setMode] = useState('signin'); // 'signin' | 'forgot' | 'reset'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    clearSessionNotice();
    setSubmitting(true);

    try {
      const data = await api.post('/auth/signin', {
        identifier: identifier.trim(),
        password
      });
      establishSession(data.token, data.user);
      if (data.user.role === 'mentor') {
        navigate('/mentor', { replace: true });
      } else if (data.user.role === 'tpo') {
        navigate('/tpo', { replace: true });
      } else {
        navigate(data.user.selectedSubjectId ? '/dashboard' : '/subjects', { replace: true });
      }
    } catch (err) {
      if (err.code === 'ACCOUNT_NOT_VERIFIED') {
        navigate('/otp', { state: { identifier: identifier.trim() } });
        return;
      }
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendResetOtp(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await api.post('/auth/forgot-password', {
        identifier: identifier.trim()
      });
      setDevOtp(data.otp?.devOtp || '');
      setInfo(`Reset OTP sent to your ${data.otp.channel} (${data.otp.target}). Expires in 5 minutes.`);
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not send reset OTP.');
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
        identifier: identifier.trim(),
        otp: otp.trim(),
        newPassword
      });
      setInfo(data.message || 'Password updated. Please sign in.');
      setPassword('');
      setOtp('');
      setNewPassword('');
      setDevOtp('');
      setMode('signin');
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="card card-elevated">
        <div style={{ marginBottom: '1.25rem' }}>
          <h1 className="page-title">
            {mode === 'signin'
              ? 'Sign in to SkillnaviX'
              : mode === 'forgot'
                ? 'Forgot Password'
                : 'Reset Password via OTP'}
          </h1>
          <p className="page-subtitle">
            {mode === 'signin'
              ? 'One active session per student. Account locks temporarily after repeated failures.'
              : 'Verify your identity with a 5-minute OTP sent to your email or mobile.'}
          </p>
        </div>

        {sessionNotice && (
          <div className="alert alert-warning">
            <AlertCircle size={18} />
            <span>{sessionNotice}</span>
          </div>
        )}

        {devOtp && (
          <div className="alert alert-info">
            <CheckCircle2 size={18} />
            <div>
              <strong>Dev Reset OTP:</strong> <code>{devOtp}</code>
            </div>
          </div>
        )}

        {info && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{info}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {mode === 'signin' && (
          <form onSubmit={handleSignIn}>
            <div className="form-group">
              <label className="form-label" htmlFor="signin-id">
                Email or Mobile
              </label>
              <input
                id="signin-id"
                className="input"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +919876543210"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signin-pw">
                Password
              </label>
              <input
                id="signin-pw"
                type="password"
                className="input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <LogIn size={17} />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfo('');
                  setMode('forgot');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: 0, fontWeight: 600 }}
              >
                Forgot password?
              </button>
              <Link to="/signup">Create an account</Link>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleSendResetOtp}>
            <div className="form-group">
              <label className="form-label" htmlFor="forgot-id">
                Registered Email or Mobile
              </label>
              <input
                id="forgot-id"
                className="input"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +919876543210"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <KeyRound size={17} />
              {submitting ? 'Sending OTP...' : 'Send Password Reset OTP'}
            </button>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => setMode('signin')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-otp">
                6-Digit OTP
              </label>
              <input
                id="reset-otp"
                className="input"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-pw">
                New Password
              </label>
              <input
                id="reset-pw"
                type="password"
                className="input"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, special"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <KeyRound size={17} />
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => setMode('signin')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
