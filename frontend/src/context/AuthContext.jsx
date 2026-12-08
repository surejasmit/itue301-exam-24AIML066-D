import { createContext, useContext, useState } from 'react';

// Key used to persist auth session in browser localStorage
const AUTH_STORAGE_KEY = 'swiftparcel_auth';

// Read initial auth state safely from localStorage on first render
const getInitialAuth = () => {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(saved);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || parsed.customer?.role || null,
    };
  } catch {
    // Fall back to logged-out state if stored JSON is corrupted
    return { customer: null, token: null, role: null };
  }
};

// Create React Context for authentication state
const AuthContext = createContext(null);

/**
 * Provides { customer, token, role, login, logout } to the entire component tree.
 */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  // Store logged-in user details and JWT in state + localStorage
  const login = (customer, token) => {
    const nextAuth = {
      customer,
      token,
      role: customer?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
  };

  // Clear session from both React state and localStorage
  const logout = () => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to read auth state and actions inside components.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
