import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar using React Router <Link> (no full-page reload).
 * Displays links conditionally based on login state and user role.
 */
export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Clear auth state and return user to the login page
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand mark linking to home or role landing page */}
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          <span className="brand-mark" aria-hidden="true">SP</span>
          <span>SwiftParcel</span>
        </Link>

        {/* Role-aware navigation links */}
        <nav className="nav-links" aria-label="Primary">
          {!token && (
            <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
              Sign In
            </Link>
          )}

          {token && role === 'customer' && (
            <>
              <Link to="/book" className={`nav-link ${pathname === '/book' ? 'active' : ''}`}>
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <Link to="/agent" className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}>
              Agent Panel
            </Link>
          )}

          {token && (
            <div className="nav-user">
              <span className="nav-user-name">
                {customer?.name} ({role})
              </span>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
