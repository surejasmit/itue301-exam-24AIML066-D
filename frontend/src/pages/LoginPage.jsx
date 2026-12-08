import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SwiftParcelHero from '../components/SwiftParcelHero';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const formatError = (msg, fallback) =>
  Array.isArray(msg) ? msg.join(', ') : msg || fallback;

// Quick-fill credentials matching the seeded MongoDB accounts for all 3 roles
const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'customer@swiftparcel.com', pass: 'Customer@123' },
  { label: 'Agent', email: 'agent@swiftparcel.com', pass: 'Agent@123' },
  { label: 'Admin', email: 'admin@swiftparcel.com', pass: 'Admin@123' },
];

/**
 * Landing page featuring the Multiplane Scroll Hero at the top,
 * followed by a "Get started" anchor and the Login / Register form section.
 */
export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer',
    staffCode: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { customer, token, role, login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
  };

  const fillDemo = (account) => {
    setIsRegister(false);
    setError('');
    setForm((prev) => ({ ...prev, email: account.email, password: account.pass }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const isStaffSignup = form.role === 'agent' || form.role === 'admin';
      const payload = isRegister
        ? {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim(),
            role: form.role,
            ...(isStaffSignup ? { staffCode: form.staffCode.trim() } : {}),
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

      login(authPayload.customer, authPayload.token);

      const userRole = authPayload.customer?.role;
      const targetRoute =
        userRole === 'agent' || userRole === 'admin' ? '/agent' : '/my-parcels';
      navigate(targetRoute);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const dashboardRoute = role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels';

  return (
    <>
      <div className="hero-bleed">
        <SwiftParcelHero />
      </div>

      <div className="hero-cta-strip">
        <a href="#login-section" className="btn btn-primary">
          Get started
        </a>
      </div>

      <section id="login-section" className="auth-layout">
        <div className="auth-intro">
          <span className="section-eyebrow">SwiftParcel · Dispatch &amp; Tracking</span>
          <h1>Login to track your parcels</h1>
          <p className="muted-text">
            Book domestic dispatches from verified origin hubs, compute transparent rates upfront,
            and follow every parcel from booking to delivery.
          </p>

          {token && (
            <div className="alert alert-success" style={{ marginTop: '1.25rem' }}>
              <div>
                Signed in as <strong>{customer?.name}</strong> ({role}).
              </div>
              <Link to={dashboardRoute} className="btn-link">
                Continue to your dashboard
              </Link>
            </div>
          )}
        </div>

        <div className="card auth-card">
          <div className="auth-header">
            <h2>{isRegister ? 'Create customer account' : 'Sign in to SwiftParcel'}</h2>
            <p className="muted-text">
              {isRegister
                ? 'Register with your contact details to start booking parcels.'
                : 'Enter your email and password or select a demo role below.'}
            </p>
          </div>

          {!isRegister && (
            <div className="demo-roles" aria-label="Quick fill demo accounts">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.label}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemo(acct)}
                >
                  {acct.label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="alert alert-error" role="alert" aria-live="polite">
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
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Aarav Patel…"
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com…"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password…"
              />
            </div>

            {isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="9876543210…"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="role">I am a</label>
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                  >
                    <option value="customer">Customer</option>
                    <option value="agent">Delivery Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {(form.role === 'agent' || form.role === 'admin') && (
                  <div className="form-group">
                    <label htmlFor="staffCode">Staff invite code</label>
                    <input
                      id="staffCode"
                      name="staffCode"
                      type="password"
                      autoComplete="off"
                      required
                      value={form.staffCode}
                      onChange={handleChange}
                      placeholder="Enter staff invite code…"
                    />
                  </div>
                )}
              </>
            )}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Please wait…' : isRegister ? 'Create Account' : 'Sign In'}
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
    </>
  );
}
