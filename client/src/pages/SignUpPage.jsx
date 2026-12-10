import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Check, AlertCircle } from 'lucide-react';
import { api } from '../api.js';
import { MobileShell } from '../components/MobileShell.jsx';
import { cleanMobileNumber } from '../utils/phone.js';

export function SignUpPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pwChecks = useMemo(() => {
    const length = password.length >= 8;
    const upper = /[A-Z]/.test(password);
    const lower = /[a-z]/.test(password);
    const numAndSym = /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password);
    return { length, upper, lower, numAndSym };
  }, [password]);

  const passedCount = Object.values(pwChecks).filter(Boolean).length;
  const allPwValid = passedCount === 4;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = cleanMobileNumber(mobile);

    if (cleanName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    if (!cleanEmail && !cleanMobile) {
      setError('Enter either a valid email address or a 10-digit mobile number.');
      return;
    }

    if (cleanMobile && !/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }

    // Prefer real mobile SMS on sign up when provided; otherwise send to email
    const chosenChannel = cleanMobile ? 'mobile' : 'email';

    setSubmitting(true);
    try {
      const data = await api.post('/auth/signup', {
        fullName: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        password,
        otpChannel: chosenChannel
      });

      const identifier = chosenChannel === 'mobile' ? cleanMobile : cleanEmail;
      navigate('/otp', {
        state: {
          identifier,
          channel: data.otp.channel,
          target: data.otp.target,
          expiresInSeconds: data.otp.expiresInSeconds || 300,
          resendCooldownSeconds: data.otp.resendCooldownSeconds || 60
        }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MobileShell
      step={1}
      stepLabel="Step 1 of 3 · Create account"
      footer={
        <>
          <button
            type="submit"
            form="p1-signup-form"
            className="p1-btn-primary"
            disabled={submitting || !allPwValid}
          >
            {submitting ? 'Sending OTP...' : 'Send OTP'}
          </button>
          <p className="p1-footer-link">
            Already registered?{' '}
            <Link to="/signin" className="p1-link">
              Sign in
            </Link>
          </p>
        </>
      }
    >
      <h1 className="p1-title">Start your career journey</h1>

      {error && (
        <div className="p1-alert p1-alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      <form id="p1-signup-form" onSubmit={handleSubmit} noValidate>
        <div className="p1-field">
          <label className="p1-label" htmlFor="signup-name">
            Full name
          </label>
          <div className="p1-input-wrap">
            <span className="p1-input-icon">
              <User size={19} />
            </span>
            <input
              id="signup-name"
              className="p1-input"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
            />
          </div>
        </div>

        <div className="p1-field">
          <label className="p1-label" htmlFor="signup-email">
            Email
          </label>
          <div className="p1-input-wrap">
            <span className="p1-input-icon">
              <Mail size={19} />
            </span>
            <input
              id="signup-email"
              type="email"
              className="p1-input"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="p1-field">
          <label className="p1-label" htmlFor="signup-mobile">
            Mobile number
          </label>
          <div className="p1-input-wrap">
            <span className="p1-input-icon">
              <Phone size={19} />
            </span>
            <input
              id="signup-mobile"
              type="tel"
              inputMode="numeric"
              className="p1-input"
              autoComplete="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit number"
            />
          </div>
        </div>

        <div className="p1-field" style={{ marginBottom: '6px' }}>
          <label className="p1-label" htmlFor="signup-password">
            Password
          </label>
          <div className="p1-input-wrap">
            <span className="p1-input-icon">
              <Lock size={19} />
            </span>
            <input
              id="signup-password"
              type="password"
              className="p1-input"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="p1-pw-bars" aria-label={`Password strength: ${passedCount} of 4`}>
            {[1, 2, 3, 4].map((seg) => (
              <span key={seg} className={`p1-pw-bar ${passedCount >= seg ? 'ok' : ''}`} />
            ))}
          </div>

          <ul className="p1-pw-grid">
            <li className={`p1-pw-item ${pwChecks.length ? 'ok' : ''}`}>
              <Check size={14} /> 8+ characters
            </li>
            <li className={`p1-pw-item ${pwChecks.upper ? 'ok' : ''}`}>
              <Check size={14} /> Capital letter
            </li>
            <li className={`p1-pw-item ${pwChecks.lower ? 'ok' : ''}`}>
              <Check size={14} /> Small letter
            </li>
            <li className={`p1-pw-item ${pwChecks.numAndSym ? 'ok' : ''}`}>
              <Check size={14} /> Number and symbol
            </li>
          </ul>
        </div>
      </form>
    </MobileShell>
  );
}
