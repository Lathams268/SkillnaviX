import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, AlertCircle, X } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { MobileShell } from '../components/MobileShell.jsx';

const DOMAIN_BADGE_MAP = {
  python: 'Py',
  java: 'Jv',
  'full-stack': 'FS',
  'data-science': 'DS',
  'ai-ml': 'AI',
  cloud: 'Cl',
  'cyber-security': 'Cy',
  'embedded-iot': 'IoT'
};

const QUICK_QUIZ = [
  {
    q: 'Which kind of project excites you most?',
    options: [
      { label: 'Automation scripts, APIs & clean backend logic', slugs: ['python', 'java'] },
      { label: 'Interactive web apps & user interfaces', slugs: ['full-stack', 'python'] },
      { label: 'Data analysis, predictions & AI models', slugs: ['data-science', 'ai-ml'] },
      { label: 'Infrastructure, security & hardware devices', slugs: ['cloud', 'cyber-security', 'embedded-iot'] }
    ]
  },
  {
    q: 'What feels most rewarding to solve?',
    options: [
      { label: 'Making backend systems fast and reliable', slugs: ['python', 'java', 'cloud'] },
      { label: 'Finding patterns in numbers and datasets', slugs: ['data-science', 'ai-ml', 'python'] },
      { label: 'Defending networks & testing vulnerabilities', slugs: ['cyber-security', 'cloud'] },
      { label: 'Building sensors, microcontrollers & full products', slugs: ['embedded-iot', 'full-stack'] }
    ]
  },
  {
    q: 'Pick your preferred learning style:',
    options: [
      { label: 'Start fast with readable code & quick wins', slugs: ['python', 'full-stack'] },
      { label: 'Structured OOP & enterprise engineering', slugs: ['java', 'cloud'] },
      { label: 'Math, probability & ML experiments', slugs: ['ai-ml', 'data-science'] },
      { label: 'Low-level systems & network architecture', slugs: ['embedded-iot', 'cyber-security'] }
    ]
  }
];

function getBadgeCode(subj) {
  if (DOMAIN_BADGE_MAP[subj.slug]) return DOMAIN_BADGE_MAP[subj.slug];
  return subj.name
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function SubjectPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedId, setSelectedId] = useState(user?.selectedSubjectId || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizTopSlugs, setQuizTopSlugs] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get('/subjects')
      .then((data) => {
        if (!active) return;
        const list = data.subjects || [];
        setSubjects(list);
        const domainList = list.filter((s) => s.category === 'domain');
        if (data.selectedSubjectId && domainList.some((d) => d.id === data.selectedSubjectId)) {
          setSelectedId(data.selectedSubjectId);
        } else {
          const python = domainList.find((d) => d.slug === 'python') || domainList[0];
          if (python) setSelectedId(python.id);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load domains.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const domains = useMemo(
    () => subjects.filter((s) => s.category === 'domain'),
    [subjects]
  );

  const selectedDomain = domains.find((d) => d.id === selectedId) || domains[0] || null;

  async function handleContinue() {
    if (!selectedDomain) return;
    setError('');
    setSaving(true);
    try {
      await api.post('/subjects/select', { subjectId: selectedDomain.id });
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: selectedDomain.id } : prev));
      navigate('/roadmap');
    } catch (err) {
      setError(err.message || 'Could not save your domain.');
    } finally {
      setSaving(false);
    }
  }

  function finishQuiz() {
    const scores = {};
    Object.values(quizAnswers).forEach((slugs) => {
      (slugs || []).forEach((slug) => {
        scores[slug] = (scores[slug] || 0) + 1;
      });
    });
    const ranked = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => slug);
    setQuizTopSlugs(ranked);
    const best = domains.find((d) => d.slug === ranked[0]);
    if (best) setSelectedId(best.id);
    setQuizOpen(false);
  }

  return (
    <MobileShell
      step={3}
      stepLabel="Step 3 of 3 · Choose domain"
      showMenu
      footer={
        <button
          type="button"
          className="p1-btn-primary"
          disabled={saving || !selectedDomain}
          onClick={handleContinue}
        >
          {saving
            ? 'Building roadmap...'
            : selectedDomain
              ? `Continue with ${selectedDomain.name}`
              : 'Continue'}
        </button>
      }
    >
      <h1 className="p1-title">Pick your domain</h1>
      <p className="p1-subtitle">Your roadmap is built from this. You can change it later.</p>

      {error && (
        <div className="p1-alert p1-alert-error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {quizTopSlugs.length > 0 && (
        <div className="p1-alert p1-alert-success">
          <Check size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            Top matches for you:{' '}
            <strong>
              {quizTopSlugs
                .map((slug) => domains.find((d) => d.slug === slug)?.name)
                .filter(Boolean)
                .join(', ')}
            </strong>
          </span>
        </div>
      )}

      {loading ? (
        <div className="p1-topic-card">Loading domains...</div>
      ) : (
        <>
          <div className="p1-domain-grid">
            {domains.map((subj) => {
              const isSelected = selectedDomain?.id === subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  className={`p1-domain-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(subj.id)}
                >
                  <span className="p1-domain-badge">{getBadgeCode(subj)}</span>
                  <span className="p1-domain-name">{subj.name}</span>
                  {isSelected && (
                    <span className="p1-domain-check" aria-hidden="true">
                      <Check size={17} strokeWidth={2.6} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <section className="p1-quiz-banner">
            <h3>Not sure yet?</h3>
            <p>Answer quick interest questions and get your top 2–3 domains.</p>
            <button type="button" className="p1-quiz-link" onClick={() => setQuizOpen(true)}>
              Take the interest quiz
            </button>
          </section>
        </>
      )}

      {quizOpen && (
        <div className="p1-drawer-backdrop" onClick={() => setQuizOpen(false)}>
          <div className="p1-drawer" onClick={(e) => e.stopPropagation()} style={{ padding: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <strong style={{ fontSize: '1.05rem', color: '#1F2D36' }}>Quick Domain Finder</strong>
              <button type="button" className="p1-icon-btn" onClick={() => setQuizOpen(false)} aria-label="Close quiz">
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto' }}>
              {QUICK_QUIZ.map((item, idx) => (
                <div key={idx}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
                    {idx + 1}. {item.q}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {item.options.map((opt) => {
                      const picked = quizAnswers[idx] === opt.slugs;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: opt.slugs }))}
                          style={{
                            textAlign: 'left',
                            padding: '9px 11px',
                            borderRadius: '10px',
                            border: picked ? '1.5px solid #B47A22' : '1px solid #DCE4E2',
                            background: picked ? '#FBF1DC' : '#FFFFFF',
                            fontFamily: 'inherit',
                            fontSize: '0.84rem',
                            color: '#1F2D36',
                            cursor: 'pointer'
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="p1-btn-primary"
              style={{ marginTop: '14px', height: '48px' }}
              disabled={Object.keys(quizAnswers).length === 0}
              onClick={finishQuiz}
            >
              See my top domains
            </button>
          </div>
        </div>
      )}
    </MobileShell>
  );
}
