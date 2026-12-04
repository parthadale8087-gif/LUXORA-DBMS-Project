import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Users, AlertCircle } from 'lucide-react';
import { Boutique } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBoutiqueId?: number;
  onSuccess?: (ref: string) => void;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  defaultBoutiqueId,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [boutiqueId, setBoutiqueId] = useState<number>(defaultBoutiqueId || 1);
  const [appointmentDate, setAppointmentDate] = useState<string>('');
  const [appointmentTime, setAppointmentTime] = useState<string>('15:00');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    api.get('/boutiques').then((res) => {
      if (res.data.success) {
        setBoutiques(res.data.boutiques);
        if (!defaultBoutiqueId && res.data.boutiques.length > 0) {
          setBoutiqueId(res.data.boutiques[0].id);
        }
      }
    });

    const d = new Date();
    d.setDate(d.getDate() + 2);
    setAppointmentDate(d.toISOString().split('T')[0]);
  }, [isOpen, defaultBoutiqueId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!user) {
      setErrorMessage('Please sign in to schedule an exclusive salon viewing.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/appointments', {
        boutiqueId: Number(boutiqueId),
        appointmentDate,
        appointmentTime,
        durationMinutes: 60,
        guestCount: Number(guestCount),
        notes,
      });

      if (res.data.success) {
        success('Appointment Confirmed', `Reference: ${res.data.appointment.appointmentReference}`);
        onSuccess?.(res.data.appointment.appointmentReference);
        onClose();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to schedule appointment.';
      setErrorMessage(msg);
      error('Appointment Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-luxora-charcoal border border-luxora-borderGold rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className="px-6 py-5 border-b border-luxora-border flex items-center justify-between bg-luxora-surface/50">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-luxora-gold block font-medium">
              Private Salon Visit
            </span>
            <h2 className="font-serif text-xl font-medium text-luxora-white">
              Schedule Boutique Consultation
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-luxora-muted hover:text-luxora-white hover:bg-luxora-card transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Select Boutique Salon
            </label>
            <div className="relative">
              <select
                value={boutiqueId}
                onChange={(e) => setBoutiqueId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none appearance-none"
              >
                {boutiques.map((b) => (
                  <option key={b.id} value={b.id} className="bg-luxora-charcoal text-luxora-white">
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
                Visit Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={appointmentDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none"
                  required
                />
                <Calendar className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
                Preferred Time
              </label>
              <div className="relative">
                <select
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none appearance-none"
                >
                  <option value="11:00">11:00 AM</option>
                  <option value="12:30">12:30 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:30">03:30 PM</option>
                  <option value="17:00">05:00 PM</option>
                  <option value="18:30">06:30 PM</option>
                </select>
                <Clock className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Party Size (Guests)
            </label>
            <div className="relative">
              <select
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none appearance-none"
              >
                <option value={1}>1 Guest (Solo Private Appointment)</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests (VIP Salon)</option>
              </select>
              <Users className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Horological Interests or Specific Calibres
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Interested in seeing perpetual calendars, tourbillon complications..."
              className="w-full px-3.5 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none resize-none placeholder:text-luxora-muted/50"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-xs uppercase font-medium tracking-wider text-luxora-lightGray hover:text-luxora-white border border-luxora-border hover:border-luxora-muted transition-colors"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !user}
              className="px-6 py-2.5 rounded-lg text-xs uppercase font-semibold tracking-wider bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-gold-subtle"
            >
              {isSubmitting ? 'Confirming...' : 'Schedule Salon Visit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
