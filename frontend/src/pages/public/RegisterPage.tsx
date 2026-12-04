import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Watch, Lock, Mail, User, Phone, MapPin, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Boutique } from '../../types';
import api from '../../services/api';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [preferredBoutiqueId, setPreferredBoutiqueId] = useState<number | undefined>();
  const [boutiques, setBoutiques] = useState<Boutique[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    api.get('/boutiques').then((res) => {
      if (res.data.success && res.data.boutiques.length > 0) {
        setBoutiques(res.data.boutiques);
        setPreferredBoutiqueId(res.data.boutiques[0].id);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    const res = await register({
      fullName,
      email,
      phone,
      password,
      address,
      city,
      state,
      pinCode,
      preferredBoutiqueId,
    });
    setIsSubmitting(false);

    if (res.success) {
      success('Account Created', 'Welcome to LUXORA Private Client Services.');
      navigate('/customer');
    } else {
      setErrorMessage(res.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl space-y-8">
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
            Private Client Registration
          </h2>
          <p className="text-xs text-luxora-muted">
            Create your account to unlock private vault access, reserve timepieces, and schedule boutique visits.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border shadow-2xl">
          {errorMessage && (
            <div className="mb-6 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Lord / Lady / Dr. / Full Name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
                <User className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@luxury.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  Phone Number
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                  <Phone className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                Residential / Delivery Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Penthouse / Suite / Street Address"
                className="w-full px-3.5 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New York"
                  className="w-full px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  State / Region
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="NY"
                  className="w-full px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                  PIN / ZIP
                </label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="10021"
                  className="w-full px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1 font-medium">
                Preferred Boutique Salon
              </label>
              <div className="relative">
                <select
                  value={preferredBoutiqueId}
                  onChange={(e) => setPreferredBoutiqueId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none appearance-none"
                >
                  {boutiques.map((b) => (
                    <option key={b.id} value={b.id} className="bg-luxora-charcoal text-luxora-white">
                      {b.name} ({b.city})
                    </option>
                  ))}
                </select>
                <MapPin className="w-4 h-4 text-luxora-gold absolute right-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all disabled:opacity-50 shadow-gold-subtle flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? 'Registering...' : 'Create Private Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-luxora-border text-center text-xs text-luxora-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-luxora-gold font-medium hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
