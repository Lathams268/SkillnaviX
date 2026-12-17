import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  BarChart3,
  Building2,
  FileText,
  Activity,
  MessageCircle,
  ShieldCheck,
  LogOut,
  Menu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const AUTH_ONLY_PATHS = new Set(['/signup', '/otp', '/signin']);

export function Navbar({ onOpenSidebar, showSidebarToggle = false }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (AUTH_ONLY_PATHS.has(location.pathname)) {
    return null;
  }

  async function handleSignOut() {
    await signOut();
    navigate('/signin');
  }

  const isStudent = user && user.role === 'student';

  // For students, ALL navigation + profile + Sign Out now lives in the Left Sidebar.
  // Render only a compact mobile top bar (< 960px) with the sidebar menu button & brand.
  if (isStudent && showSidebarToggle) {
    return (
      <header className="navbar navbar-student-mobile-only">
        <div className="navbar-inner navbar-inner-fluid">
          <div className="navbar-left-group">
            <button
              type="button"
              className="sx-mobile-menu-btn"
              onClick={onOpenSidebar}
              aria-label="Open navigation sidebar"
            >
              <Menu size={20} />
            </button>
            <Link to="/dashboard" className="brand" style={{ textDecoration: 'none' }}>
              <span className="brand-mark">SX</span>
              <span>SkillnaviX</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const homePath = user
    ? user.role === 'mentor'
      ? '/mentor'
      : user.role === 'tpo'
        ? '/tpo'
        : user.role === 'company'
          ? '/company'
          : '/dashboard'
    : '/signin';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="brand" style={{ textDecoration: 'none' }}>
          <span className="brand-mark">SX</span>
          <span>SkillnaviX</span>
        </Link>

        {user ? (
          <>
            {user.role === 'mentor' ? (
              <nav className="nav-links">
                <NavLink
                  to="/mentor"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Users size={16} /> Assigned Students
                </NavLink>
                <NavLink
                  to="/notes-review"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={16} /> Study Notes Review
                </NavLink>
              </nav>
            ) : user.role === 'tpo' ? (
              <nav className="nav-links">
                <NavLink
                  to="/tpo"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <BarChart3 size={16} /> TPO Dashboard
                </NavLink>
                <NavLink
                  to="/analytics"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Activity size={16} /> Analytics
                </NavLink>
                <NavLink
                  to="/notes-review"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={16} /> Study Notes Review
                </NavLink>
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageCircle size={16} /> Feedback
                </NavLink>
              </nav>
            ) : user.role === 'company' ? (
              <nav className="nav-links">
                <NavLink
                  to="/company"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Building2 size={16} /> Company Portal
                </NavLink>
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageCircle size={16} /> Feedback
                </NavLink>
              </nav>
            ) : null}

            <div className="nav-user">
              <span className="user-pill">
                {user.fullName}
                {user.role === 'mentor'
                  ? ' · Mentor'
                  : user.role === 'tpo'
                    ? ' · TPO'
                    : user.role === 'company'
                      ? ' · Company'
                      : ''}
              </span>
              <button type="button" className="btn btn-secondary btn-sm-nav" onClick={handleSignOut}>
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </>
        ) : (
          <div className="nav-links">
            <NavLink to="/privacy" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShieldCheck size={16} /> Privacy
            </NavLink>
            <NavLink to="/signin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Sign In
            </NavLink>
            <NavLink to="/signup" className="btn btn-primary">
              Get Started
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
}
