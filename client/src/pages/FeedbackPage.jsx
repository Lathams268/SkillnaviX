import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Send, Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';

const CATEGORIES = [
  { value: 'ux', label: 'Usability / UI' },
  { value: 'content', label: 'Curriculum / Test Questions' },
  { value: 'bug', label: 'Bug / Issue Report' },
  { value: 'performance', label: 'Speed / Performance' },
  { value: 'feature', label: 'Feature Suggestion' }
];

export function FeedbackPage() {
  const [category, setCategory] = useState('ux');
  const [rating, setRating] = useState(5);
  const [pagePath, setPagePath] = useState('/dashboard');
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadMine = useCallback(async () => {
    try {
      const res = await api.get('/feedback/my');
      setHistory(res.feedback || []);
    } catch (err) {
      setError(err.message || 'Unable to load your feedback history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await api.post('/feedback', {
        category,
        rating,
        pagePath: pagePath.trim() || '/',
        message: message.trim()
      });
      setNotice(res.message || 'Thank you for your pilot feedback!');
      setMessage('');
      await loadMine();
    } catch (err) {
      setError(err.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 6 · Pilot Batch Feedback</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            In-App Pilot Feedback
          </h1>
          <p className="page-subtitle">
            Report issues, share suggestions, or rate your experience during the SkillnaviX pilot so we can
            fix bugs quickly before full campus rollout.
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

      <div className="dashboard-two-col">
        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <MessageCircle size={18} /> Share Your Feedback
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="fb-cat">Category</label>
              <select
                id="fb-cat"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Experience Rating ({rating}/5)</label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`tab-btn ${rating >= num ? 'active' : ''}`}
                    onClick={() => setRating(num)}
                    aria-label={`Rate ${num} out of 5`}
                  >
                    <Star size={14} style={{ verticalAlign: 'middle' }} /> {num}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-page">Screen / Feature</label>
              <input
                id="fb-page"
                className="input"
                value={pagePath}
                onChange={(e) => setPagePath(e.target.value)}
                placeholder="/roadmap, /interviews, /jobs, etc."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-msg">Details *</label>
              <textarea
                id="fb-msg"
                className="input"
                rows={4}
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What worked well or what issue did you hit?"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <Send size={15} />
              {submitting ? 'Submitting...' : 'Submit Pilot Feedback'}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
            Your Submitted Feedback ({history.length})
          </h2>
          {loading ? (
            <div>Loading...</div>
          ) : history.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              You haven&apos;t submitted any pilot feedback yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {history.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '0.8rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    background: 'var(--surface-muted)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{item.category}</span>
                    <span className="badge badge-warning">★ {item.rating}/5</span>
                    <span className="badge badge-muted">{item.status}</span>
                  </div>
                  <p style={{ margin: '0.45rem 0', fontSize: '0.9rem' }}>{item.message}</p>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {item.pagePath} · {new Date(item.createdAt).toLocaleString()}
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
