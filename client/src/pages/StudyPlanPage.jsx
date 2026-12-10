import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ExternalLink, Lock, Unlock, AlertCircle } from 'lucide-react';
import { api } from '../api.js';

export function StudyPlanPage() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/tracking/study-plan')
      .then((res) => {
        if (active) setPlan(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load study plan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Building your study plan ordered by gap size...</div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Study plan unavailable.'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Study Plan · Ordered by Largest Skill Gap</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Prioritized Study Plan {plan.targetRole ? `for ${plan.targetRole.name}` : ''}
          </h1>
          <p className="page-subtitle">{plan.lockPolicy}</p>
        </div>
        <Link to="/roadmap" className="btn btn-secondary">
          Open Roadmap
        </Link>
      </div>

      {plan.nextUnlockedChapter && (
        <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <strong>Current Next Unlocked Step:</strong> {plan.nextUnlockedChapter.levelName} ·{' '}
            {plan.nextUnlockedChapter.title}
          </div>
          <Link to={`/learn/${plan.nextUnlockedChapter.id}`} className="btn btn-primary">
            <BookOpen size={15} /> Go to Next Unlocked Chapter
          </Link>
        </div>
      )}

      {plan.items.length === 0 ? (
        <div className="card">
          <strong>No skill gaps found!</strong> You currently meet all sample requirements for this target role.
        </div>
      ) : (
        plan.items.map((item) => (
          <section key={item.skillId} className="card" style={{ marginBottom: '1.15rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{item.skillName}</h2>
                  <span className={`badge ${item.isBiggestGap ? 'badge-danger' : 'badge-warning'}`}>
                    Gap: {item.gap} pts (Score {item.studentScore} / Target {item.requiredScore})
                  </span>
                </div>
              </div>
            </div>

            {item.topics.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No unpassed chapters in your current selected subject map directly to this skill. Switch or pick a matching track in{' '}
                <Link to="/subjects">Subjects</Link>.
              </div>
            ) : (
              <div className="chapter-list">
                {item.topics.map((topic) => (
                  <div
                    key={topic.chapterId}
                    className={`chapter-row ${!topic.isUnlocked ? 'locked' : ''}`}
                    style={{ alignItems: 'flex-start' }}
                  >
                    <div style={{ flex: 1, minWidth: '240px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong>
                          {topic.levelName} · Ch {topic.chapterOrder}: {topic.title}
                        </strong>
                        {topic.isUnlocked ? (
                          <span className="badge badge-success">
                            <Unlock size={12} /> Unlocked
                          </span>
                        ) : (
                          <span className="badge badge-muted">
                            <Lock size={12} /> Locked by Phase 1 Gate
                          </span>
                        )}
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.35rem 0 0.6rem' }}>
                        {topic.summary}
                      </p>

                      {topic.youtubeReferences?.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                          {topic.youtubeReferences.map((yt, idx) => (
                            <a
                              key={idx}
                              href={yt.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="badge badge-primary"
                              style={{ textDecoration: 'none' }}
                            >
                              {yt.title} <ExternalLink size={12} />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      {topic.isUnlocked ? (
                        <Link to={`/learn/${topic.chapterId}`} className="btn btn-primary">
                          <BookOpen size={15} /> Study &amp; Take Test
                        </Link>
                      ) : topic.prerequisiteChapterId ? (
                        <Link to={`/learn/${topic.prerequisiteChapterId}`} className="btn btn-secondary">
                          <Lock size={14} /> Pass "{topic.prerequisiteChapterTitle}" First
                        </Link>
                      ) : (
                        <button type="button" className="btn btn-secondary" disabled>
                          <Lock size={14} /> Locked
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}
