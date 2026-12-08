import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-load AgentPanel so customer bundles do not download agent/admin code
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

/**
 * Root application component defining routes, role guards, and auth context.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <NavBar />

          <main id="main-content" tabIndex={-1} className="container main-content">
            <Routes>
              {/* Public login / registration page */}
              <Route path="/" element={<LoginPage />} />

              {/* Customer-only routes */}
              <Route
                path="/book"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <BookParcelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-parcels"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <MyParcelsPage />
                  </ProtectedRoute>
                }
              />

              {/* Agent & Admin lazy-loaded route */}
              <Route
                path="/agent"
                element={
                  <ProtectedRoute allowedRoles={['agent', 'admin']}>
                    <Suspense
                      fallback={<p className="status-banner">Loading agent tools…</p>}
                    >
                      <AgentPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />

              {/* Fallback redirect for unknown paths */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
