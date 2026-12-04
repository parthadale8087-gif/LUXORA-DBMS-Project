import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  ShieldCheck,
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import { Booking } from '../../types';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const BookingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { success, error } = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);

  const fetchBooking = () => {
    setIsLoading(true);
    api.get(`/bookings/${id}`)
      .then((res) => {
        if (res.data.success) {
          setBooking(res.data.booking);
        }
      })
      .catch((err) => console.error('Error fetching booking dossier:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;

    setIsCancelling(true);
    try {
      const res = await api.post(`/bookings/${booking.id}/cancel`, {
        reason: cancelReason,
      });

      if (res.data.success) {
        success('Booking Cancelled', 'Your reservation was cancelled and inventory released.');
        setShowCancelModal(false);
        fetchBooking();
      }
    } catch (err: any) {
      error('Error', err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Loading Booking Dossier..." />;
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl text-luxora-white">Booking Not Found</h2>
        <Link to="/customer/bookings" className="text-luxora-gold hover:underline text-xs">
          Return to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link
            to="/customer/bookings"
            className="inline-flex items-center gap-1.5 text-xs text-luxora-muted hover:text-luxora-white mb-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back to My Bookings
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-bold text-luxora-white">
              Reservation {booking.booking_reference}
            </h1>
            <LuxuryBadge status={booking.status} />
          </div>
        </div>

        {booking.status !== 'cancelled' && booking.status !== 'completed' && (
          <button
            onClick={() => setShowCancelModal(true)}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-red-400 border border-red-900/60 hover:bg-red-950/40 transition-colors"
          >
            Cancel Reservation
          </button>
        )}
      </div>

      {/* Main Grid: Watch info & Boutique details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Watch Dossier Card */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <img
            src={booking.primary_image_url || 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=600&q=80'}
            alt=""
            className="w-full aspect-square object-cover rounded-xl border border-luxora-border bg-luxora-black"
          />
          <div>
            <span className="text-[10px] uppercase tracking-widest text-luxora-gold font-semibold">
              {booking.brand_name}
            </span>
            <h3 className="font-serif text-lg font-bold text-luxora-white">{booking.model_name}</h3>
            <p className="font-mono text-xs text-luxora-muted">Ref. {booking.reference_number}</p>
          </div>
          <div className="pt-2 border-t border-luxora-border flex justify-between items-baseline">
            <span className="text-xs text-luxora-muted">Retail Valuation</span>
            <span className="font-serif text-lg font-bold text-luxora-gold">
              {formatCurrency(booking.price)}
            </span>
          </div>
          <Link
            to={`/collection/${booking.watch_id}`}
            className="block text-center py-2 rounded-lg text-xs font-semibold border border-luxora-border text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors"
          >
            Full Watch Specifications
          </Link>
        </div>

        {/* Reservation Details & Location */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
            <h3 className="font-serif text-lg font-bold text-luxora-white border-b border-luxora-border pb-3">
              Boutique Salon & Viewing Schedule
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-luxora-muted block">Boutique Salon</span>
                <span className="font-semibold text-luxora-white text-sm">{booking.boutique_name}</span>
                <p className="text-luxora-muted mt-1">{booking.boutique_address}, {booking.boutique_city}</p>
              </div>
              <div>
                <span className="text-luxora-muted block">Scheduled Date & Time</span>
                <span className="font-semibold text-luxora-white text-sm">
                  {formatDate(booking.booking_date)} at {booking.preferred_time}
                </span>
                <p className="text-luxora-gold mt-1 uppercase text-[10px] tracking-wider font-semibold">
                  Service Type: {booking.booking_type}
                </p>
              </div>
              <div>
                <span className="text-luxora-muted block">Allocated Physical Inventory</span>
                {booking.serial_number ? (
                  <span className="font-mono text-emerald-400 font-bold">Serial #{booking.serial_number}</span>
                ) : (
                  <span className="text-luxora-muted italic">Allocating upon salon confirmation</span>
                )}
              </div>
              <div>
                <span className="text-luxora-muted block">Assigned Horological Specialist</span>
                <span className="font-semibold text-luxora-white">
                  {booking.staff_name || 'Designated Salon Concierge'}
                </span>
              </div>
            </div>

            {booking.special_instructions && (
              <div className="pt-3 border-t border-luxora-border">
                <span className="text-xs text-luxora-muted block mb-1">Special Client Requests:</span>
                <p className="text-xs text-luxora-lightGray/90 italic bg-luxora-surface/60 p-3 rounded-lg border border-luxora-border">
                  &ldquo;{booking.special_instructions}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Chronological Status Audit Timeline (booking_status_history) */}
          <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
            <h3 className="font-serif text-lg font-bold text-luxora-white border-b border-luxora-border pb-3">
              Status Progression Timeline
            </h3>

            {booking.history && booking.history.length > 0 ? (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-luxora-border">
                {booking.history.map((hist, idx) => (
                  <div key={hist.id || idx} className="relative text-xs space-y-1">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-luxora-gold ring-4 ring-luxora-card" />
                    <div className="flex items-center gap-2">
                      <span className="font-semibold uppercase tracking-wider text-luxora-gold">
                        {hist.new_status}
                      </span>
                      <span className="text-[10px] text-luxora-muted font-mono">
                        {formatDateTime(hist.created_at)}
                      </span>
                    </div>
                    <p className="text-luxora-lightGray/90">{hist.comment || 'Status transitioned'}</p>
                    {hist.changed_by_email && (
                      <p className="text-[10px] text-luxora-muted">Logged by: {hist.changed_by_email}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-luxora-muted">No timeline log records recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md bg-luxora-charcoal border border-luxora-borderGold rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-luxora-white">Cancel Reservation</h3>
            <p className="text-xs text-luxora-muted">
              Confirm cancellation of {booking.booking_reference}. Database triggers will immediately restore any allocated watch serial numbers to available inventory.
            </p>
            <form onSubmit={handleCancel} className="space-y-4">
              <div>
                <label className="block text-xs uppercase text-luxora-muted mb-1">Reason</label>
                <textarea
                  rows={3}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="State cancellation reason..."
                  className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none resize-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2 rounded-lg text-xs text-luxora-lightGray border border-luxora-border"
                >
                  Keep
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
                >
                  {isCancelling ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
