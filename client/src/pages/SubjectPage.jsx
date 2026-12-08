import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, AlertCircle, BookOpen, Cpu } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function SubjectPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedId, setSelectedId] = useState(user?.selectedSubjectId || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/subjects')
      .then((data) => {
        if (!active) return;
        setSubjects(data.subjects || []);
        if (data.selectedSubjectId) {
          setSelectedId(data.selectedSubjectId);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load subjects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSelect(subjectId) {
    setError('');
    setSaving(true);
    setSelectedId(subjectId);
    try {
      await api.post('/subjects/select', { subjectId });
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: subjectId } : prev));
      navigate('/roadmap');
    } catch (err) {
      setError(err.message || 'Could not select subject.');
    } finally {
      setSaving(false);
    }
  }

  const domains = subjects.filter((s) => s.category === 'domain');
  const coreSubjects = subjects.filter((s) => s.category === 'core_subject');

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Choose Your Engineering Track</h1>
          <p className="page-subtitle">
            Pick a career domain or core engineering subject. Only Basic opens at the start — pass each chapter test (70%+) to unlock the next step.
          </p>
        </div>
        {user?.selectedSubjectId && (
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/roadmap')}>
            Go to Current Roadmap <ArrowRight size={16} />
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading domains and core subjects...</div>
      ) : (
        <>
          <section style={{ marginBottom: '2rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem' }}>
              <Cpu size={19} /> Career Domains
            </h2>
            <div className="grid-cards">
              {domains.map((subj) => {
                const isSelected = selectedId === subj.id;
                return (
                  <div
                    key={subj.id}
                    className={`card subject-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => !saving && handleSelect(subj.id)}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ fontSize: '1.08rem' }}>{subj.name}</strong>
                        {subj.isSeeded ? (
                          <span className="badge badge-success">{subj.chapterCount} Chapters Ready</span>
                        ) : (
                          <span className="badge badge-muted">3 Levels</span>
                        )}
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.55rem' }}>
                        {subj.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'} btn-full`}
                      disabled={saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(subj.id);
                      }}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 size={16} /> Selected Track
                        </>
                      ) : (
                        <>
                          Start {subj.name} <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem' }}>
              <BookOpen size={19} /> Core Engineering Subjects
            </h2>
            <div className="grid-cards">
              {coreSubjects.map((subj) => {
                const isSelected = selectedId === subj.id;
                return (
                  <div
                    key={subj.id}
                    className={`card subject-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => !saving && handleSelect(subj.id)}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ fontSize: '1.08rem' }}>{subj.name}</strong>
                        <span className="badge badge-muted">Core · 3 Levels</span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.55rem' }}>
                        {subj.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'} btn-full`}
                      disabled={saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(subj.id);
                      }}
                    >
                      {isSelected ? 'Selected Track' : `Select ${subj.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
