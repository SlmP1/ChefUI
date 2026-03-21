import { useAuth } from '../context/AuthContext';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth(); // user is null if not logged in
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <RouterLink to="/" className="navbar-logo">
          CookAI
        </RouterLink>

        <div className="navbar-links">
          {/* Always show Home */}
          <RouterLink
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Home
          </RouterLink>

          {user ? (
            // Logged in: show protected links + Logout
            <>
              <RouterLink
                to="/saved"
                className={`nav-link ${location.pathname === '/saved' ? 'active' : ''}`}
              >
                Saved Recipes
              </RouterLink>

              <button
                onClick={logout}
                className="nav-link logout-btn"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  font: 'inherit',
                }}
              >
                Logout
              </button>
            </>
          ) : (
            // Not logged in: show Login & Sign Up
            <>
              <RouterLink
                to="/login"
                className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
              >
                Login
              </RouterLink>

              <RouterLink
                to="/register"
                className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}
              >
                Sign Up
              </RouterLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}