import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, ShieldCheck, AlertCircle } from 'lucide-react';
import { Watch, Boutique } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import api from '../../services/api';

interface BookingModalProps {
  watch: Watch | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (bookingReference: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  watch,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [boutiqueId, setBoutiqueId] = useState<number>(1);
  const [bookingDate, setBookingDate] = useState<string>('');
  const [preferredTime, setPreferredTime] = useState<string>('14:00');
  const [bookingType, setBookingType] = useState<'reservation' | 'viewing' | 'inquiry'>('reservation');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    // Fetch boutiques
    api.get('/boutiques')
      .then((res) => {
        if (res.data.success) {
          setBoutiques(res.data.boutiques);
          if (res.data.boutiques.length > 0) {
            setBoutiqueId(res.data.boutiques[0].id);
          }
        }
      })
      .catch((err) => console.error('Error loading boutiques:', err));

    // Default booking date to 3 days from now
    const d = new Date();
    d.setDate(d.getDate() + 3);
    setBookingDate(d.toISOString().split('T')[0]);
  }, [isOpen]);

  if (!isOpen || !watch) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!user) {
      setErrorMessage('Please sign in or create an account to book luxury watches.');
      return;
    }

    if (!bookingDate) {
      setErrorMessage('Please select your preferred date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        watchId: watch.id,
        boutiqueId: Number(boutiqueId),
        bookingDate,
        preferredTime,
        bookingType,
        specialInstructions,
      });

      if (res.data.success) {
        success('Reservation Placed!', `Reference: ${res.data.booking.bookingReference}`);
        onSuccess?.(res.data.booking.bookingReference);
        onClose();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to place booking reservation.';
      setErrorMessage(msg);
      error('Booking Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedBoutique = boutiques.find((b) => b.id === Number(boutiqueId));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-luxora-charcoal border border-luxora-borderGold rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-5 border-b border-luxora-border flex items-center justify-between bg-luxora-surface/50">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-luxora-gold block font-medium">
              LUXORA Concierge Service
            </span>
            <h2 className="font-serif text-xl font-medium text-luxora-white">
              Reserve Luxury Timepiece
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-luxora-muted hover:text-luxora-white hover:bg-luxora-card transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Watch Summary Bar */}
        <div className="p-4 mx-6 mt-6 rounded-xl bg-luxora-card border border-luxora-border flex items-center gap-4">
          <img
            src={watch.primary_image_url}
            alt={watch.model_name}
            className="w-16 h-16 object-cover rounded-lg border border-luxora-border shrink-0 bg-luxora-black"
          />
          <div className="flex-1 min-w-0">
            <span className="text-xs uppercase tracking-wider text-luxora-gold block">
              {watch.brand_name}
            </span>
            <h4 className="font-serif text-sm font-semibold text-luxora-white truncate">
              {watch.model_name}
            </h4>
            <p className="text-xs text-luxora-muted font-mono">Ref. {watch.reference_number}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-xs text-luxora-muted block">Boutique Price</span>
            <span className="font-serif text-lg font-bold text-luxora-gold">
              {formatCurrency(watch.price)}
            </span>
          </div>
        </div>

        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Customer info prefill */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
                Client Full Name
              </label>
              <input
                type="text"
                disabled
                value={user?.name || 'Please sign in first'}
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface/70 border border-luxora-border text-luxora-lightGray text-sm opacity-90 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
                Client Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || '—'}
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface/70 border border-luxora-border text-luxora-lightGray text-sm opacity-90 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Booking Type */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Service Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'reservation', label: 'Watch Reservation', desc: 'Hold physical unit' },
                { id: 'viewing', label: 'In-Store Viewing', desc: 'Private Salon trial' },
                { id: 'inquiry', label: 'Purchase Inquiry', desc: 'Bespoke consultation' },
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setBookingType(type.id as any)}
                  className={`p-3 rounded-lg text-left border transition-all ${
                    bookingType === type.id
                      ? 'bg-luxora-surface border-luxora-gold text-luxora-gold shadow-sm'
                      : 'bg-luxora-card border-luxora-border text-luxora-lightGray hover:border-luxora-muted'
                  }`}
                >
                  <p className="text-xs font-semibold">{type.label}</p>
                  <p className="text-[10px] text-luxora-muted mt-0.5">{type.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Boutique Selector */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Preferred Boutique Salon
            </label>
            <div className="relative">
              <select
                value={boutiqueId}
                onChange={(e) => setBoutiqueId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none appearance-none"
              >
                {boutiques.map((b) => (
                  <option key={b.id} value={b.id} className="bg-luxora-charcoal text-luxora-white">
                    {b.name} ({b.city}, {b.country})
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
            </div>
            {selectedBoutique && (
              <p className="text-[11px] text-luxora-muted mt-1">
                📍 {selectedBoutique.address}, {selectedBoutique.city} • Hours: {selectedBoutique.opening_hours}
              </p>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
                Preferred Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setBookingDate(e.target.value)}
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
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none appearance-none"
                >
                  <option value="10:30">10:30 AM (Morning Salon)</option>
                  <option value="11:30">11:30 AM</option>
                  <option value="13:00">01:00 PM (Afternoon Prive)</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:30">03:30 PM</option>
                  <option value="16:30">04:30 PM (Evening Reception)</option>
                  <option value="18:00">06:00 PM</option>
                </select>
                <Clock className="w-4 h-4 text-luxora-gold absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1.5">
              Special Requests or Champagne Hospitality
            </label>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Request Dom Pérignon reception, wrist sizing, private security escort..."
              className="w-full px-3.5 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-sm focus:border-luxora-gold focus:outline-none resize-none placeholder:text-luxora-muted/50"
            />
          </div>

          {/* Assurance footer */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-luxora-surface/40 border border-luxora-border text-[11px] text-luxora-muted">
            <ShieldCheck className="w-4 h-4 text-luxora-gold shrink-0" />
            <span>
              Real-time database allocation reserves physical inventory serial number upon confirmation.
            </span>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-xs uppercase font-medium tracking-wider text-luxora-lightGray hover:text-luxora-white border border-luxora-border hover:border-luxora-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !user}
              className="px-6 py-2.5 rounded-lg text-xs uppercase font-semibold tracking-wider bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-gold-subtle"
            >
              {isSubmitting ? 'Reserving...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
