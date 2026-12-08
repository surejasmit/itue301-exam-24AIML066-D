import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard component.
 * - Redirects to "/" if there is no token.
 * - If allowedRoles is passed and role is not permitted, redirects to that role's home route.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const homeRoute = role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels';
    return <Navigate to={homeRoute} replace />;
  }

  return children;
}
