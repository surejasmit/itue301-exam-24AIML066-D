import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar using React Router <Link> (no full-page reload).
 * Displays links by role (customer, agent, admin), a role badge, and Logout.
 */
export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isStaff = role === 'agent' || role === 'admin';
  const brandTarget = token ? (isStaff ? '/agent' : '/my-parcels') : '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={brandTarget} className="brand" translate="no">
          <span className="brand-mark" aria-hidden="true">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {!token && (
            <>
              <a href="#login-section" className="nav-link active">
                Sign In
              </a>
              <a href="#login-section" className="btn btn-primary btn-sm">
                Get started
              </a>
            </>
          )}

          {token && role === 'customer' && (
            <>
              <Link
                to="/book"
                aria-current={pathname === '/book' ? 'page' : undefined}
                className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                aria-current={pathname === '/my-parcels' ? 'page' : undefined}
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
            </>
          )}

          {token && isStaff && (
            <Link
              to="/agent"
              aria-current={pathname === '/agent' ? 'page' : undefined}
              className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
            >
              Agent Panel
            </Link>
          )}

          {token && (
            <div className="nav-user">
              <span className="nav-user-name">{customer?.name}</span>
              <span className={`role-badge role-${role}`}>{role}</span>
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
