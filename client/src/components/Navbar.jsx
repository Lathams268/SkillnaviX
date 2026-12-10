import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Calculator,
  LayoutDashboard,
  Target,
  ListChecks,
  TrendingUp,
  Bell,
  Users,
  Briefcase,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/signin');
  }

  const homePath = user ? (user.role === 'mentor' ? '/mentor' : '/dashboard') : '/signin';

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
              </nav>
            ) : (
              <nav className="nav-links">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={16} /> Dashboard
                </NavLink>
                <NavLink
                  to="/subjects"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <BookOpen size={16} /> Subjects
                </NavLink>
                <NavLink
                  to="/roadmap"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Compass size={16} /> Roadmap
                </NavLink>
                <NavLink
                  to="/skill-gap"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Target size={16} /> Skill Gap
                </NavLink>
                <NavLink
                  to="/study-plan"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <ListChecks size={16} /> Study Plan
                </NavLink>
                <NavLink
                  to="/progress"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <TrendingUp size={16} /> Progress
                </NavLink>
                <NavLink
                  to="/notifications"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Bell size={16} /> Alerts
                </NavLink>
                <NavLink
                  to="/aptitude"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Calculator size={16} /> Maths Aptitude
                </NavLink>
                <NavLink
                  to="/interviews"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Briefcase size={16} /> AI Interview
                </NavLink>
              </nav>
            )}

            <div className="nav-user">
              <span className="user-pill">
                {user.fullName}
                {user.role === 'mentor' ? ' · Mentor' : user.auid ? ` · AUID ${user.auid}` : ''}
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleSignOut}>
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </>
        ) : (
          <div className="nav-links">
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
