import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Calculator,
  Lock,
  Unlock,
  ShieldAlert,
  Clock,
  AlertCircle,
  BookOpen,
  Sparkles,
  PlayCircle,
  ExternalLink,
  Globe
} from 'lucide-react';
import { api } from '../api.js';
import { MarkdownNoteView } from '../components/MarkdownNoteView.jsx';

const VIDEO_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' }
];

const AI_APTITUDE_TOPICS = [
  'All Engineering Maths Topics',
  'Linear Algebra',
  'Probability',
  'Calculus',
  'Discrete Mathematics',
  'Combinatorics',
  'Number Theory',
  'Series & Sequences',
  'Logarithms',
  'Matrices',
  'Vectors'
];

export function AptitudePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [roadmap, setRoadmap] = useState(null);
  const [history, setHistory] = useState([]);
  const [aptitudeNotes, setAptitudeNotes] = useState([]);
  const [openNoteId, setOpenNoteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [startingAi, setStartingAi] = useState(false);
  const [aiCount, setAiCount] = useState(6);
  const [aiMinutes, setAiMinutes] = useState(10);
  const [aiTopic, setAiTopic] = useState('All Engineering Maths Topics');
  const [videoLang, setVideoLang] = useState(() => {
    try {
      return localStorage.getItem('sx_video_lang') || 'en';
    } catch {
      return 'en';
    }
  });
  const [noteVideos, setNoteVideos] = useState({ videos: [], loading: false, notice: null, fromCache: false });
  const [error, setError] = useState('');
  const [activeAttemptId, setActiveAttemptId] = useState(null);

  const topicSlugParam = new URLSearchParams(location.search).get('topic');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/roadmap').catch(() => ({ roadmap: null })),
      api.get('/tests/history').catch(() => ({ attempts: [] })),
      api.get('/notes/aptitude').catch(() => ({ notes: [] }))
    ])
      .then(([rmData, histData, notesData]) => {
        if (!active) return;
        setRoadmap(rmData.roadmap);
        setHistory((histData.attempts || []).filter((a) => a.testType === 'aptitude'));
        const loadedNotes = notesData.notes || [];
        setAptitudeNotes(loadedNotes);
        if (topicSlugParam) {
          const target = loadedNotes.find(
            (n) => n.topicKey === `aptitude:${topicSlugParam}`
          );
          if (target) setOpenNoteId(target.id);
        } else if (loadedNotes.length > 0 && !openNoteId) {
          setOpenNoteId(loadedNotes[0].id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Unable to load Maths Aptitude details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, topicSlugParam]);

  useEffect(() => {
    if (!topicSlugParam || aptitudeNotes.length === 0) return;
    const target = aptitudeNotes.find((n) => n.topicKey === `aptitude:${topicSlugParam}`);
    if (target) {
      setOpenNoteId(target.id);
      const el = document.getElementById(`aptitude-note-${target.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [topicSlugParam, aptitudeNotes]);

  useEffect(() => {
    const openNote = aptitudeNotes.find((n) => n.id === openNoteId);
    if (!openNote) return undefined;
    let active = true;
    setNoteVideos({ videos: [], loading: true, notice: null, fromCache: false });
    const qs = new URLSearchParams({
      topicKey: openNote.topicKey,
      title: openNote.topicTitle,
      lang: videoLang
    });
    api
      .get(`/notes/videos?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setNoteVideos({
          videos: res.videos || [],
          loading: false,
          notice: res.notice || null,
          fromCache: Boolean(res.fromCache)
        });
      })
      .catch(() => {
        if (!active) return;
        setNoteVideos({
          videos: [],
          loading: false,
          notice: 'Unable to load YouTube videos right now.',
          fromCache: false
        });
      });
    return () => {
      active = false;
    };
  }, [openNoteId, aptitudeNotes, videoLang]);

  function handleVideoLangChange(nextLang) {
    setVideoLang(nextLang);
    try {
      localStorage.setItem('sx_video_lang', nextLang);
    } catch {
      // ignore
    }
  }

  async function handleStartAiAptitude() {
    setError('');
    setActiveAttemptId(null);
    setStartingAi(true);
    try {
      const payload = {
        count: aiCount,
        timeLimitSeconds: aiMinutes * 60,
        ...(aiTopic !== 'All Engineering Maths Topics' ? { topics: [aiTopic] } : {}),
        ...(roadmap?.subject?.id ? { subjectId: roadmap.subject.id } : {})
      };
      const data = await api.post('/tests/aptitude/ai-start', payload);
      navigate(`/test/${data.attempt.id}`, { state: data });
    } catch (err) {
      if (err.code === 'ACTIVE_TEST_SESSION_EXISTS' && err.data?.activeAttemptId) {
        setActiveAttemptId(err.data.activeAttemptId);
      }
      setError(err.message || 'Unable to generate AI Aptitude test.');
    } finally {
      setStartingAi(false);
    }
  }

  async function handleStartAptitude() {
    setError('');
    setActiveAttemptId(null);
    setStarting(true);
    try {
      const data = await api.post('/tests/aptitude/start', {
        subjectId: roadmap.subject.id
      });
      navigate(`/test/${data.attempt.id}`, { state: data });
    } catch (err) {
      if (err.code === 'ACTIVE_TEST_SESSION_EXISTS' && err.data?.activeAttemptId) {
        setActiveAttemptId(err.data.activeAttemptId);
      }
      setError(err.message || 'Unable to start Maths Aptitude test.');
    } finally {
      setStarting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">Checking Maths Aptitude eligibility...</div>
      </div>
    );
  }

  const aptitudeGate = roadmap?.aptitudeGate || { isUnlocked: false };
  const progressSummary = roadmap?.progressSummary || { passedChapters: 0, totalChapters: 0 };
  const subject = roadmap?.subject || { name: 'your chosen track' };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Aptitude Course &amp; Final Assessment Gate</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Engineering Maths Aptitude
          </h1>
          <p className="page-subtitle">
            Study all 13 Engineering Maths Aptitude lessons (formulas, shortcuts &amp; solved problems) anytime. The timed gate test unlocks after completing {subject.name}.
          </p>
        </div>
        <Link to="/roadmap" className="btn btn-secondary">
          Back to Roadmap
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <div>
            <div>{error}</div>
            {activeAttemptId && (
              <div style={{ marginTop: '0.45rem' }}>
                <Link to={`/test/${activeAttemptId}`} className="btn btn-primary">
                  Resume Active Test
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Timed Gemini AI Aptitude Test */}
      <section className="card card-elevated" style={{ marginBottom: '1.25rem', borderColor: '#bfdbfe' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <Sparkles size={21} color="#2563eb" />
              <h2 style={{ margin: 0, fontSize: '1.22rem' }}>Timed AI Aptitude Test (Gemini)</h2>
              <span className="badge badge-primary">Server-Validated &amp; Scored</span>
            </div>
            <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 0.85rem', fontSize: '0.92rem' }}>
              Generates fresh aptitude MCQs on the server with Gemini API, validates every answer before saving to PostgreSQL, enforces a countdown timer, scores on the server, and shows step-by-step explanations. Falls back cleanly to saved verified questions if an API limit is hit.
            </p>
            <div className="phase4-filter-bar" style={{ gap: '0.65rem' }}>
              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Topic
                <select
                  className="select"
                  style={{ width: 'auto', marginLeft: '0.4rem' }}
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                >
                  {AI_APTITUDE_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Questions
                <select
                  className="select"
                  style={{ width: 'auto', marginLeft: '0.4rem' }}
                  value={aiCount}
                  onChange={(e) => setAiCount(Number(e.target.value))}
                >
                  <option value={5}>5 Questions</option>
                  <option value={6}>6 Questions</option>
                  <option value={8}>8 Questions</option>
                  <option value={10}>10 Questions</option>
                </select>
              </label>

              <label style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Timer
                <select
                  className="select"
                  style={{ width: 'auto', marginLeft: '0.4rem' }}
                  value={aiMinutes}
                  onChange={(e) => setAiMinutes(Number(e.target.value))}
                >
                  <option value={5}>5 Minutes</option>
                  <option value={10}>10 Minutes</option>
                  <option value={15}>15 Minutes</option>
                </select>
              </label>
            </div>
          </div>

          <div style={{ alignSelf: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.85rem 1.35rem', fontSize: '0.98rem' }}
              disabled={startingAi}
              onClick={handleStartAiAptitude}
            >
              <Sparkles size={16} />
              {startingAi ? 'Generating Validated Questions...' : 'Generate & Start Timed AI Test'}
            </button>
          </div>
        </div>
      </section>

      <div className="card card-elevated" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Calculator size={22} color={aptitudeGate.isUnlocked ? '#059669' : '#64748b'} />
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                {aptitudeGate.isUnlocked ? 'Aptitude Test Unlocked' : 'Aptitude Test Locked'}
              </h2>
              {aptitudeGate.isUnlocked ? (
                <span className="badge badge-success">
                  <Unlock size={13} /> Ready
                </span>
              ) : (
                <span className="badge badge-muted">
                  <Lock size={13} /> {progressSummary.passedChapters}/{progressSummary.totalChapters} Chapters Passed
                </span>
              )}
            </div>

            <p style={{ color: 'var(--text-muted)', marginTop: '0.6rem' }}>
              12 random engineering mathematics questions (Linear Algebra, Calculus, Probability, Discrete Maths) with a 15-minute timer. All scores are saved to your profile history.
            </p>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
              <span className="badge badge-primary">12 Random Questions</span>
              <span className="badge badge-primary">
                <Clock size={13} /> 15 Minute Timer
              </span>
              <span className="badge badge-primary">Pass Benchmark: 70%</span>
            </div>

            <div className="alert alert-warning" style={{ marginBottom: 0 }}>
              <ShieldAlert size={18} />
              <span>
                Same anti-cheat protections apply: no-screenshots notice, tab switch &amp; blur detection, disabled copy/paste/right-click, single active session, and mobile screenshot-blocking flag enabled.
              </span>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-success"
              style={{ padding: '0.85rem 1.4rem', fontSize: '1rem' }}
              disabled={!aptitudeGate.isUnlocked || starting}
              onClick={handleStartAptitude}
            >
              {starting
                ? 'Starting...'
                : aptitudeGate.isUnlocked
                  ? 'Start Maths Aptitude Test'
                  : 'Complete All Levels to Unlock'}
            </button>
          </div>
        </div>
      </div>

      {aptitudeNotes.length > 0 && (
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <BookOpen size={19} color="#356081" /> Approved Aptitude Study Notes (Formulas, Shortcuts &amp; Solved Problems)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {aptitudeNotes.map((note) => {
              const isOpen = openNoteId === note.id;
              return (
                <div
                  key={note.id}
                  id={`aptitude-note-${note.id}`}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    background: 'var(--surface-muted)',
                    scrollMarginTop: '84px'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenNoteId(isOpen ? null : note.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontFamily: 'inherit',
                      fontSize: '0.98rem',
                      fontWeight: 700,
                      color: 'var(--text)',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{note.topicTitle}</span>
                    <span className="badge badge-success">{isOpen ? 'Hide Note' : 'Read Note'}</span>
                  </button>
                  {isOpen && (
                    <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
                      <div
                        style={{
                          marginBottom: '1rem',
                          padding: '0.85rem',
                          borderRadius: '10px',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem' }}>
                            <PlayCircle size={16} color="#2563eb" /> YouTube Videos for {note.topicTitle}
                          </strong>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Globe size={14} color="var(--text-muted)" />
                            <select
                              className="select"
                              style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.82rem' }}
                              value={videoLang}
                              onChange={(e) => handleVideoLangChange(e.target.value)}
                            >
                              {VIDEO_LANGUAGES.map((l) => (
                                <option key={l.code} value={l.code}>
                                  {l.label}
                                </option>
                              ))}
                            </select>
                            {noteVideos.fromCache && !noteVideos.loading && (
                              <span className="badge badge-muted">Cached</span>
                            )}
                          </div>
                        </div>
                        {noteVideos.notice && (
                          <div className="alert alert-warning" style={{ marginBottom: '0.65rem', padding: '0.55rem 0.75rem', fontSize: '0.84rem' }}>
                            <AlertCircle size={15} />
                            <span>{noteVideos.notice}</span>
                          </div>
                        )}
                        {noteVideos.loading ? (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Loading YouTube videos...
                          </div>
                        ) : noteVideos.videos.length > 0 ? (
                          <div className="yt-grid">
                            {noteVideos.videos.map((v, vIdx) => (
                              <div key={v.videoId || vIdx} className="yt-card">
                                <div>
                                  {v.thumbnailUrl && (
                                    <a href={v.url} target="_blank" rel="noopener noreferrer" className="yt-thumb-link">
                                      <img src={v.thumbnailUrl} alt={v.title} className="yt-thumb" loading="lazy" />
                                    </a>
                                  )}
                                  <div style={{ fontWeight: 700, marginTop: '0.45rem', fontSize: '0.9rem' }}>{v.title}</div>
                                  <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.15rem' }}>
                                    {v.channel}
                                  </div>
                                </div>
                                <a href={v.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                                  Watch <ExternalLink size={14} />
                                </a>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                            No saved YouTube videos yet for this topic.
                          </div>
                        )}
                      </div>
                      <MarkdownNoteView markdown={note.contentMarkdown} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Saved Maths Aptitude Scores</h2>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No Maths Aptitude test attempts saved yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Status</th>
                  <th>Focus Alerts</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((att) => (
                  <tr key={att.id}>
                    <td>{new Date(att.attemptDate).toLocaleString()}</td>
                    <td>
                      <strong>{att.scorePercentage}%</strong>
                    </td>
                    <td>
                      {att.correctAnswers}/{att.totalQuestions}
                    </td>
                    <td>
                      {att.passed ? (
                        <span className="badge badge-success">Passed</span>
                      ) : (
                        <span className="badge badge-warning">Saved ({att.scorePercentage}%)</span>
                      )}
                    </td>
                    <td>{att.tabSwitchCount}</td>
                    <td>
                      <Link to={`/result/${att.id}`}>View Breakdown</Link>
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
