import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, Calculator, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/signin');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user ? '/roadmap' : '/signin'} className="brand" style={{ textDecoration: 'none' }}>
          <span className="brand-mark">SX</span>
          <span>SkillnaviX</span>
        </Link>

        {user ? (
          <>
            <nav className="nav-links">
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
                to="/aptitude"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Calculator size={16} /> Maths Aptitude
              </NavLink>
            </nav>

            <div className="nav-user">
              <span className="user-pill">
                {user.fullName}
                {user.auid ? ` · AUID ${user.auid}` : ''}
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
