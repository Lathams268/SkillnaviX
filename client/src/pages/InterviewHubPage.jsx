import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  Play,
  History,
  FileWarning
} from 'lucide-react';
import { api } from '../api.js';

export function InterviewHubPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [runtime, setRuntime] = useState(null);
  const [usage, setUsage] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [levelCheck, setLevelCheck] = useState(null);
  const [consentGiven, setConsentGiven] = useState(false);
  const [loading, setLoading] = useState(true);
  const [checkingLevel, setCheckingLevel] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/interviews/companies'), api.get('/interviews/history')])
      .then(([compData, histData]) => {
        if (!active) return;
        const list = compData.companies || [];
        setCompanies(list);
        setRuntime(compData.runtime || null);
        setUsage(compData.usage || null);
        setHistory(histData.interviews || []);
        if (list.length > 0) {
          setSelectedCompanyId(String(list[0].id));
          if (list[0].roles?.length > 0) {
            setSelectedRoleId(String(list[0].roles[0].id));
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load AI interview catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadLevelCheck = useCallback(async (roleId) => {
    if (!roleId) {
      setLevelCheck(null);
      return;
    }
    setCheckingLevel(true);
    try {
      const data = await api.get(`/interviews/level-check?companyRoleId=${roleId}`);
      setLevelCheck(data);
    } catch (err) {
      setError(err.message || 'Level check failed.');
    } finally {
      setCheckingLevel(false);
    }
  }, []);

  useEffect(() => {
    if (selectedRoleId) {
      loadLevelCheck(selectedRoleId);
    }
  }, [selectedRoleId, loadLevelCheck]);

  const currentCompany = companies.find((c) => String(c.id) === selectedCompanyId);
  const roles = currentCompany?.roles || [];

  function handleCompanyChange(e) {
    const compId = e.target.value;
    setSelectedCompanyId(compId);
    const comp = companies.find((c) => String(c.id) === compId);
    const firstRoleId = comp?.roles?.[0]?.id ? String(comp.roles[0].id) : '';
    setSelectedRoleId(firstRoleId);
  }

  async function handleStartInterview(e) {
    e.preventDefault();
    setError('');
    if (!consentGiven) {
      setError('Please give consent to store and evaluate your text answers before starting.');
      return;
    }
    setStarting(true);
    try {
      const data = await api.post('/interviews/start', {
        companyRoleId: Number(selectedRoleId),
        consentGiven: true
      });
      navigate(`/interviews/${data.interview.id}`, { state: data.interview });
    } catch (err) {
      setError(err.message || 'Could not start AI mock interview.');
    } finally {
      setStarting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading curated recruiters and AI interview setup...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 3 · AI Core (Text-Only Mock Interview)</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            AI Mock Interview &amp; Level Check
          </h1>
          <p className="page-subtitle">
            Pick a curated sample company and role, check your Phase 2 skill readiness, and practice with structured rubric feedback.
          </p>
        </div>

        <Link to="/interviews/failures" className="btn btn-secondary">
          <FileWarning size={16} /> Log Failed Real Interview
        </Link>
      </div>

      {runtime?.isDemoMode && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} />
          <div>
            <strong>{runtime.modeLabel}</strong> — No live LLM API key is active, so deterministic sample practice scores and feedback are shown.
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-two-col" style={{ marginBottom: '1.5rem' }}>
        {/* 1. Company & Role Picker */}
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Briefcase size={18} color="#2563eb" /> 1. Pick Company &amp; Role
            </h2>
            {usage && (
              <span className="badge badge-muted">
                Daily Interviews Left: {usage.remainingToday} / {usage.dailyLimit}
              </span>
            )}
          </div>

          <form onSubmit={handleStartInterview}>
            <div className="form-group">
              <label className="form-label" htmlFor="company-select">
                Company (Curated Sample List · {companies.length} Recruiters)
              </label>
              <select
                id="company-select"
                className="select"
                value={selectedCompanyId}
                onChange={handleCompanyChange}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.industry}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="role-select">
                Target Role
              </label>
              <select
                id="role-select"
                className="select"
                value={selectedRoleId}
                onChange={(e) => setSelectedRoleId(e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
              {currentCompany?.description && (
                <div className="form-hint">{currentCompany.description}</div>
              )}
            </div>

            <div className="alert alert-info" style={{ fontSize: '0.88rem' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0 }} />
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  style={{ marginTop: '3px' }}
                />
                <span>
                  I consent to encrypting, storing, and evaluating my text answers with AI for interview feedback. (Text answers only — no audio is recorded or stored.)
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={starting || !selectedRoleId || (usage && usage.remainingToday <= 0)}
            >
              <Play size={16} />
              {starting
                ? 'Generating 5 Practice Questions...'
                : levelCheck && !levelCheck.levelCheckPassed
                  ? 'Continue to Mock Interview Anyway'
                  : 'Start 5-Question AI Mock Interview'}
            </button>
          </form>
        </section>

        {/* 2. Level Check */}
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>2. Phase 2 Level Check</h2>
          {checkingLevel ? (
            <div>Checking your Phase 2 skill scores...</div>
          ) : !levelCheck ? (
            <div style={{ color: 'var(--text-muted)' }}>Select a company and role to check readiness.</div>
          ) : (
            <>
              <div
                className={`alert ${levelCheck.levelCheckPassed ? 'alert-success' : 'alert-warning'}`}
              >
                <div style={{ flex: 1 }}>
                  <strong>
                    Avg Skill Score: {levelCheck.averageScore}% (Recommended: {levelCheck.minRequiredAvg}%)
                  </strong>
                  <div style={{ marginTop: '0.3rem', fontSize: '0.9rem' }}>
                    {levelCheck.recommendation}
                  </div>
                  {!levelCheck.levelCheckPassed && (
                    <div style={{ marginTop: '0.6rem' }}>
                      <Link to="/study-plan" className="btn btn-secondary">
                        Go to Study Plan First
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Required Skill</th>
                      <th>Your Score</th>
                      <th>Target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {levelCheck.skills.map((s) => (
                      <tr key={s.skillId}>
                        <td>{s.skillName}</td>
                        <td>
                          <strong style={{ color: s.studentScore < s.requiredScore ? '#dc2626' : '#059669' }}>
                            {s.studentScore}/100
                          </strong>
                        </td>
                        <td>{s.requiredScore}/100</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Saved Interview History */}
      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <History size={18} /> Saved Mock Interview History
        </h2>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No mock interviews saved yet. Start one above to get scored feedback and model answers.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Mode</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{new Date(h.submittedAt || h.createdAt).toLocaleString()}</td>
                    <td>{h.companyName}</td>
                    <td>{h.roleTitle}</td>
                    <td>
                      <span className={`badge ${h.isDemoMode ? 'badge-warning' : 'badge-success'}`}>
                        {h.modeLabel}
                      </span>
                    </td>
                    <td>
                      <strong>
                        {h.totalScore} / {h.maxScore}
                      </strong>
                    </td>
                    <td>{h.status}</td>
                    <td>
                      {h.status === 'submitted' ? (
                        <Link to={`/interviews/${h.id}/feedback`}>View Feedback</Link>
                      ) : (
                        <Link to={`/interviews/${h.id}`}>Resume</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
