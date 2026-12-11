import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, AlertCircle, Compass, Sparkles } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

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

export function SubjectPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [recommended, setRecommended] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/subjects')
      .then((data) => {
        if (active) setSubjects((data.subjects || []).filter((s) => s.category === 'domain'));
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load domains.');
      });
    return () => {
      active = false;
    };
  }, []);

  function computeRecommendation() {
    const scores = {};
    Object.values(quizAnswers).forEach((slugs) => {
      (slugs || []).forEach((slug) => {
        scores[slug] = (scores[slug] || 0) + 1;
      });
    });
    const ranked = Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => subjects.find((s) => s.slug === slug))
      .filter(Boolean);
    setRecommended(ranked);
  }

  async function selectDomain(dom) {
    setSavingId(dom.id);
    setError('');
    try {
      await api.post('/subjects/select', { subjectId: dom.id });
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: dom.id } : prev));
      navigate(`/roadmap?subject=${encodeURIComponent(dom.slug)}`);
    } catch (err) {
      setError(err.message || 'Could not select domain.');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            <Compass size={13} /> Domain Finder
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Find Your Ideal Engineering Track
          </h1>
          <p className="page-subtitle">
            Browse any Domain, DSA, Core Subject, or Aptitude track directly from the left sidebar—or answer 3 quick questions below for a personalized recommendation.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {recommended.length > 0 && (
        <div className="card" style={{ marginBottom: '1.25rem', borderColor: 'var(--primary)' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={18} color="#356081" /> Recommended Tracks For You
          </h2>
          <div className="grid-cards">
            {recommended.map((dom, idx) => (
              <div key={dom.id} className="card" style={{ background: 'var(--surface-muted)' }}>
                <span className="badge badge-success">#{idx + 1} Match</span>
                <h3 style={{ margin: '0.5rem 0 0.25rem' }}>{dom.name}</h3>
                <p style={{ margin: '0 0 0.85rem', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {dom.description}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={savingId === dom.id}
                  onClick={() => selectDomain(dom)}
                >
                  <Check size={15} /> Start {dom.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>3-Question Domain Quiz</h2>
        {QUICK_QUIZ.map((item, qIdx) => (
          <div key={qIdx} style={{ marginBottom: '1.15rem' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
              {qIdx + 1}. {item.q}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.55rem' }}>
              {item.options.map((opt) => {
                const active = quizAnswers[qIdx] === opt.slugs;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    className={`option-label ${active ? 'selected' : ''}`}
                    style={{ marginBottom: 0, textAlign: 'left', fontFamily: 'inherit', fontSize: '0.9rem' }}
                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: opt.slugs }))}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-primary"
          disabled={Object.keys(quizAnswers).length < QUICK_QUIZ.length}
          onClick={computeRecommendation}
        >
          Show Recommended Domains
        </button>
      </div>
    </div>
  );
}
