import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Search,
  Send,
  Mail,
  CheckCircle2,
  AlertCircle,
  Lock
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function CompanyPortalPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [minScore, setMinScore] = useState(70);
  const [yearFilter, setYearFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [activeStudentId, setActiveStudentId] = useState(null);
  const [roleTitle, setRoleTitle] = useState('Software Engineer Intern');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const loadCandidates = useCallback(async () => {
    setError('');
    try {
      const qs = new URLSearchParams();
      if (selectedSlugs.length > 0) qs.set('skills', selectedSlugs.join(','));
      qs.set('minScore', String(minScore));
      if (yearFilter) qs.set('year', yearFilter);
      const res = await api.get(`/company/students?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to search verified students.');
    } finally {
      setLoading(false);
    }
  }, [selectedSlugs, minScore, yearFilter]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  function toggleSkill(slug) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleRequestContact(e) {
    e.preventDefault();
    if (!activeStudentId || !roleTitle.trim()) return;
    setError('');
    setNotice('');
    setSending(true);
    try {
      const res = await api.post(`/company/students/${activeStudentId}/request-contact`, {
        roleTitle: roleTitle.trim(),
        message: message.trim()
      });
      setNotice(res.message);
      setActiveStudentId(null);
      setMessage('');
      await loadCandidates();
    } catch (err) {
      setError(err.message || 'Could not send contact request.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            <Building2 size={13} style={{ marginRight: '0.25rem' }} />
            Company Portal · {user?.companyName || 'Verified Recruiter'}
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Search Opted-In Verified Talent
          </h1>
          <p className="page-subtitle">
            Search students strictly by test-verified SkillnaviX scores. Unverified resume scores are
            hidden, and student contact details unlock only after explicit student approval.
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

      {data?.privacyPolicy && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          <ShieldCheck size={18} />
          <span>
            <strong>Privacy Guard:</strong> {data.privacyPolicy} (Opted in:{' '}
            <strong>{data.summary?.optedInStudentsCount ?? 0}</strong> · Excluded opted-out:{' '}
            <strong>{data.summary?.excludedOptedOutCount ?? 0}</strong>)
          </span>
        </div>
      )}

      {/* Search Filters */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <strong style={{ fontSize: '0.9rem' }}>Filter by Verified Skills (select one or more):</strong>
          <div className="phase4-chip-list" style={{ marginTop: '0.45rem' }}>
            {(data?.availableSkills || []).map((sk) => {
              const active = selectedSlugs.includes(sk.slug);
              return (
                <button
                  key={sk.id}
                  type="button"
                  className={`tab-btn ${active ? 'active' : ''}`}
                  onClick={() => toggleSkill(sk.slug)}
                >
                  {sk.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="phase4-filter-bar">
          <div>
            <label className="form-label" htmlFor="comp-min-score" style={{ marginBottom: '0.2rem' }}>
              Min Verified Score: <strong>{minScore}%</strong>
            </label>
            <input
              id="comp-min-score"
              type="range"
              min={0}
              max={100}
              step={5}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto' }}
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
          >
            <option value="">All Study Years</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th / Final Year</option>
            <option value="5">Graduate</option>
          </select>

          <button type="button" className="btn btn-primary" onClick={loadCandidates}>
            <Search size={15} /> Search Verified Talent
          </button>
        </div>
      </section>

      {loading ? (
        <div className="card">Searching opted-in candidates...</div>
      ) : !data?.candidates?.length ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            No opted-in students match those verified skill criteria right now.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {data.candidates.map((cand) => (
            <article key={cand.studentId} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>
                      {cand.contactShared && cand.contactDetails
                        ? cand.contactDetails.fullName
                        : cand.candidateCode}
                    </strong>
                    <span className="badge badge-primary">
                      {cand.studyYear ? `Year ${cand.studyYear}` : 'Year Unspecified'}
                    </span>
                    <span className="badge badge-muted">{cand.domainName}</span>
                    <span className="badge badge-success">
                      Avg Verified: {cand.averageVerifiedScore}/100
                    </span>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                    Target Role: <strong>{cand.targetRoleName}</strong>
                  </div>

                  <div style={{ marginTop: '0.6rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                      Verified Skill Scores Only:
                    </div>
                    <div className="phase4-chip-list">
                      {cand.verifiedSkills.map((sk) => (
                        <span key={sk.skillId} className="skill-chip skill-chip-matched">
                          ✓ {sk.name}: {sk.score}/100
                        </span>
                      ))}
                    </div>
                  </div>

                  {cand.contactShared && cand.contactDetails ? (
                    <div className="alert alert-success" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                      <Mail size={16} />
                      <span>
                        <strong>Student Approved Contact Sharing:</strong> {cand.contactDetails.fullName} ·{' '}
                        <code>{cand.contactDetails.email}</code>
                        {cand.contactDetails.mobile ? ` · ${cand.contactDetails.mobile}` : ''}
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>
                      <Lock size={13} style={{ verticalAlign: 'middle' }} /> Contact details hidden until
                      student approves your request.
                    </div>
                  )}
                </div>

                <div>
                  {cand.contactRequest?.status === 'approved' ? (
                    <span className="badge badge-success">Contact Shared</span>
                  ) : cand.contactRequest?.status === 'pending' ? (
                    <span className="badge badge-warning">Request Pending Student Approval</span>
                  ) : cand.contactRequest?.status === 'declined' ? (
                    <span className="badge badge-danger">Student Declined</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveStudentId(cand.studentId)}
                    >
                      <Send size={15} /> Request Contact
                    </button>
                  )}
                </div>
              </div>

              {activeStudentId === cand.studentId && (
                <form
                  onSubmit={handleRequestContact}
                  style={{
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border)'
                  }}
                >
                  <div className="phase4-filter-bar" style={{ alignItems: 'flex-end' }}>
                    <div style={{ flex: '1 1 220px' }}>
                      <label className="form-label">Role Title *</label>
                      <input
                        className="input"
                        required
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                      />
                    </div>
                    <div style={{ flex: '2 1 280px' }}>
                      <label className="form-label">Short Note to Student (Optional)</label>
                      <input
                        className="input"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="e.g. We'd like to invite you for our backend internship round."
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={sending}>
                      {sending ? 'Sending...' : 'Send Request'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setActiveStudentId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
