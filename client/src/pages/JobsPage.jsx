import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Bell,
  ShieldCheck,
  Building2,
  BookOpen,
  Search
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const YEAR_OPTIONS = [
  { value: '', label: 'Select your year...' },
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th / Final Year' },
  { value: '5', label: 'Graduate' }
];

export function JobsPage() {
  const { setUser } = useAuth();
  const [tab, setTab] = useState('listings'); // 'listings' | 'recruiters'
  const [data, setData] = useState(null);
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const [studyYear, setStudyYear] = useState('');
  const [tpoConsent, setTpoConsent] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [checkingAlerts, setCheckingAlerts] = useState(false);

  const loadJobs = useCallback(async () => {
    setError('');
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (typeFilter) qs.set('type', typeFilter);
      if (sourceFilter) qs.set('source', sourceFilter);
      if (eligibleOnly) qs.set('eligibleOnly', 'true');

      const [jobsRes, recRes] = await Promise.all([
        api.get(`/jobs${qs.toString() ? `?${qs.toString()}` : ''}`),
        api.get('/jobs/recruiters')
      ]);

      setData(jobsRes);
      setRecruiters(recRes.recruiters || []);
      if (jobsRes.studentProfile) {
        setStudyYear(jobsRes.studentProfile.studyYear ? String(jobsRes.studentProfile.studyYear) : '');
        setTpoConsent(Boolean(jobsRes.studentProfile.tpoConsent));
      }
    } catch (err) {
      setError(err.message || 'Unable to load job & internship listings.');
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, sourceFilter, eligibleOnly]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  async function handleSavePreferences(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSavingPrefs(true);
    try {
      const res = await api.patch('/auth/profile', {
        studyYear: studyYear ? Number(studyYear) : null,
        tpoConsent
      });
      if (res.user) {
        setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
      }
      setNotice('Eligibility year and TPO consent preferences saved.');
      await loadJobs();
    } catch (err) {
      setError(err.message || 'Could not update preferences.');
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleCheckAlerts() {
    setError('');
    setNotice('');
    setCheckingAlerts(true);
    try {
      const res = await api.post('/jobs/alerts/check', {});
      setNotice(
        res.alertsCreated > 0
          ? `Created ${res.alertsCreated} new job alert(s) for your eligible >=50% matches! View them in Alerts.`
          : 'All eligible >=50% job matches are already in your Alerts.'
      );
    } catch (err) {
      setError(err.message || 'Could not check job alerts.');
    } finally {
      setCheckingAlerts(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 4 · Official Job &amp; Internship Ecosystem</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Jobs &amp; Internships
          </h1>
          <p className="page-subtitle">
            Official APIs only (Adzuna, Jooble, NCS) + {recruiters.length || 18} curated top recruiters.
            Listings match your canonical skills (50%+ to continue; below 50% links missing skills to your Study Plan).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCheckAlerts}
            disabled={checkingAlerts}
          >
            <Bell size={16} />
            {checkingAlerts ? 'Checking Matches...' : 'Check Job Alerts'}
          </button>
          <Link to="/notifications" className="btn btn-secondary">
            View Alerts
          </Link>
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

      {/* Eligibility & TPO Privacy Preferences */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleSavePreferences} className="phase4-filter-bar" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <label className="form-label" htmlFor="jobs-year" style={{ marginBottom: '0.2rem' }}>
                Study Year (for Job Eligibility)
              </label>
              <select
                id="jobs-year"
                className="select"
                style={{ minWidth: '185px' }}
                value={studyYear}
                onChange={(e) => setStudyYear(e.target.value)}
              >
                {YEAR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <div>Active Domain</div>
              <strong style={{ color: 'var(--text)' }}>
                {data?.studentProfile?.domainName || 'Not selected'}
              </strong>{' '}
              (<Link to="/subjects">Change</Link>)
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.88rem',
                cursor: 'pointer',
                maxWidth: '340px'
              }}
            >
              <input
                type="checkbox"
                checked={tpoConsent}
                onChange={(e) => setTpoConsent(e.target.checked)}
              />
              <span>
                <ShieldCheck size={14} style={{ verticalAlign: 'middle' }} /> Allow Placement Cell (TPO)
                to include my anonymised progress in batch analytics
              </span>
            </label>
          </div>

          <button type="submit" className="btn btn-secondary" disabled={savingPrefs}>
            {savingPrefs ? 'Saving...' : 'Save Eligibility & Consent'}
          </button>
        </form>
      </section>

      {/* Summary KPIs */}
      {data?.summary && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.9rem',
            marginBottom: '1.25rem'
          }}
        >
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Active Listings</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>{data.summary.totalListings}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>50%+ Skill Match</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--success)' }}>
              {data.summary.readyToContinueCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Eligible &amp; Alert Ready</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--primary)' }}>
              {data.summary.eligibleAndMatchedCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Below 50% (Study Plan)</div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--warning)' }}>
              {data.summary.needsStudyPlanCount}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'listings' ? 'active' : ''}`}
          onClick={() => setTab('listings')}
        >
          <Briefcase size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
          Matched Listings ({data?.listings?.length || 0})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'recruiters' ? 'active' : ''}`}
          onClick={() => setTab('recruiters')}
        >
          <Building2 size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
          Curated Top Recruiters ({recruiters.length})
        </button>
      </div>

      {tab === 'listings' ? (
        <>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div className="phase4-filter-bar">
              <div style={{ flex: '1 1 220px', position: 'relative' }}>
                <input
                  className="input"
                  placeholder="Search role, company, or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="internship">Internships</option>
                <option value="job">Full-Time Jobs</option>
              </select>

              <select
                className="select"
                style={{ width: 'auto' }}
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
              >
                <option value="">All Official Sources</option>
                <option value="curated">Curated Recruiters</option>
                <option value="adzuna">Adzuna API</option>
                <option value="jooble">Jooble API</option>
                <option value="ncs">NCS API</option>
              </select>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={eligibleOnly}
                  onChange={(e) => setEligibleOnly(e.target.checked)}
                />
                Eligible &amp; 50%+ Only
              </label>

              <button type="button" className="btn btn-secondary" onClick={loadJobs}>
                <Search size={15} /> Filter
              </button>
            </div>
          </div>

          {loading ? (
            <div className="card">Loading job &amp; internship matches...</div>
          ) : !data?.listings?.length ? (
            <div className="card">
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                No listings match the current filters.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {data.listings.map((job) => (
                <article key={job.id} className="card">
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
                        <strong style={{ fontSize: '1.08rem' }}>{job.title}</strong>
                        <span className="badge badge-primary">{job.companyName}</span>
                        <span className="badge badge-muted">
                          {job.listingType === 'internship' ? 'Internship' : 'Full-Time'}
                        </span>
                        <span className="badge badge-muted">Source: {job.source.toUpperCase()}</span>
                        {job.isSample && <span className="badge badge-muted">Sample Listing</span>}
                      </div>

                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                        {job.location} · Domain: <strong>{job.domainName || job.domainSlug || 'Any'}</strong> ·
                        Eligible Years:{' '}
                        <strong>
                          {job.eligibleYears?.length
                            ? job.eligibleYears.map((y) => `Year ${y}`).join(', ')
                            : 'All'}
                        </strong>
                      </div>

                      <p style={{ margin: '0.6rem 0', fontSize: '0.92rem' }}>{job.description}</p>

                      {/* Canonical Matched & Missing Skills */}
                      <div style={{ marginTop: '0.5rem' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                          Required Skills ({job.matchedSkillCount}/{job.requiredSkillCount} matched via master skill table):
                        </div>
                        <div className="phase4-chip-list">
                          {job.matchedSkills.map((sk) => (
                            <span key={`m-${sk.skillId}`} className="skill-chip skill-chip-matched">
                              ✓ {sk.name} ({sk.studentScore}%)
                            </span>
                          ))}
                          {job.missingSkills.map((sk) => (
                            <span key={`x-${sk.skillId}`} className="skill-chip skill-chip-missing">
                              ✕ Missing: {sk.name} ({sk.studentScore}%)
                            </span>
                          ))}
                        </div>
                      </div>

                      {!job.eligibility.isEligible && (
                        <div
                          style={{
                            marginTop: '0.65rem',
                            fontSize: '0.85rem',
                            color: '#92400e',
                            background: 'var(--warning-soft)',
                            padding: '0.45rem 0.7rem',
                            borderRadius: '8px'
                          }}
                        >
                          Eligibility check: {job.eligibility.reasons.join(' ')}
                        </div>
                      )}
                    </div>

                    {/* Right action column */}
                    <div
                      style={{
                        minWidth: '210px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: '0.55rem'
                      }}
                    >
                      <div
                        className={`badge ${job.meetsSkillThreshold ? 'badge-success' : 'badge-warning'}`}
                        style={{ fontSize: '0.95rem', padding: '0.35rem 0.75rem' }}
                      >
                        {job.matchPercentage}% Skill Match
                      </div>

                      {job.meetsSkillThreshold ? (
                        <>
                          <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 600 }}>
                            Meets 50%+ threshold — Continue
                          </span>
                          <a
                            href={job.applyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-primary"
                          >
                            <ExternalLink size={15} /> Apply on Official Portal
                          </a>
                          {job.missingSkills.length > 0 && (
                            <Link to="/study-plan" className="btn btn-secondary">
                              <BookOpen size={15} /> Close Missing Skills
                            </Link>
                          )}
                        </>
                      ) : (
                        <>
                          <span style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 600 }}>
                            Below 50% match — build missing skills first
                          </span>
                          <Link to="/study-plan" className="btn btn-primary">
                            <BookOpen size={15} /> Open Study Plan
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
            Manually Curated Top Recruiters ({recruiters.length})
          </h2>
          <p style={{ marginTop: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Direct official career portals only — SkillnaviX never scrapes LinkedIn or Naukri.
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '0.9rem'
            }}
          >
            {recruiters.map((rec) => (
              <div key={rec.id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{rec.name}</strong>
                  <span className="badge badge-muted">{rec.industry}</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0.4rem 0' }}>
                  Eligible Years: {rec.eligibleYears.map((y) => `Y${y}`).join(', ')}
                </div>
                <div className="phase4-chip-list" style={{ marginBottom: '0.75rem' }}>
                  {rec.defaultSkills.map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
                <a
                  href={rec.careersUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-full"
                >
                  <ExternalLink size={14} /> Official Careers Page
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
