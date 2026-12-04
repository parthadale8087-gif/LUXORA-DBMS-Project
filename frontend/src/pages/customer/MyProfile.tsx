import React, { useState, useEffect } from 'react';
import { User, Lock, MapPin, Phone, Mail, ShieldCheck, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Boutique } from '../../types';
import api from '../../services/api';

export const MyProfile: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { success, error } = useToast();

  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState(user?.city || '');
  const [state, setState] = useState(user?.state || '');
  const [pinCode, setPinCode] = useState(user?.pin_code || '');
  const [preferredBoutiqueId, setPreferredBoutiqueId] = useState<number | undefined>(user?.preferred_boutique_id || undefined);

  // Change password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    api.get('/boutiques').then((res) => res.data.success && setBoutiques(res.data.boutiques));
    api.get('/auth/me').then((res) => {
      if (res.data.success && res.data.user) {
        const u = res.data.user;
        setFullName(u.full_name || u.name || '');
        setPhone(u.phone || '');
        setAddress(u.address || '');
        setCity(u.city || '');
        setState(u.state || '');
        setPinCode(u.pin_code || '');
        setPreferredBoutiqueId(u.preferred_boutique_id);
      }
    });
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const res = await api.put('/auth/profile', {
        fullName,
        phone,
        address,
        city,
        state,
        pinCode,
        preferredBoutiqueId,
      });

      if (res.data.success) {
        success('Profile Updated', 'Client preferences saved successfully.');
        await refreshUser();
      }
    } catch (err: any) {
      error('Update Failed', err.response?.data?.message || 'Could not update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      error('Password Mismatch', 'New passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (res.data.success) {
        success('Password Changed', 'Security credentials updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      error('Error', err.response?.data?.message || 'Failed to change password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Client Settings
        </span>
        <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
          Profile & Security Dossier
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-2 space-y-8">
          <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border shadow-xl">
            <h3 className="font-serif text-lg font-bold text-luxora-white mb-6">
              Personal Information & Preferred Salon
            </h3>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Email (Immutable)</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface/50 border border-luxora-border text-luxora-muted text-xs cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Preferred Boutique</label>
                  <select
                    value={preferredBoutiqueId || ''}
                    onChange={(e) => setPreferredBoutiqueId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                  >
                    {boutiques.map((b) => (
                      <option key={b.id} value={b.id} className="bg-luxora-charcoal text-luxora-white">
                        {b.name} ({b.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Delivery / Residential Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">PIN / ZIP</label>
                  <input
                    type="text"
                    required
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-6 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
              >
                {isUpdatingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="space-y-8">
          <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border shadow-xl">
            <h3 className="font-serif text-lg font-bold text-luxora-white mb-6">
              Change Security Password
            </h3>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className="w-full py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold border border-luxora-gold text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-all"
              >
                {isChangingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
