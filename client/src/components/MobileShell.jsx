import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function SkillnaviXLogo() {
  return (
    <div className="p1-logo" aria-label="SkillnaviX — Study & Career Navigation">
      <svg
        width="36"
        height="26"
        viewBox="0 0 64 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 36V10L24 23L32 14L40 23L52 10V36"
          stroke="#4F6D61"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 36H56"
          stroke="#4F6D61"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M27 32L37 20"
          stroke="#B47A22"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="32" cy="26" r="2.8" fill="#B47A22" />
      </svg>
      <div className="p1-logo-wordmark">SkillnaviX</div>
      <div className="p1-logo-rule" />
      <div className="p1-logo-tagline">STUDY &amp; CAREER NAVIGATION</div>
    </div>
  );
}

const STUDENT_MENU_LINKS = [
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/subjects', label: 'Pick Domain' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/skill-gap', label: 'Skill Gap' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/courses', label: 'Courses' },
  { to: '/simulator', label: 'What-If Simulator' },
  { to: '/interviews', label: 'AI Interviews' },
  { to: '/jobs', label: 'Jobs & Internships' },
  { to: '/doubt-chat', label: '24/7 Doubt Chat' },
  { to: '/resume', label: 'Resume & GitHub' },
  { to: '/notifications', label: 'Alerts' },
  { to: '/aptitude', label: 'Maths Aptitude' },
  { to: '/feedback', label: 'Pilot Feedback' },
  { to: '/privacy', label: 'Privacy & Consent' }
];

export function MobileShell({
  step = null,
  stepLabel = null,
  showMenu = false,
  children,
  footer = null
}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await signOut();
    navigate('/signin');
  }

  return (
    <div className="p1-page">
      <header className="p1-header">
        <div className="p1-header-inner">
          <div className="p1-header-slot" />
          <Link to={user ? '/roadmap' : '/signin'} className="p1-logo-link">
            <SkillnaviXLogo />
          </Link>
          <div className="p1-header-slot p1-header-slot-right">
            {showMenu && user && (
              <button
                type="button"
                className="p1-icon-btn"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Open navigation menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>
      </header>

      {menuOpen && user && (
        <div className="p1-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <nav
            className="p1-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="SkillnaviX Menu"
          >
            <div className="p1-drawer-user">
              <strong>{user.fullName}</strong>
              <span>{user.email || user.mobile}</span>
            </div>
            <div className="p1-drawer-links">
              {STUDENT_MENU_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="p1-drawer-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <button type="button" className="p1-drawer-signout" onClick={handleSignOut}>
              <LogOut size={16} /> Sign out
            </button>
          </nav>
        </div>
      )}

      <main className="p1-column">
        {step !== null && (
          <div className="p1-progress-wrap">
            <div className="p1-steps" aria-label={`Step ${step} of 3`}>
              {[1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`p1-step-seg ${idx <= step ? 'active' : ''}`}
                />
              ))}
            </div>
            {stepLabel && <div className="p1-step-label">{stepLabel}</div>}
          </div>
        )}

        <div className="p1-content">{children}</div>

        {footer && <div className="p1-bottom">{footer}</div>}
      </main>
    </div>
  );
}
