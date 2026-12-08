import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function OtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { establishSession } = useAuth();
  const initialState = location.state || {};

  const [identifier, setIdentifier] = useState(initialState.identifier || '');
  const [channel, setChannel] = useState(initialState.channel || 'email');
  const [target, setTarget] = useState(initialState.target || initialState.identifier || '');
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(initialState.expiresInSeconds || 300);
  const [devOtp, setDevOtp] = useState(initialState.devOtp || '');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await api.post('/auth/otp/verify', {
        identifier: identifier.trim(),
        otp: otp.trim(),
        purpose: 'signup'
      });
      establishSession(data.token, data.user);
      navigate('/subjects', { replace: true });
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!identifier.trim()) {
      setError('Enter your registered email or mobile number first.');
      return;
    }
    setError('');
    setInfo('');
    setResending(true);
    try {
      const data = await api.post('/auth/otp/send', {
        identifier: identifier.trim(),
        purpose: 'signup'
      });
      setChannel(data.otp.channel);
      setTarget(data.otp.target);
      setSecondsLeft(data.otp.expiresInSeconds || 300);
      setDevOtp(data.otp.devOtp || '');
      setInfo(`New OTP sent to your ${data.otp.channel}.`);
    } catch (err) {
      setError(err.message || 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="card card-elevated">
        <div style={{ marginBottom: '1.25rem' }}>
          <span className="badge badge-primary">5-Minute Expiry · Limited Attempts</span>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
            Verify your OTP
          </h1>
          <p className="page-subtitle">
            {target
              ? `Enter the 6-digit code sent via ${channel} to ${target}.`
              : 'Enter your registered email/mobile and the 6-digit OTP code.'}
          </p>
        </div>

        {devOtp && (
          <div className="alert alert-info">
            <CheckCircle2 size={18} />
            <div>
              <strong>Dev OTP Preview:</strong> <code>{devOtp}</code> (visible only in non-production environments)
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

        <form onSubmit={handleVerify}>
          <div className="form-group">
            <label className="form-label" htmlFor="otp-identifier">
              Email or Mobile
            </label>
            <input
              id="otp-identifier"
              className="input"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or +919876543210"
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="otp-code">
                6-Digit OTP
              </label>
              <span className={`badge ${secondsLeft > 0 ? 'badge-primary' : 'badge-danger'}`}>
                {secondsLeft > 0 ? `Expires in ${mins}:${secs}` : 'Expired'}
              </span>
            </div>
            <input
              id="otp-code"
              className="input"
              required
              maxLength={6}
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              style={{ letterSpacing: '0.25em', fontWeight: 700, fontSize: '1.1rem' }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || otp.length !== 6 || secondsLeft === 0}
          >
            <ShieldCheck size={17} />
            {submitting ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleResend}
            disabled={resending}
          >
            <RefreshCw size={15} />
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
          <Link to="/signin" style={{ fontSize: '0.9rem' }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
