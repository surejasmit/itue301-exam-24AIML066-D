import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard component.
 * Redirects to "/" when unauthenticated, and to "/my-parcels" if requiredRole does not match.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  // Block unauthenticated users and send them to the login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Block users who lack the required role (e.g., non-agents opening /agent)
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
