import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle
} from 'lucide-react';
import { api } from '../api.js';
import { MarkdownNoteView } from '../components/MarkdownNoteView.jsx';

export function NotesReviewPage() {
  const [data, setData] = useState(null);
  const [statusFilter, setStatusFilter] = useState('draft');
  const [selectedNote, setSelectedNote] = useState(null);
  const [editMarkdown, setEditMarkdown] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [generatingKey, setGeneratingKey] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadReviewQueue = useCallback(async () => {
    setError('');
    try {
      const qs = statusFilter ? `?status=${statusFilter}` : '';
      const res = await api.get(`/notes/review${qs}`);
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load study notes review queue.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadReviewQueue();
  }, [loadReviewQueue]);

  function openNote(note) {
    setSelectedNote(note);
    setEditMarkdown(note.contentMarkdown || '');
    setReviewNotes(note.reviewNotes || '');
    setNotice('');
    setError('');
  }

  async function handleGenerate(topicKey) {
    setError('');
    setNotice('');
    setGeneratingKey(topicKey || 'batch');
    try {
      const res = await api.post('/notes/generate', topicKey ? { topicKey } : { limit: 1 });
      setNotice(res.message || 'Generated draft study note.');
      await loadReviewQueue();
    } catch (err) {
      setError(err.message);
    } finally {
      setGeneratingKey('');
    }
  }

  async function handleReviewDecision(decision) {
    if (!selectedNote) return;
    setError('');
    setNotice('');
    setSavingReview(true);
    try {
      const res = await api.patch(`/notes/${selectedNote.id}/review`, {
        status: decision,
        reviewNotes: reviewNotes.trim(),
        contentMarkdown: editMarkdown
      });
      setNotice(res.message);
      setSelectedNote(res.note);
      await loadReviewQueue();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingReview(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">AI Study Notes · Draft Review Gate</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Study Notes Review &amp; Approval
          </h1>
          <p className="page-subtitle">
            Notes generated via Gemini are saved as <strong>draft</strong> in PostgreSQL and verified for
            structure and runnable code. Students see a note only after it is approved here.
          </p>
        </div>

        {(data?.pendingTopics?.length || 0) > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={Boolean(generatingKey)}
            onClick={() => handleGenerate(null)}
          >
            <Sparkles size={16} />
            {generatingKey === 'batch' ? 'Generating Next Draft...' : 'Generate Next Missing Draft'}
          </button>
        )}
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

      {/* Summary KPIs */}
      {data?.summary && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '0.85rem',
            marginBottom: '1.25rem'
          }}
        >
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Topics</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800 }}>{data.summary.totalTopics}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Drafts Awaiting Review</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--warning)' }}>
              {data.summary.draftCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Approved (Live)</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--success)' }}>
              {data.summary.approvedCount}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Pending Generation</div>
            <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--primary)' }}>
              {data.summary.pendingTopicsCount}
            </div>
          </div>
        </div>
      )}

      {/* Sections with NO topics yet */}
      {(data?.sectionsWithoutTopics?.length || 0) > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Sections with no topics yet ({data.sectionsWithoutTopics.length}):</strong>{' '}
            {data.sectionsWithoutTopics.map((s) => `${s.name} (${s.sectionType})`).join(', ')}.
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="tab-bar">
        {[
          { key: 'draft', label: `Drafts (${data?.summary?.draftCount ?? 0})` },
          { key: 'approved', label: `Approved (${data?.summary?.approvedCount ?? 0})` },
          { key: 'rejected', label: `Rejected (${data?.summary?.rejectedCount ?? 0})` },
          { key: '', label: 'All Saved Notes' }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab-btn ${statusFilter === t.key ? 'active' : ''}`}
            onClick={() => setStatusFilter(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card">Loading study notes...</div>
      ) : (
        <div className="dashboard-two-col">
          {/* Left: Queue & Pending */}
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <FileText size={18} /> Saved Notes ({data?.notes?.length || 0})
            </h2>
            {!data?.notes?.length ? (
              <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
                No notes in this filter yet. Run <code>npm --prefix server run generate:notes</code> or
                click Generate below.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
                {data.notes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openNote(n)}
                    style={{
                      textAlign: 'left',
                      padding: '0.8rem',
                      borderRadius: '10px',
                      border:
                        selectedNote?.id === n.id
                          ? '2px solid var(--primary)'
                          : '1px solid var(--border)',
                      background: selectedNote?.id === n.id ? 'var(--primary-soft)' : '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{n.topicTitle}</strong>
                      <span
                        className={`badge ${
                          n.status === 'approved'
                            ? 'badge-success'
                            : n.status === 'rejected'
                              ? 'badge-danger'
                              : 'badge-warning'
                        }`}
                      >
                        {n.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {n.sectionType} · {n.sourceType === 'handwritten' ? 'hand-written' : n.modelName} · Checks:{' '}
                      {n.verificationReport?.passed ? 'PASS' : 'Review needed'}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {(data?.pendingTopics?.length || 0) > 0 && (
              <>
                <h3 style={{ fontSize: '0.96rem', marginBottom: '0.5rem' }}>
                  Pending Topics ({data.pendingTopics.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '260px', overflowY: 'auto' }}>
                  {data.pendingTopics.map((t) => (
                    <div key={t.topicKey} className="chapter-row" style={{ padding: '0.6rem 0.75rem' }}>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: '0.88rem' }}>{t.topicTitle}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {t.domainName} · {t.topicKey}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={Boolean(generatingKey)}
                        onClick={() => handleGenerate(t.topicKey)}
                      >
                        {generatingKey === t.topicKey ? 'Generating...' : 'Generate'}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Right: Preview, Verification & Approve/Reject */}
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Note Inspector &amp; Approval</h2>
            {!selectedNote ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Select a saved study note on the left to inspect its verification report, edit Markdown if
                needed, and approve or reject it for students.
              </p>
            ) : (
              <>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                  <span className="badge badge-primary">{selectedNote.sectionType}</span>
                  <span className="badge badge-muted">Model: {selectedNote.modelName}</span>
                  <span
                    className={`badge ${selectedNote.verificationReport?.passed ? 'badge-success' : 'badge-warning'}`}
                  >
                    {selectedNote.verificationReport?.passed
                      ? 'Automated Checks Passed'
                      : 'Check Missing Sections / Code'}
                  </span>
                  <span className="badge badge-muted">
                    Code Verified: {selectedNote.verificationReport?.codeBlocksPassed || 0}/
                    {selectedNote.verificationReport?.codeBlocksChecked || 0}
                  </span>
                  <span className="badge badge-muted">
                    Practice Qs: {selectedNote.verificationReport?.practiceCount || 0}
                  </span>
                </div>

                <div
                  style={{
                    maxHeight: '340px',
                    overflowY: 'auto',
                    padding: '0.85rem',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    background: 'var(--surface-muted)',
                    marginBottom: '1rem'
                  }}
                >
                  <MarkdownNoteView markdown={editMarkdown} showToc={false} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="note-md-edit">
                    Edit Markdown Before Approval (Optional)
                  </label>
                  <textarea
                    id="note-md-edit"
                    className="input"
                    rows={5}
                    value={editMarkdown}
                    onChange={(e) => setEditMarkdown(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="note-review-comment">
                    Reviewer Notes (Optional)
                  </label>
                  <input
                    id="note-review-comment"
                    className="input"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="e.g. Verified code outputs and aptitude formulas"
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={savingReview}
                    onClick={() => handleReviewDecision('approved')}
                  >
                    <CheckCircle2 size={15} /> Approve for Students
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={savingReview}
                    onClick={() => handleReviewDecision('rejected')}
                    style={{ color: 'var(--danger)' }}
                  >
                    <XCircle size={15} /> Reject Draft
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
