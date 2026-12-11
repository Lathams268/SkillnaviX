import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  PlayCircle
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function RoadmapPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const subjectSlugParam = new URLSearchParams(location.search).get('subject');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    async function loadRoadmap() {
      try {
        if (subjectSlugParam) {
          const subjData = await api.get('/subjects');
          const matched = (subjData.subjects || []).find((s) => s.slug === subjectSlugParam);
          if (matched) {
            const rmData = await api.get(`/roadmap?subjectId=${matched.id}`);
            if (active) {
              setRoadmap(rmData.roadmap);
              if (Number(user?.selectedSubjectId) !== Number(matched.id)) {
                setUser((prev) => (prev ? { ...prev, selectedSubjectId: matched.id } : prev));
              }
            }
            return;
          }
        }

        const rmData = await api.get('/roadmap');
        if (active) setRoadmap(rmData.roadmap);
      } catch (err) {
        if (!active) return;
        if (err.code === 'NO_SUBJECT_SELECTED') {
          // Auto-select Python if user has no course picked yet
          try {
            const subjData = await api.get('/subjects');
            const first = (subjData.subjects || []).find((s) => s.slug === 'python') || subjData.subjects?.[0];
            if (first) {
              const sel = await api.post('/subjects/select', { subjectId: first.id });
              if (active) {
                setUser((prev) => (prev ? { ...prev, selectedSubjectId: first.id } : prev));
                setRoadmap(sel.roadmap);
              }
              return;
            }
          } catch {
            navigate('/subjects', { replace: true });
            return;
          }
        }
        setError(err.message || 'Unable to load course roadmap.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRoadmap();
    return () => {
      active = false;
    };
  }, [subjectSlugParam, user?.selectedSubjectId, navigate, setUser]);

  const orderedTopics = useMemo(() => {
    if (!roadmap?.levels) return [];
    const list = [];
    for (const lvl of roadmap.levels) {
      for (const ch of lvl.chapters || []) {
        list.push({ ...ch, levelName: lvl.name, levelOrder: lvl.levelOrder });
      }
    }
    return list;
  }, [roadmap]);

  const activeTopic = useMemo(() => {
    return orderedTopics.find((t) => t.isUnlocked && !t.isPassed) || orderedTopics[0] || null;
  }, [orderedTopics]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading course roadmap...</div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Pick a course from the left sidebar to begin.'}</span>
        </div>
      </div>
    );
  }

  const { subject, progressSummary, levels, aptitudeGate } = roadmap;

  return (
    <div className="container">
      {/* Course Hero Header (domain switcher moved cleanly to the left sidebar) */}
      <div className="card card-elevated" style={{ marginBottom: '1.5rem' }}>
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <span className="badge badge-primary">
              {subject.category === 'core_subject' ? 'Core Subject Course' : 'Domain Course'} · Basic to Advanced
            </span>
            <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
              {subject.name}
            </h1>
            <p className="page-subtitle">{subject.description}</p>
          </div>
          {activeTopic && (
            <Link to={`/learn/${activeTopic.id}`} className="btn btn-primary">
              <BookOpen size={16} />
              {progressSummary.passedChapters > 0 ? 'Continue Lesson' : 'Start First Lesson'}
              <ArrowRight size={15} />
            </Link>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
            <span style={{ fontWeight: 700 }}>
              Course Progress ({progressSummary.passedChapters} / {progressSummary.totalChapters} chapters passed)
            </span>
            <strong style={{ color: 'var(--primary)' }}>{progressSummary.completionPercentage}%</strong>
          </div>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressSummary.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Levels: Basic -> Intermediate -> Advanced */}
      {orderedTopics.length === 0 ? (
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>{subject.name} chapters coming soon</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            Switch to any other course in the left sidebar to explore its full Basic-to-Advanced lessons and gate tests.
          </p>
        </div>
      ) : (
        levels.map((lvl) => (
          <section key={lvl.id} className="level-section">
            <div className="level-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                  Level {lvl.levelOrder}: {lvl.name}
                </h2>
                <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {lvl.description}
                </p>
              </div>
              <span className="badge badge-muted">
                {(lvl.chapters || []).filter((c) => c.isPassed).length}/{(lvl.chapters || []).length} Passed
              </span>
            </div>

            <div className="chapter-list">
              {(lvl.chapters || []).map((ch) => {
                const videos = Array.isArray(ch.youtubeReferences) ? ch.youtubeReferences : [];
                return (
                  <div
                    key={ch.id}
                    className={`chapter-row ${!ch.isUnlocked ? 'locked' : ''}`}
                  >
                    <div style={{ flex: 1, minWidth: '240px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.02rem' }}>
                          {ch.chapterOrder}. {ch.title}
                        </strong>
                        {ch.isPassed ? (
                          <span className="badge badge-success">
                            <CheckCircle2 size={13} /> Passed ({ch.bestScore}%)
                          </span>
                        ) : ch.isUnlocked ? (
                          <span className="badge badge-primary">Unlocked</span>
                        ) : (
                          <span className="badge badge-muted">
                            <Lock size={12} /> Locked
                          </span>
                        )}
                      </div>
                      <p style={{ margin: '0.35rem 0 0.55rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        {ch.summary}
                      </p>
                      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <span>
                          <Clock size={13} style={{ verticalAlign: '-2px' }} /> {Math.round((ch.timeLimitSeconds || 600) / 60)} min gate test
                        </span>
                        <span>· Pass mark: {ch.passPercentage}%</span>
                        {videos.length > 0 && (
                          <a
                            href={videos[0].url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <PlayCircle size={13} /> Video reference <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {ch.isUnlocked ? (
                        <Link to={`/learn/${ch.id}`} className="btn btn-primary">
                          <BookOpen size={15} /> {ch.isPassed ? 'Review Lesson' : 'Open Full Lesson'}
                        </Link>
                      ) : (
                        <span className="badge badge-muted" style={{ padding: '0.5rem 0.85rem' }}>
                          Pass previous chapter (70%+) to unlock
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}

      {/* Aptitude Gate Banner */}
      {aptitudeGate && (
        <section className="card" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.08rem' }}>
                <Calculator size={18} color="#356081" /> Engineering Maths Aptitude
              </h3>
              <p style={{ margin: '0.3rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {aptitudeGate.isUnlocked
                  ? 'Unlocked! Practice full aptitude lessons or take the timed Engineering Maths Aptitude test.'
                  : `Study the Aptitude lessons anytime from the left sidebar, and complete ${subject.name} chapters to unlock the timed Aptitude test.`}
              </p>
            </div>
            <Link to="/aptitude" className="btn btn-secondary">
              Open Aptitude <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
