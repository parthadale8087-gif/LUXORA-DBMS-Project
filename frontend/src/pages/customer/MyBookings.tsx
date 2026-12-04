import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, XCircle, Search, Filter } from 'lucide-react';
import { Booking } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const MyBookings: React.FC = () => {
  const { success, error } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Cancellation modal state
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  const fetchBookings = () => {
    setIsLoading(true);
    api.get('/bookings')
      .then((res) => {
        if (res.data.success) {
          setBookings(res.data.bookings);
        }
      })
      .catch((err) => console.error('Error fetching customer bookings:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingForCancel) return;

    setIsCancelling(true);
    try {
      const res = await api.post(`/bookings/${selectedBookingForCancel.id}/cancel`, {
        reason: cancelReason,
      });

      if (res.data.success) {
        success('Booking Cancelled', 'Your reservation was cancelled and the physical watch unit was released.');
        setSelectedBookingForCancel(null);
        setCancelReason('');
        fetchBookings();
      }
    } catch (err: any) {
      error('Cancellation Error', err.response?.data?.message || 'Failed to cancel reservation.');
    } finally {
      setIsCancelling(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchesSearch =
      b.booking_reference.toLowerCase().includes(search.toLowerCase()) ||
      (b.model_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.brand_name || '').toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Client Dossier
        </span>
        <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
          My Watch Reservations & Holds
        </h1>
        <p className="text-xs text-luxora-muted mt-1">
          Track real-time MySQL status changes, boutique allocations, and scheduled viewings.
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-luxora-gold text-luxora-black'
                  : 'bg-luxora-surface text-luxora-muted hover:text-luxora-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ref, model..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
          />
          <Search className="w-3.5 h-3.5 text-luxora-gold absolute left-3 top-2.5 pointer-events-none" />
        </div>
      </div>

      {/* Bookings Table / Cards */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading Client Bookings..." />
      ) : filteredBookings.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <Calendar className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">No Reservations Found</h3>
          <p className="text-xs text-luxora-muted">You have no watch reservations matching this filter.</p>
          <Link
            to="/collection"
            className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-luxora-gold text-luxora-black text-xs font-semibold"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((bk) => (
            <div
              key={bk.id}
              className="p-6 rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm"
            >
              <div className="flex items-center gap-5">
                <img
                  src={bk.primary_image_url || 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=200&q=80'}
                  alt=""
                  className="w-16 h-16 object-cover rounded-xl border border-luxora-border bg-luxora-black shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-luxora-gold">
                      {bk.booking_reference}
                    </span>
                    <LuxuryBadge status={bk.status} />
                  </div>
                  <h3 className="font-serif text-base font-bold text-luxora-white">
                    {bk.brand_name} {bk.model_name}
                  </h3>
                  <p className="text-xs text-luxora-muted">
                    Boutique: <span className="text-luxora-lightGray">{bk.boutique_name}</span> • Visit Date:{' '}
                    <span className="text-luxora-lightGray">{formatDate(bk.booking_date)} at {bk.preferred_time}</span>
                  </p>
                  {bk.serial_number && (
                    <p className="text-[11px] font-mono text-emerald-400">
                      Allocated Physical Unit: SN #{bk.serial_number}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-luxora-border">
                <Link
                  to={`/customer/bookings/${bk.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-luxora-border text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" /> View Dossier
                </Link>

                {bk.status !== 'cancelled' && bk.status !== 'completed' && (
                  <button
                    onClick={() => setSelectedBookingForCancel(bk)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-950/40 border border-red-900/40 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancellation Modal */}
      {selectedBookingForCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md bg-luxora-charcoal border border-luxora-borderGold rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-luxora-white">
              Cancel Luxury Reservation
            </h3>
            <p className="text-xs text-luxora-muted leading-relaxed">
              Are you sure you wish to cancel reservation{' '}
              <span className="font-mono text-luxora-gold font-bold">
                {selectedBookingForCancel.booking_reference}
              </span>
              ? Any reserved physical inventory will be immediately released back to boutique stock via MySQL database triggers.
            </p>

            <form onSubmit={handleCancelBooking} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-luxora-muted mb-1">
                  Reason for Cancellation
                </label>
                <textarea
                  rows={3}
                  required
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Schedule conflict, chosen alternate reference..."
                  className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBookingForCancel(null)}
                  className="px-4 py-2 rounded-lg text-xs text-luxora-lightGray border border-luxora-border"
                >
                  Keep Reservation
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {isCancelling ? 'Releasing Stock...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
