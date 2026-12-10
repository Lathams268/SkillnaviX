import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileWarning, ShieldCheck, AlertTriangle, AlertCircle, Send } from 'lucide-react';
import { api } from '../api.js';

export function FailureReviewPage() {
  const [reviews, setReviews] = useState([]);
  const [companyName, setCompanyName] = useState('');
  const [roleName, setRoleName] = useState('');
  const [questionsAsked, setQuestionsAsked] = useState('');
  const [studentAnswers, setStudentAnswers] = useState('');
  const [notes, setNotes] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/interviews/failures')
      .then((res) => {
        if (active) setReviews(res.reviews || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load failure reviews.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!consentGiven) {
      setError('Please provide consent before submitting your interview log.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/interviews/failures', {
        companyName: companyName.trim(),
        roleName: roleName.trim(),
        questionsAsked: questionsAsked.trim(),
        studentAnswers: studentAnswers.trim(),
        notes: notes.trim(),
        consentGiven: true
      });
      setReviews((prev) => [res.review, ...prev]);
      setCompanyName('');
      setRoleName('');
      setQuestionsAsked('');
      setStudentAnswers('');
      setNotes('');
    } catch (err) {
      setError(err.message || 'Could not generate failure review right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Real Interview Failure Review &amp; Fix Plan</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Log a Failed Interview &amp; Get a Fix Plan
          </h1>
          <p className="page-subtitle">
            Compares your reported questions and answers with company skill needs and your Phase 2 scores. Results are explicitly marked as estimates based on what you reported.
          </p>
        </div>
        <Link to="/interviews" className="btn btn-secondary">
          Back to AI Interviews
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-two-col">
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <FileWarning size={18} color="#d97706" /> Log Real Interview Details
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="fail-company">Company</label>
              <input
                id="fail-company"
                className="input"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Razorpay"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fail-role">Role</label>
              <input
                id="fail-role"
                className="input"
                required
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="e.g. Backend Engineer"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fail-qs">Questions Asked</label>
              <textarea
                id="fail-qs"
                className="input"
                rows={3}
                required
                value={questionsAsked}
                onChange={(e) => setQuestionsAsked(e.target.value)}
                placeholder="List the technical or coding questions asked..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fail-ans">Your Answers &amp; Where You Struggled</label>
              <textarea
                id="fail-ans"
                className="input"
                rows={3}
                required
                value={studentAnswers}
                onChange={(e) => setStudentAnswers(e.target.value)}
                placeholder="Summarize what you answered and what you missed..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fail-notes">Additional Notes (Optional)</label>
              <input
                id="fail-notes"
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Round name, feedback received, etc."
              />
            </div>

            <div className="alert alert-info" style={{ fontSize: '0.86rem' }}>
              <ShieldCheck size={18} style={{ flexShrink: 0 }} />
              <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  style={{ marginTop: '3px' }}
                />
                <span>
                  I consent to encrypting and analyzing my reported interview notes with AI.
                </span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <Send size={15} />
              {submitting ? 'Generating Fix Plan...' : 'Analyze Failure & Generate Fix Plan'}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Saved Failure Reviews &amp; Fix Plans</h2>
          {loading ? (
            <div>Loading saved reviews...</div>
          ) : reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              No failure reviews logged yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {reviews.map((rev) => (
                <div key={rev.id} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <strong>{rev.companyName} — {rev.roleName}</strong>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-info">{rev.estimateLabel}</span>
                      {rev.isDemoMode && (
                        <span className="badge badge-warning">
                          <AlertTriangle size={12} /> {rev.modeLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: '0.65rem', fontSize: '0.9rem' }}>
                    <strong>Weak Areas:</strong>
                    <ul style={{ margin: '0.35rem 0 0.65rem', paddingLeft: '1.2rem' }}>
                      {(rev.weakAreas || []).map((w, i) => (
                        <li key={i}>
                          <strong>{w.skillName}</strong>
                          {typeof w.studentScore === 'number' ? ` (${w.studentScore}/100)` : ''}: {w.reason}
                        </li>
                      ))}
                    </ul>

                    <strong>Fix Plan:</strong>
                    <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem' }}>
                      {(rev.fixPlan || []).map((f, i) => (
                        <li key={i}>
                          <span className="badge badge-muted" style={{ marginRight: '0.4rem' }}>{f.priority}</span>
                          {f.step}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ marginTop: '0.7rem' }}>
                    <Link to="/study-plan" style={{ fontSize: '0.88rem' }}>Open Study Plan →</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
