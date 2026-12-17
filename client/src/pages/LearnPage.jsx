import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  PlayCircle,
  ShieldAlert,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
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

export function LearnPage() {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [activeAttemptId, setActiveAttemptId] = useState(null);
  const [videoLang, setVideoLang] = useState(() => {
    try {
      return localStorage.getItem('sx_video_lang') || 'en';
    } catch {
      return 'en';
    }
  });
  const [videoData, setVideoData] = useState({
    videos: [],
    loading: true,
    fromCache: false,
    notice: null
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/chapters/${chapterId}`)
      .then((data) => {
        if (active) setChapter(data.chapter);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load chapter.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [chapterId]);

  useEffect(() => {
    if (!chapter) return undefined;
    let active = true;
    setVideoData((prev) => ({ ...prev, loading: true, notice: null }));
    api
      .get(`/chapters/${chapterId}/videos?lang=${encodeURIComponent(videoLang)}`)
      .then((res) => {
        if (!active) return;
        setVideoData({
          videos: res.videos || [],
          loading: false,
          fromCache: Boolean(res.fromCache),
          notice: res.notice || null
        });
      })
      .catch(() => {
        if (!active) return;
        setVideoData({
          videos: (chapter.youtubeReferences || []).map((v) => ({
            title: v.title,
            channel: v.channel,
            url: v.url,
            duration: v.duration,
            source: 'saved_curated'
          })),
          loading: false,
          fromCache: false,
          notice: 'Could not refresh YouTube results right now. Showing saved video references.'
        });
      });
    return () => {
      active = false;
    };
  }, [chapterId, chapter, videoLang]);

  function handleLanguageChange(nextLang) {
    setVideoLang(nextLang);
    try {
      localStorage.setItem('sx_video_lang', nextLang);
    } catch {
      // Ignore storage errors
    }
  }

  async function handleStartTest() {
    setError('');
    setActiveAttemptId(null);
    setStarting(true);
    try {
      const data = await api.post(`/tests/chapters/${chapterId}/start`, {});
      navigate(`/test/${data.attempt.id}`, { state: data });
    } catch (err) {
      if (err.code === 'ACTIVE_TEST_SESSION_EXISTS' && err.data?.activeAttemptId) {
        setActiveAttemptId(err.data.activeAttemptId);
      }
      setError(err.message || 'Could not start chapter test.');
    } finally {
      setStarting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading chapter resources...</div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Chapter unavailable.'}</span>
        </div>
        <Link to="/roadmap" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Roadmap
        </Link>
      </div>
    );
  }

  const { testConfig, progress } = chapter;

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/roadmap" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to {chapter.subjectName} Roadmap
        </Link>
      </div>

      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            {chapter.levelName} · Chapter {chapter.chapterOrder}
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            {chapter.title}
          </h1>
          <p className="page-subtitle">{chapter.summary}</p>
        </div>
        {progress.isPassed && (
          <span className="badge badge-success" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
            <CheckCircle2 size={16} /> Passed (Best: {progress.bestScore}%)
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <div>
            <div>{error}</div>
            {activeAttemptId && (
              <div style={{ marginTop: '0.45rem' }}>
                <Link to={`/test/${activeAttemptId}`} className="btn btn-primary">
                  Resume Active Test Session
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Real YouTube Data API v3 Videos (Language-Selectable & DB Cached) */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
            marginBottom: '0.85rem'
          }}
        >
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.15rem' }}>
            <PlayCircle size={20} color="#2563eb" /> YouTube Video Lessons
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <label
              htmlFor="chapter-video-lang"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}
            >
              <Globe size={15} /> Language:
            </label>
            <select
              id="chapter-video-lang"
              className="select"
              style={{ width: 'auto', padding: '0.38rem 0.7rem', fontSize: '0.86rem' }}
              value={videoLang}
              onChange={(e) => handleLanguageChange(e.target.value)}
            >
              {VIDEO_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            {videoData.fromCache && !videoData.loading && (
              <span className="badge badge-muted">Cached</span>
            )}
          </div>
        </div>

        {videoData.notice && (
          <div className="alert alert-warning" style={{ marginBottom: '0.85rem' }}>
            <AlertCircle size={17} />
            <span>{videoData.notice}</span>
          </div>
        )}

        {videoData.loading ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Loading YouTube videos in {VIDEO_LANGUAGES.find((l) => l.code === videoLang)?.label || 'English'}...
          </p>
        ) : (
          <div className="yt-grid">
            {(videoData.videos.length > 0 ? videoData.videos : chapter.youtubeReferences || []).map((ref, idx) => (
              <div key={ref.videoId || idx} className="yt-card">
                <div>
                  {ref.thumbnailUrl && (
                    <a href={ref.url} target="_blank" rel="noopener noreferrer" className="yt-thumb-link">
                      <img
                        src={ref.thumbnailUrl}
                        alt={ref.title}
                        className="yt-thumb"
                        loading="lazy"
                      />
                    </a>
                  )}
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                    <span className="badge badge-muted">
                      {ref.source === 'youtube_api' ? 'YouTube' : ref.duration || 'Saved Video'}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: '0.45rem', fontSize: '0.94rem' }}>{ref.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: '0.2rem' }}>
                    Channel: {ref.channel}
                  </div>
                </div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  Watch on YouTube <ExternalLink size={15} />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Chapter Notes */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.15rem' }}>
            <FileText size={20} color="#356081" /> Study Notes — {chapter.topic}
          </h2>
          {chapter.approvedStudyNote && (
            <span className="badge badge-success">
              {chapter.approvedStudyNote.sourceType === 'handwritten'
                ? 'Hand-Written Full Lesson'
                : 'Reviewed & Approved Lesson'}
            </span>
          )}
        </div>
        <MarkdownNoteView markdown={chapter.notesMarkdown} />
      </section>

      {/* Chapter Test Gate CTA */}
      <section className="card" style={{ borderColor: '#bfdbfe' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Chapter Test Gate</h2>
            <p style={{ color: 'var(--text-muted)', margin: '0.35rem 0 0.75rem', fontSize: '0.92rem' }}>
              Score at least <strong>{testConfig.passPercentage}%</strong> to unlock the next chapter or level. If you do not pass, revise the notes and retry.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.86rem' }}>
              <span className="badge badge-primary">
                {testConfig.questionCount} Random Questions
              </span>
              <span className="badge badge-primary">
                <Clock size={13} /> {Math.round(testConfig.timeLimitSeconds / 60)} Minute Timer
              </span>
              <span className={`badge ${progress.attemptsRemaining > 0 ? 'badge-warning' : 'badge-danger'}`}>
                Attempts Remaining: {progress.attemptsRemaining} / {testConfig.maxAttempts}
              </span>
            </div>
            <div className="alert alert-warning" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
              <ShieldAlert size={18} />
              <span>
                <strong>Test Security Rules:</strong> Screenshots are not allowed, tab switching &amp; window blur are logged, copy/paste &amp; right-click are disabled, and only one active session is allowed.
              </span>
            </div>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.85rem 1.4rem', fontSize: '1rem' }}
              disabled={starting || progress.attemptsRemaining <= 0}
              onClick={handleStartTest}
            >
              {starting
                ? 'Preparing Questions...'
                : progress.attemptsRemaining <= 0
                  ? 'Attempt Limit Reached'
                  : 'Start Chapter Test'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
