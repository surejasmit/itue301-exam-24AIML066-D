import { NavLink } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';

function Sidebar() {
  const { appConfig, sidebarOpen, closeSidebar } = useApp();

  return (
    <>
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Sidebar Navigation">
        <div>
          <div className="sidebar-section-title">Workspace</div>
          <nav className="sidebar-nav">
            <NavLink
              to="/"
              end
              onClick={closeSidebar}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              Home
            </NavLink>
            <NavLink
              to="/dashboard"
              onClick={closeSidebar}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {appConfig.resourcePlural} Dashboard
            </NavLink>
          </nav>
        </div>

        <div>
          <div className="sidebar-section-title">Template Info</div>
          <div className="text-sm text-muted" style={{ padding: '0 0.75rem' }}>
            {appConfig.appSubtitle}. Rename labels and routes in{' '}
            <code>src/context/AppContext.jsx</code> and <code>src/routes/AppRoutes.jsx</code>.
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
