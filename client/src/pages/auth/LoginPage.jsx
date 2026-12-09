import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLock,
  faPhone,
  faRightToBracket,
  faCheckCircle,
  faEye,
  faEyeSlash,
} from '@fortawesome/free-solid-svg-icons';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState('9999999999');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mobile.trim() || !password.trim()) {
      setError('Mobile number and password are required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { mobile: mobile.trim(), password });
      login(res.data.accessToken, res.data.user);
      toast.success(`Welcome back, ${res.data.user?.name || 'Nathan Owner'}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = !err.response
        ? 'Cannot connect to backend server (http://localhost:5000).'
        : err.response?.data?.error || 'Invalid mobile number or password.';
      setError(msg);
      toast.error(msg, 'Login Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-split">
      <div className="login-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-logo" style={{ width: 44, height: 44, fontSize: 20, fontWeight: 800 }}>
            N
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Nathan &amp; Co ERP
            </div>
            <div style={{ fontSize: 12.5, color: '#DDD6FE' }}>
              Mobile • Home Appliances • GP Furnitures
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 460 }}>
          <h1 style={{ fontSize: 34, lineHeight: 1.2, margin: '0 0 16px', fontWeight: 800 }}>
            Complete Retail ERP, GST POS Billing &amp; Automated WhatsApp EMI Collections.
          </h1>
          <p style={{ color: '#E2E8F0', fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
            Built specifically for Nathan Agencies — live PostgreSQL inventory, category-aware
            EMI &amp; interest engine, Customer 360° ledger, and automated Tamil WhatsApp reminders.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: '#F1F5F9' }}>
            <div>
              <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#34D399', marginRight: 10 }} />
              4-Step Dynamic EMI Entry (Mobile, Appliances &amp; Furniture)
            </div>
            <div>
              <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#34D399', marginRight: 10 }} />
              Live No-Cost, Flat &amp; Reducing Balance Finance Calculator
            </div>
            <div>
              <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#34D399', marginRight: 10 }} />
              POS Billing, Inventory Stock, Purchase Orders &amp; Accounts
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: '#CBD5E1' }}>
          © 2026 Nathan &amp; Co — Customized Retail &amp; EMI ERP
        </div>
      </div>

      <div className="login-form-pane">
        <form className="login-card" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700 }}>
              Sign in to Nathan &amp; Co ERP
            </h2>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13.5 }}>
              Enter your registered staff mobile number and password.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                marginBottom: 16,
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-mobile">
              Mobile Number <span className="required-star">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon
                icon={faPhone}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="login-mobile"
                type="tel"
                maxLength={10}
                className="form-control"
                style={{ paddingLeft: 36 }}
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  setError('');
                }}
                placeholder="9999999999"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password <span className="required-star">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <FontAwesomeIcon
                icon={faLock}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: 36, paddingRight: 38 }}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                }}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: 14.5 }}
          >
            <FontAwesomeIcon icon={faRightToBracket} />
            <span>{submitting ? 'Signing in...' : 'Sign In to ERP'}</span>
          </button>

          <div className="demo-hint-box">
            <strong>Owner Login:</strong> 9999999999 / Admin@123
          </div>
        </form>
      </div>
    </div>
  );
}
