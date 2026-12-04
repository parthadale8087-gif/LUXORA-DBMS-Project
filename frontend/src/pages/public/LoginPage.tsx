import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Watch, Lock, Mail, ArrowRight, AlertCircle, Shield, User, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      success('Welcome Back', 'Signed in successfully to LUXORA.');
      // Direct according to role
      let savedRole = 'customer';
      try {
        const raw = localStorage.getItem('luxora_user');
        if (raw && raw !== 'undefined') {
          const parsed = JSON.parse(raw);
          savedRole = parsed.role || 'customer';
        }
      } catch {}

      if (savedRole === 'admin') {
        navigate('/admin/dashboard');
      } else if (savedRole === 'staff') {
        navigate('/staff/dashboard');
      } else {
        navigate(from === '/' ? '/customer/dashboard' : from);
      }
    } else {
      setErrorMessage(res.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Luxora2026!');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold">
              <Watch className="w-5 h-5 text-luxora-gold" />
            </div>
            <span className="font-serif text-3xl font-bold tracking-widest text-luxora-white">
              LUXORA
            </span>
          </Link>
          <h2 className="font-serif text-xl font-medium text-luxora-white pt-2">
            Sign In to Private Portal
          </h2>
          <p className="text-xs text-luxora-muted">
            Access your curated vault, boutique bookings, and certificates.
          </p>
        </div>

        {/* Demo Fast-Fill Section */}
        <div className="p-3.5 rounded-xl bg-luxora-surface/60 border border-luxora-border space-y-2 text-xs">
          <span className="text-[10px] uppercase font-bold tracking-widest text-luxora-gold block">
            Academic Demo Credentials (Click to prefill)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickFill('admin@luxora.com')}
              className="px-2 py-1.5 rounded bg-luxora-card border border-luxora-border text-[11px] text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors flex items-center justify-center gap-1"
            >
              <Shield className="w-3 h-3 text-luxora-gold" /> Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('staff.geneva@luxora.com')}
              className="px-2 py-1.5 rounded bg-luxora-card border border-luxora-border text-[11px] text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors flex items-center justify-center gap-1"
            >
              <Briefcase className="w-3 h-3 text-luxora-gold" /> Staff
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('alexander.vane@luxora.com')}
              className="px-2 py-1.5 rounded bg-luxora-card border border-luxora-border text-[11px] text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors flex items-center justify-center gap-1"
            >
              <User className="w-3 h-3 text-luxora-gold" /> Customer
            </button>
          </div>
        </div>

        {/* Login Form */}
        <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border shadow-2xl">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5 font-medium">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@luxora.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
                <Mail className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5 font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
                <Lock className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all disabled:opacity-50 shadow-gold-subtle flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-luxora-border text-center text-xs text-luxora-muted">
            New to LUXORA?{' '}
            <Link to="/register" className="text-luxora-gold font-medium hover:underline">
              Register Private Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
