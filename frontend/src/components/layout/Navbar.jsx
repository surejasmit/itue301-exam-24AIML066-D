import { NavLink } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';
import appLogo from '../../assets/icons/app-logo.svg';

function Navbar() {
  const { appConfig, toggleSidebar } = useApp();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={toggleSidebar}
          aria-label="Toggle navigation sidebar"
        >
          ☰
        </button>

        <NavLink to="/" className="navbar-brand">
          <img src={appLogo} alt="" className="navbar-brand-icon" />
          <span>{appConfig.appName}</span>
        </NavLink>
      </div>

      <nav className="navbar-links" aria-label="Primary">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
        >
          Home
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
        >
          Dashboard
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
