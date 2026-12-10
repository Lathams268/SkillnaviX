import { useEffect, useState } from 'react';
import { ShieldCheck, Lock, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function PrivacyPolicyPage() {
  const { user, setUser } = useAuth();
  const [accepted, setAccepted] = useState(Boolean(user?.privacyPolicyAcceptedAt));
  const [tpoConsent, setTpoConsent] = useState(Boolean(user?.tpoConsent));
  const [companyOptIn, setCompanyOptIn] = useState(Boolean(user?.companyOptIn));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setAccepted(Boolean(user?.privacyPolicyAcceptedAt));
    setTpoConsent(Boolean(user?.tpoConsent));
    setCompanyOptIn(Boolean(user?.companyOptIn));
  }, [user]);

  async function handleSaveConsents(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!accepted) {
      setError('Please check the Privacy Policy acceptance box to save your consent.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/auth/privacy-consent', {
        accepted: true,
        ...(user?.role === 'student' ? { tpoConsent, companyOptIn } : {})
      });
      if (res.user) {
        setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
      }
      setNotice(`Consent recorded (Policy version ${res.policyVersion}).`);
    } catch (err) {
      setError(err.message || 'Could not save consent preferences.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 6 · Privacy, Security &amp; Consent</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Privacy Policy &amp; Consent Center
          </h1>
          <p className="page-subtitle">
            How SkillnaviX protects student data, encrypts sensitive uploads, deletes raw voice audio, and
            enforces opt-in privacy across Mentors, TPO, and Companies.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
        </div>
      )}

      <div className="dashboard-two-col" style={{ marginBottom: '1.25rem' }}>
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Lock size={18} /> Data Protection Commitments
          </h2>
          <ul style={{ paddingLeft: '1.2rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.92rem' }}>
            <li>
              <strong>Encrypted Sensitive Data:</strong> Passwords use bcrypt hashing; mock interview answers,
              failure reports, and uploaded resumes are encrypted at rest with <strong>AES-256-GCM</strong>.
            </li>
            <li>
              <strong>Zero Raw Audio Stored:</strong> Voice interview audio is transcribed in memory and
              immediately wiped right after transcription. Only the text transcript is kept (encrypted).
            </li>
            <li>
              <strong>HTTPS &amp; Access Controls:</strong> Production enforces HTTPS/HSTS, rate limiting,
              strict input validation, single active session per user, and server-side RBAC (student, mentor,
              TPO, company).
            </li>
            <li>
              <strong>Anonymous Usage Analytics:</strong> Product analytics track only aggregate active counts,
              test pass rates, and drop-off points — zero names, emails, IPs, or user IDs.
            </li>
          </ul>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Trash2 size={18} /> Your Consent &amp; Deletion Rights
          </h2>
          <ul style={{ paddingLeft: '1.2rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.92rem' }}>
            <li>
              <strong>TPO Placement Cell:</strong> Included only if you explicitly grant TPO consent; TPO views
              strictly aggregate/anonymised batch metrics with zero PII.
            </li>
            <li>
              <strong>Company Portal:</strong> Opt-in only. Companies see only test-verified skill scores and
              cannot see your name, email, or phone until you explicitly approve their contact request.
            </li>
            <li>
              <strong>Resume Deletion:</strong> Delete your encrypted resume anytime on the Resume page;
              unverified resume-sourced skill estimates are cleared upon deletion.
            </li>
            <li>
              <strong>Official Job Sources Only:</strong> SkillnaviX uses official APIs (Adzuna, Jooble, NCS)
              and curated career portals — never scraped personal profiles.
            </li>
          </ul>
        </section>
      </div>

      {user && (
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ShieldCheck size={18} /> Manage Your Active Consents
          </h2>
          {user.privacyPolicyAcceptedAt && (
            <div style={{ fontSize: '0.85rem', color: 'var(--success)', marginBottom: '0.75rem' }}>
              ✓ Privacy Policy ({user.privacyPolicyVersion || 'current'}) accepted on{' '}
              {new Date(user.privacyPolicyAcceptedAt).toLocaleString()}
            </div>
          )}

          <form onSubmit={handleSaveConsents} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <label style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              <span>
                <strong>Privacy Policy Acceptance (Required):</strong> I have read and accept the SkillnaviX
                Privacy Policy and data protection practices.
              </span>
            </label>

            {user.role === 'student' && (
              <>
                <label style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={tpoConsent}
                    onChange={(e) => setTpoConsent(e.target.checked)}
                  />
                  <span>
                    <strong>TPO Batch Analytics Consent (Optional):</strong> Include my anonymised progress and
                    skill gaps in my college Placement Cell (TPO) aggregate dashboard.
                  </span>
                </label>

                <label style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={companyOptIn}
                    onChange={(e) => setCompanyOptIn(e.target.checked)}
                  />
                  <span>
                    <strong>Company Portal Opt-In (Optional):</strong> Allow verified recruiters to discover my
                    test-verified skill scores (contact details stay hidden until I approve a request).
                  </span>
                </label>
              </>
            )}

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving Consent...' : 'Save Privacy & Consent Preferences'}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
