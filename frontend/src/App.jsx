import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Lazy-load AgentPanel so customer bundles do not download agent-only code
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

/**
 * Root application component defining routes, navigation, and auth context.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />

          <main className="container main-content">
            <Routes>
              {/* Public login / registration page */}
              <Route path="/" element={<LoginPage />} />

              {/* Authenticated customer routes */}
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookParcelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-parcels"
                element={
                  <ProtectedRoute>
                    <MyParcelsPage />
                  </ProtectedRoute>
                }
              />

              {/* Agent-only lazy-loaded route (non-agents redirect to /my-parcels) */}
              <Route
                path="/agent"
                element={
                  <ProtectedRoute requiredRole="agent">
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
