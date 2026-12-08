import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { api } from '../api.js';

export function SignUpPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [auid, setAuid] = useState('');
  const [password, setPassword] = useState('');
  const [otpChannel, setOtpChannel] = useState('email');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pwChecks = useMemo(
    () => ({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    }),
    [password]
  );

  const allPwValid = Object.values(pwChecks).every(Boolean);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() && !mobile.trim()) {
      setError('Please enter at least an email address or a mobile number.');
      return;
    }

    const chosenChannel =
      otpChannel === 'mobile' && mobile.trim()
        ? 'mobile'
        : email.trim()
          ? 'email'
          : 'mobile';

    setSubmitting(true);
    try {
      const data = await api.post('/auth/signup', {
        fullName,
        email: email.trim(),
        mobile: mobile.trim(),
        auid: auid.trim(),
        password,
        otpChannel: chosenChannel
      });

      const identifier = chosenChannel === 'mobile' ? mobile.trim() : email.trim();
      navigate('/otp', {
        state: {
          identifier,
          channel: data.otp.channel,
          target: data.otp.target,
          expiresInSeconds: data.otp.expiresInSeconds,
          devOtp: data.otp.devOtp || null
        }
      });
    } catch (err) {
      setError(err.message || 'Unable to sign up.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="card card-elevated">
        <div style={{ marginBottom: '1.25rem' }}>
          <span className="badge badge-primary">Phase 1 · Open Enrollment</span>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
            Create your SkillnaviX account
          </h1>
          <p className="page-subtitle">
            Open sign up for all engineering students. AUID is optional with no approved-list check.
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">
              Full Name *
            </label>
            <input
              id="fullName"
              className="input"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ananya Sharma"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address {mobile.trim() ? '(Optional if mobile entered)' : '*'}
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="mobile">
              Mobile Number {email.trim() ? '(Optional)' : '*'}
            </label>
            <input
              id="mobile"
              type="tel"
              className="input"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+919876543210"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auid">
              AUID (Optional profile field)
            </label>
            <input
              id="auid"
              className="input"
              value={auid}
              onChange={(e) => setAuid(e.target.value)}
              placeholder="Optional university ID"
            />
            <div className="form-hint">Not checked against any approved list.</div>
          </div>

          {email.trim() && mobile.trim() && (
            <div className="form-group">
              <label className="form-label" htmlFor="otpChannel">
                Send Verification OTP Via
              </label>
              <select
                id="otpChannel"
                className="select"
                value={otpChannel}
                onChange={(e) => setOtpChannel(e.target.value)}
              >
                <option value="email">Email ({email.trim()})</option>
                <option value="mobile">Mobile ({mobile.trim()})</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password *
            </label>
            <input
              id="password"
              type="password"
              className="input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
            />
            <ul className="password-rules">
              <li className={pwChecks.length ? 'password-rule-ok' : 'password-rule-pending'}>
                {pwChecks.length ? '✓' : '○'} Min 8 characters
              </li>
              <li className={pwChecks.upper ? 'password-rule-ok' : 'password-rule-pending'}>
                {pwChecks.upper ? '✓' : '○'} 1 capital letter (A-Z)
              </li>
              <li className={pwChecks.lower ? 'password-rule-ok' : 'password-rule-pending'}>
                {pwChecks.lower ? '✓' : '○'} 1 small letter (a-z)
              </li>
              <li className={pwChecks.number ? 'password-rule-ok' : 'password-rule-pending'}>
                {pwChecks.number ? '✓' : '○'} 1 number (0-9)
              </li>
              <li className={pwChecks.special ? 'password-rule-ok' : 'password-rule-pending'}>
                {pwChecks.special ? '✓' : '○'} 1 special character
              </li>
            </ul>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || !allPwValid}
          >
            <UserPlus size={17} />
            {submitting ? 'Creating Account...' : 'Sign Up & Get OTP'}
          </button>
        </form>

        <p style={{ marginTop: '1.1rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already verified? <Link to="/signin">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
