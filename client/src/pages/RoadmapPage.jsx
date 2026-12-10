import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Lock, Play, AlertCircle, Calculator, BookOpen } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { MobileShell } from '../components/MobileShell.jsx';

export function RoadmapPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [tab, setTab] = useState('domain'); // 'domain' | 'core' | 'aptitude'
  const [roadmap, setRoadmap] = useState(null);
  const [coreSubjects, setCoreSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [switchingCore, setSwitchingCore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/roadmap'), api.get('/subjects')])
      .then(([rmData, subjData]) => {
        if (!active) return;
        setRoadmap(rmData.roadmap);
        setCoreSubjects((subjData.subjects || []).filter((s) => s.category === 'core_subject'));
      })
      .catch((err) => {
        if (!active) return;
        if (err.code === 'NO_SUBJECT_SELECTED') {
          navigate('/subjects', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load roadmap.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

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

  const currentLevelName = activeTopic?.levelName || roadmap?.levels?.[0]?.name || 'Basic';

  async function handleSelectCoreSubject(subjectId) {
    setSwitchingCore(true);
    setError('');
    try {
      const res = await api.post('/subjects/select', { subjectId });
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: subjectId } : prev));
      setRoadmap(res.roadmap);
      setTab('domain');
    } catch (err) {
      setError(err.message || 'Could not switch subject.');
    } finally {
      setSwitchingCore(false);
    }
  }

  const footerCta =
    tab === 'domain' && activeTopic ? (
      <Link to={`/learn/${activeTopic.id}`} className="p1-btn-primary">
        Take the {activeTopic.topic || activeTopic.title} test · pass mark {activeTopic.passPercentage}%
      </Link>
    ) : tab === 'aptitude' && roadmap?.aptitudeGate ? (
      <Link to="/aptitude" className="p1-btn-primary">
        {roadmap.aptitudeGate.isUnlocked
          ? 'Start Maths Aptitude test'
          : 'View Maths Aptitude requirements'}
      </Link>
    ) : null;

  return (
    <MobileShell showMenu footer={footerCta}>
      {/* 3-tab selector matching PDF Page 5 */}
      <div className="p1-seg-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'domain'}
          className={`p1-seg-tab ${tab === 'domain' ? 'active' : ''}`}
          onClick={() => setTab('domain')}
        >
          Domain
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'core'}
          className={`p1-seg-tab ${tab === 'core' ? 'active' : ''}`}
          onClick={() => setTab('core')}
        >
          Core subjects
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'aptitude'}
          className={`p1-seg-tab ${tab === 'aptitude' ? 'active' : ''}`}
          onClick={() => setTab('aptitude')}
        >
          Aptitude
        </button>
      </div>

      {error && (
        <div className="p1-alert p1-alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p1-topic-card">Loading your roadmap...</div>
      ) : !roadmap ? (
        <div className="p1-topic-card">
          <p style={{ marginTop: 0 }}>Pick a domain to build your roadmap.</p>
          <Link to="/subjects" className="p1-btn-primary">
            Pick your domain
          </Link>
        </div>
      ) : tab === 'domain' ? (
        <>
          {/* Progress Summary Card */}
          <div className="p1-roadmap-summary">
            <div className="p1-roadmap-summary-row">
              <span className="p1-roadmap-summary-title">
                {roadmap.subject.name} · {currentLevelName}
              </span>
              <span className="p1-roadmap-summary-count">
                {roadmap.progressSummary.passedChapters} of {roadmap.progressSummary.totalChapters} topics
              </span>
            </div>
            <div className="p1-accent-track">
              <div
                className="p1-accent-fill"
                style={{
                  width: `${Math.max(
                    roadmap.progressSummary.completionPercentage,
                    roadmap.progressSummary.totalChapters > 0 ? 12 : 0
                  )}%`
                }}
              />
            </div>
          </div>

          {orderedTopics.length === 0 ? (
            <div className="p1-topic-card">
              <strong style={{ display: 'block', marginBottom: '6px' }}>
                {roadmap.subject.name} chapters coming soon
              </strong>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#5C6B73' }}>
                Full 3-level topics, videos, and gate tests are seeded for Python. Switch to Python
                anytime to try the complete flow.
              </p>
              <Link to="/subjects" className="p1-btn-primary">
                Change domain
              </Link>
            </div>
          ) : (
            <div className="p1-timeline">
              {orderedTopics.map((topic, idx) => {
                const isLast = idx === orderedTopics.length - 1;
                const isActive = activeTopic?.id === topic.id && !topic.isPassed;
                const prevTopicName = idx > 0 ? orderedTopics[idx - 1].topic || orderedTopics[idx - 1].title : '';
                const videos = Array.isArray(topic.youtubeReferences) ? topic.youtubeReferences : [];

                return (
                  <div key={topic.id} className="p1-tl-row">
                    <div className="p1-tl-rail">
                      <span
                        className={`p1-tl-node ${
                          topic.isPassed
                            ? 'p1-tl-node-passed'
                            : isActive
                              ? 'p1-tl-node-active'
                              : 'p1-tl-node-locked'
                        }`}
                      >
                        {topic.isPassed ? (
                          <Check size={15} strokeWidth={3} />
                        ) : isActive ? null : (
                          <Lock size={13} />
                        )}
                      </span>
                      {!isLast && <span className="p1-tl-line" />}
                    </div>

                    {topic.isPassed ? (
                      <Link to={`/learn/${topic.id}`} className="p1-topic-card p1-topic-card-passed">
                        <strong style={{ fontSize: '0.98rem' }}>{topic.topic || topic.title}</strong>
                        <span className="p1-topic-pill-passed">Passed {topic.bestScore}%</span>
                      </Link>
                    ) : isActive ? (
                      <div className="p1-topic-card p1-topic-card-active">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ fontSize: '1.02rem' }}>{topic.topic || topic.title}</strong>
                          <span className="p1-topic-pill-active">In progress</span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: '#5C6B73', marginTop: '4px' }}>
                          Watch, then take the test.
                        </div>

                        {videos.length > 0 && (
                          <div className="p1-video-list">
                            {videos.slice(0, 2).map((vid, vIdx) => (
                              <a
                                key={vid.url || vIdx}
                                href={vid.url}
                                target="_blank"
                                rel="noreferrer"
                                className="p1-video-row"
                              >
                                <span className="p1-video-thumb">
                                  <Play size={18} fill="#FFFFFF" />
                                </span>
                                <div>
                                  <div className="p1-video-title">{vid.title}</div>
                                  <div className="p1-video-meta">
                                    ★ {(4.8 - vIdx * 0.2).toFixed(1)} · ranked {vIdx + 1}
                                  </div>
                                </div>
                              </a>
                            ))}
                          </div>
                        )}

                        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #EDF2F0' }}>
                          <Link
                            to={`/learn/${topic.id}`}
                            className="p1-link"
                            style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                          >
                            <BookOpen size={14} /> Open study notes &amp; practice test
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="p1-topic-locked-row">
                        <span className="p1-topic-locked-name">{topic.topic || topic.title}</span>
                        <span className="p1-topic-locked-hint">
                          Pass {prevTopicName} to unlock
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : tab === 'core' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {coreSubjects.map((cs) => (
            <div key={cs.id} className="p1-topic-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.98rem' }}>{cs.name}</strong>
                <span style={{ fontSize: '0.82rem', color: '#5C6B73' }}>{cs.description}</span>
              </div>
              <button
                type="button"
                className="p1-link"
                disabled={switchingCore}
                onClick={() => handleSelectCoreSubject(cs.id)}
                style={{ whiteSpace: 'nowrap', fontSize: '0.86rem' }}
              >
                Open
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="p1-topic-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <span className="p1-domain-badge" style={{ background: roadmap.aptitudeGate.isUnlocked ? '#E6F4EE' : '#FBF1DC', color: roadmap.aptitudeGate.isUnlocked ? '#2F7A5B' : '#B47A22' }}>
              <Calculator size={18} />
            </span>
            <div>
              <strong style={{ fontSize: '1.02rem' }}>Engineering Maths Aptitude</strong>
              <div style={{ fontSize: '0.82rem', color: '#5C6B73' }}>
                {roadmap.aptitudeGate.isUnlocked
                  ? 'Unlocked · Ready to take'
                  : 'Complete all roadmap topics to unlock'}
              </div>
            </div>
          </div>
          <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: '#5C6B73' }}>
            12 timed random engineering maths questions (Linear Algebra, Probability, Calculus &amp;
            Discrete Maths). Pass mark: 70%.
          </p>
          {roadmap.aptitudeGate.attemptsCount > 0 && (
            <div className="p1-topic-pill-passed" style={{ display: 'inline-block' }}>
              Best score: {roadmap.aptitudeGate.bestScore}% ({roadmap.aptitudeGate.attemptsCount} attempt(s))
            </div>
          )}
        </div>
      )}
    </MobileShell>
  );
}
