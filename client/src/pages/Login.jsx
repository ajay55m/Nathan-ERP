import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Phone, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mobile, setMobile] = useState('9999999999');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { mobile: mobile.trim(), password });
      login(res.data.accessToken, res.data.user);
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server (http://localhost:5000). Ensure server is running.');
      } else {
        setError(err.response?.data?.error || 'Invalid mobile number or password. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-12 relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-crimson-600 flex items-center justify-center font-display font-extrabold text-xl">
            N
          </div>
          <div>
            <p className="font-display font-extrabold tracking-wide text-lg">NATHAN AGENCIES</p>
            <p className="text-xs text-slate-400">Mobile • Home Appliances • GP Furnitures</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Automated Retail Finance &amp; WhatsApp Reminders
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-white">
            Every EMI tracked. Every payment on time.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Built for store staff and owners — fast customer lookup, category-aware product
            capture, live reducing &amp; flat interest calculation, and automated Tamil WhatsApp
            due reminders.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
            <div>
              <p className="text-xl font-bold text-white">0%</p>
              <p className="text-xs text-slate-400">Mobile No-Cost</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white">360°</p>
              <p className="text-xs text-slate-400">Customer Ledger</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white">Auto</p>
              <p className="text-xs text-slate-400">WhatsApp Alerts</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Nathan Agencies EMI Operations Console
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="h-9 w-9 rounded-lg bg-crimson-600 text-white flex items-center justify-center font-display font-extrabold text-lg">
              N
            </div>
            <div>
              <p className="font-display font-extrabold text-base text-slate-900">NATHAN AGENCIES</p>
              <p className="text-xs text-slate-500">EMI Management System</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-7 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Sign in with your registered staff mobile number.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700 font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-mobile" className="block text-sm font-medium text-slate-700">
                  Mobile Number
                </label>
                <div className="relative mt-1.5">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-mobile"
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500 tabular-nums"
                    placeholder="10-digit mobile"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500"
                    placeholder="Enter password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-crimson-600 hover:bg-crimson-700 disabled:opacity-60 text-white py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 focus-visible:ring-offset-2"
              >
                {submitting ? 'Signing in...' : 'Sign In to Console'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
