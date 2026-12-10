import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Upload,
  Github,
  ShieldCheck,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function ResumeAnalyzerPage() {
  const { user, setUser } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [companyOptIn, setCompanyOptIn] = useState(Boolean(user?.companyOptIn));
  const [submitting, setSubmitting] = useState(false);
  const [savingOptIn, setSavingOptIn] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [resData, reqData] = await Promise.all([
        api.get('/resume'),
        api.get('/company/my-requests')
      ]);
      setResumes(resData.resumes || []);
      setSkills(resData.skills || []);
      setRequests(reqData.requests || []);
    } catch (err) {
      setError(err.message || 'Unable to load resume analyzer data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCompanyOptIn(Boolean(user?.companyOptIn));
  }, [user?.companyOptIn]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleAnalyze(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!consentGiven) {
      setError('Please confirm consent before uploading and analyzing your resume.');
      return;
    }
    if (!selectedFile && !resumeText.trim()) {
      setError('Upload a resume file (.pdf, .docx, .txt) or paste your resume text.');
      return;
    }

    setSubmitting(true);
    try {
      let payload = {
        consentGiven: true,
        githubUsername: githubUsername.trim() || null
      };
      if (selectedFile) {
        const base64 = await fileToBase64(selectedFile);
        payload = {
          ...payload,
          filename: selectedFile.name,
          mimeType: selectedFile.type || 'application/octet-stream',
          fileBase64: base64
        };
      } else {
        payload = {
          ...payload,
          filename: 'pasted-resume.txt',
          mimeType: 'text/plain',
          resumeText: resumeText.trim()
        };
      }

      const res = await api.post('/resume/analyze', payload);
      setNotice(
        `Encrypted & analyzed "${res.resume.filename}" (${res.resume.extractedSkills.length} canonical skill(s) extracted). ${res.github?.note || ''} Pre-filled skills stay UNVERIFIED until you pass a SkillnaviX test.`
      );
      setSelectedFile(null);
      setResumeText('');
      await loadData();
    } catch (err) {
      setError(err.message || 'Resume analysis failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(resumeId) {
    setError('');
    setNotice('');
    try {
      const res = await api.delete(`/resume/${resumeId}`);
      setNotice(
        `Encrypted resume permanently deleted${res.clearedUnverifiedCount ? ` (${res.clearedUnverifiedCount} unverified pre-filled skill(s) cleared)` : ''}.`
      );
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not delete resume.');
    }
  }

  async function handleSaveCompanyOptIn(nextValue) {
    setSavingOptIn(true);
    setError('');
    setNotice('');
    try {
      const res = await api.patch('/auth/profile', { companyOptIn: nextValue });
      setCompanyOptIn(nextValue);
      if (res.user) setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
      setNotice(
        nextValue
          ? 'Opted in to Company Portal discovery (verified test scores only; contact stays private until you approve).'
          : 'Opted out of Company Portal discovery.'
      );
    } catch (err) {
      setError(err.message || 'Could not update Company Portal opt-in.');
    } finally {
      setSavingOptIn(false);
    }
  }

  async function handleRespondRequest(requestId, decision) {
    setError('');
    setNotice('');
    try {
      const res = await api.post(`/company/requests/${requestId}/respond`, { decision });
      setNotice(res.message);
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not respond to contact request.');
    }
  }

  const unverifiedSkills = skills.filter((s) => s.score > 0 && !s.isVerified);
  const verifiedSkills = skills.filter((s) => s.score > 0 && s.isVerified);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 5 · Encrypted Resume &amp; GitHub Analyzer</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Resume &amp; GitHub Analyzer
          </h1>
          <p className="page-subtitle">
            Upload your resume and optional public GitHub username to extract canonical skills and pre-fill
            unverified skill estimates. Files are AES-256-GCM encrypted and deletable anytime.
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
        {/* Upload & Analyze Form */}
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Upload size={18} /> Upload Resume &amp; GitHub Profile
          </h2>
          <form onSubmit={handleAnalyze}>
            <div className="form-group">
              <label className="form-label" htmlFor="resume-file">
                Resume File (.pdf, .docx, .txt, .md — max 2 MB)
              </label>
              <input
                id="resume-file"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="input"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="resume-text">
                Or Paste Resume Text (Optional if file uploaded)
              </label>
              <textarea
                id="resume-text"
                className="input"
                rows={4}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your skills, projects, and experience (e.g. Python, JS/ES6, PostgreSQL, DSA, Pytest)..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="github-user">
                <Github size={14} style={{ verticalAlign: 'middle' }} /> Public GitHub Username (Optional)
              </label>
              <input
                id="github-user"
                className="input"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="e.g. octocat"
              />
              <div className="form-hint">Reads only public repositories via the official GitHub API.</div>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                />
                <span>
                  I consent to SkillnaviX analyzing my uploaded resume and optional public GitHub repos,
                  storing the file encrypted (AES-256-GCM), and pre-filling unverified skill scores.
                </span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <Lock size={15} />
              {submitting ? 'Encrypting & Analyzing...' : 'Encrypt & Analyze Resume'}
            </button>
          </form>
        </section>

        {/* Skill Verification Summary + Company Opt-In */}
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ShieldCheck size={18} /> Skill Verification &amp; Company Portal Privacy
          </h2>

          <div style={{ marginBottom: '1rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>Test-Verified Skills ({verifiedSkills.length})</strong>
            <div className="phase4-chip-list" style={{ marginTop: '0.35rem' }}>
              {verifiedSkills.length === 0 ? (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  None verified yet — pass a chapter or aptitude test to verify skills.
                </span>
              ) : (
                verifiedSkills.map((sk) => (
                  <span key={`v-${sk.skillId}`} className="skill-chip skill-chip-matched">
                    ✓ Verified: {sk.name} ({sk.score}%)
                  </span>
                ))
              )}
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <strong style={{ fontSize: '0.9rem' }}>
              Unverified Pre-Filled Skills ({unverifiedSkills.length})
            </strong>
            <div className="phase4-chip-list" style={{ marginTop: '0.35rem' }}>
              {unverifiedSkills.length === 0 ? (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  No unverified skills pending.
                </span>
              ) : (
                unverifiedSkills.map((sk) => (
                  <span key={`u-${sk.skillId}`} className="skill-chip skill-chip-missing">
                    Unverified: {sk.name} ({sk.score}%)
                  </span>
                ))
              )}
            </div>
            {unverifiedSkills.length > 0 && (
              <div style={{ marginTop: '0.6rem' }}>
                <Link to="/roadmap" className="btn btn-secondary">
                  Take Chapter Tests to Verify Skills
                </Link>
              </div>
            )}
          </div>

          <div
            style={{
              padding: '0.9rem',
              borderRadius: '10px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={companyOptIn}
                disabled={savingOptIn}
                onChange={(e) => handleSaveCompanyOptIn(e.target.checked)}
              />
              <span style={{ fontSize: '0.88rem' }}>
                <strong>Opt in to Company Portal discovery:</strong> Let verified companies find me by my{' '}
                <strong>test-verified skills only</strong>. My contact details stay hidden unless I approve a
                request.
              </span>
            </label>
          </div>
        </section>
      </div>

      {/* Stored Encrypted Resumes */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <FileText size={18} /> Stored Encrypted Resumes ({resumes.length})
        </h2>
        {loading ? (
          <div>Loading...</div>
        ) : resumes.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            No encrypted resume files stored yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {resumes.map((r) => (
              <div key={r.id} className="chapter-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{r.filename}</strong>
                    <span className="badge badge-success">
                      <Lock size={11} /> AES-256-GCM Encrypted
                    </span>
                    {r.githubUsername && (
                      <span className="badge badge-primary">GitHub: @{r.githubUsername}</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {(r.fileSizeBytes / 1024).toFixed(1)} KB · Uploaded {new Date(r.createdAt).toLocaleString()}
                  </div>
                  <div className="phase4-chip-list" style={{ marginTop: '0.4rem' }}>
                    {(r.extractedSkills || []).map((sk) => (
                      <span
                        key={`${r.id}-${sk.skillId}`}
                        className={`skill-chip ${sk.isVerified ? 'skill-chip-matched' : ''}`}
                      >
                        {sk.name} ({sk.isVerified ? 'Verified' : 'Unverified'})
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleDelete(r.id)}
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 size={15} /> Delete File
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Incoming Company Contact Requests */}
      {requests.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
            Incoming Company Contact Requests ({requests.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {requests.map((req) => (
              <div key={req.id} className="chapter-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <strong>{req.companyName}</strong> — {req.roleTitle}{' '}
                  <span
                    className={`badge ${
                      req.status === 'approved'
                        ? 'badge-success'
                        : req.status === 'declined'
                          ? 'badge-danger'
                          : 'badge-warning'
                    }`}
                  >
                    {req.status}
                  </span>
                  {req.message && (
                    <div style={{ fontSize: '0.87rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {req.message}
                    </div>
                  )}
                </div>
                {req.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleRespondRequest(req.id, 'approved')}
                    >
                      Approve &amp; Share Contact
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleRespondRequest(req.id, 'declined')}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
