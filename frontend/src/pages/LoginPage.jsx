import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Helper to normalize string or array error messages returned by the backend
const formatError = (msg, fallback) =>
  Array.isArray(msg) ? msg.join(', ') : msg || fallback;

/**
 * Authentication page supporting both Login and Registration via a clean mode toggle.
 */
export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // Update individual form fields cleanly
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Switch between Login and Register modes and clear stale errors
  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim(),
          }
        : {
            email: form.email.trim(),
            password: form.password,
          };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(formatError(data.message, 'Authentication failed'));
      }

      // If /register succeeded without returning a JWT, sign in immediately to obtain token
      let authPayload = data;
      if (isRegister && !data.token) {
        const loginRes = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: form.email.trim(),
            password: form.password,
          }),
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) {
          throw new Error(formatError(loginData.message, 'Auto-login after registration failed'));
        }
        authPayload = loginData;
      }

      // Persist session in AuthContext + localStorage
      login(authPayload.customer, authPayload.token);

      // Navigate customers to /my-parcels and dispatch agents to /agent
      const targetRoute = authPayload.customer?.role === 'agent' ? '/agent' : '/my-parcels';
      navigate(targetRoute);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <h1>Ship parcels with predictable hub tracking.</h1>
        <p className="muted-text">
          Book domestic dispatches from verified origin hubs, compute transparent rates upfront,
          and follow every parcel from booking to delivery.
        </p>
      </div>

      <div className="card auth-card">
        <div className="auth-header">
          <h2>{isRegister ? 'Create customer account' : 'Sign in to SwiftParcel'}</h2>
          <p className="muted-text">
            {isRegister
              ? 'Register with your contact details to start booking parcels.'
              : 'Enter your email and password to manage bookings.'}
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form">
          {isRegister && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Aarav Patel"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <span className="muted-text">
            {isRegister ? 'Already have an account?' : 'New to SwiftParcel?'}
          </span>
          <button type="button" onClick={toggleMode} className="btn-link">
            {isRegister ? 'Sign in instead' : 'Register now'}
          </button>
        </div>
      </div>
    </section>
  );
}
