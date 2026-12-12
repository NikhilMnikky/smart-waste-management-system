import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Recycle, MapPin, ShieldCheck, LogIn } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const ROLE_REDIRECT = {
  citizen: '/citizen/dashboard',
  collector: '/collector/dashboard',
  admin: '/admin/dashboard',
};

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(formData);
      showToast(`Welcome back, ${data.user.name}!`, 'success');
      navigate(ROLE_REDIRECT[data.user.role] || '/citizen/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setFormData({ email, password: 'Password@123' });
    setError('');
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Leaf size={24} />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              EcoTrack Smart Waste
            </span>
          </div>

          <h1>Smart Waste Management &amp; Collection Tracking</h1>
          <p>
            A unified civic platform connecting citizens, waste collectors, and
            municipal administrators for cleaner, greener neighborhoods.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <Recycle size={20} />
              <span>Schedule categorized waste pickups in under a minute</span>
            </div>
            <div className="auth-feature-item">
              <MapPin size={20} />
              <span>Real-time visual tracking timeline from request to completion</span>
            </div>
            <div className="auth-feature-item">
              <ShieldCheck size={20} />
              <span>Role-based dashboards for Citizens, Collectors, and Admins</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.82rem', opacity: 0.85 }}>
          Clean Cities • Sustainable Future • Real-Time Accountability
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Sign In</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Access your Smart Waste Management dashboard
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address <span className="req">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password <span className="req">*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
              style={{ width: '100%', marginTop: 4 }}
            >
              <LogIn size={18} />
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: 18,
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            New citizen?{' '}
            <Link
              to="/register"
              style={{ color: 'var(--primary-dark)', fontWeight: 700 }}
            >
              Create an account
            </Link>
          </p>

          <div className="demo-box">
            <p>Quick Demo Credentials (Password: Password@123):</p>
            <div className="demo-btns">
              <button
                type="button"
                className="btn btn-sm btn-outline-green"
                onClick={() => fillDemo('ananya@example.com')}
              >
                Citizen
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-green"
                onClick={() => fillDemo('collector1@smartwaste.com')}
              >
                Collector
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-green"
                onClick={() => fillDemo('admin@smartwaste.com')}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
