import React, { useState, useEffect } from 'react';
import { Package, ShieldCheck, CheckCircle, Search, UserCheck, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Booking } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function WatchHandover() {
  const { showToast } = useToast();
  const [confirmedBookings, setConfirmedBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [handoverNotes, setHandoverNotes] = useState(
    'Box, papers, international warranty card, and COSC chronometer certificate officially handed over to client after bracelet fitting.'
  );

  useEffect(() => {
    fetchConfirmedBookings();
  }, []);

  const fetchConfirmedBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/staff/assigned-bookings');
      const all: Booking[] = res.data.bookings || [];
      const confirmed = all.filter((b) => b.status === 'confirmed');
      setConfirmedBookings(confirmed);
      if (confirmed.length > 0) {
        setSelectedBookingId(confirmed[0].id.toString());
      }
    } catch (err) {
      showToast('error', 'Failed to retrieve confirmed reservations for handover.');
    } finally {
      setLoading(false);
    }
  };

  const selectedBooking = confirmedBookings.find((b) => b.id.toString() === selectedBookingId);

  const handleExecuteHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) {
      showToast('error', 'Please select a confirmed booking to fulfill handover.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/staff/handover', {
        bookingId: selectedBooking.id,
        inventoryId: selectedBooking.inventory_id,
        notes: handoverNotes,
      });

      showToast('success', res.data.message || 'Timepiece officially handed over to patron.');
      setSelectedBookingId('');
      fetchConfirmedBookings();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to complete handover transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Querying vault handovers ready for fulfillment..." />;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Luxury Watch Handover Protocol</h1>
        <p className="text-gray-400 text-sm mt-1">
          Atomic database transaction: Fulfill VIP client handover, release serialized vault stock, and transition physical inventory unit to SOLD
        </p>
      </div>

      {confirmedBookings.length === 0 ? (
        <div className="bg-[#171717] border border-neutral-800 p-12 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 text-gold mx-auto" />
          <h2 className="text-xl font-serif text-white">No Handover Units Pending</h2>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            All confirmed VIP watch reservations have been fulfilled, or there are no confirmed reservations awaiting delivery at your boutique today.
          </p>
        </div>
      ) : (
        <form onSubmit={handleExecuteHandover} className="space-y-6">
          {/* Booking Selector */}
          <div className="bg-[#171717] p-6 border border-neutral-800 space-y-4">
            <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3 flex items-center space-x-2">
              <Package className="w-4 h-4 text-gold" />
              <span>Step 1: Select Confirmed VIP Reservation</span>
            </h2>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Confirmed Reservation Queue
              </label>
              <select
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-3 text-sm focus:border-gold focus:outline-none font-mono"
              >
                {confirmedBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.booking_reference} — Patron: {b.customer_name} ({b.model_name} • Serial: {b.serial_number || 'Vault Assigned'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Details & Verification Checklist */}
          {selectedBooking && (
            <div className="bg-[#171717] p-6 border border-neutral-800 space-y-6">
              <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-gold" />
                <span>Step 2: Physical Verification Dossier</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#0B0B0B] p-5 border border-neutral-800 text-xs">
                <div className="space-y-2">
                  <div className="text-gray-400 uppercase tracking-wider font-semibold">Client Details</div>
                  <div className="text-white font-medium text-sm">{selectedBooking.customer_name}</div>
                  <div className="text-gray-400">Email: <span className="text-gray-200">{selectedBooking.customer_email}</span></div>
                  <div className="text-gray-400">Phone: <span className="text-gray-200 font-mono">{selectedBooking.customer_phone}</span></div>
                </div>

                <div className="space-y-2">
                  <div className="text-gray-400 uppercase tracking-wider font-semibold">Allocated Timepiece</div>
                  <div className="text-white font-medium text-sm">{selectedBooking.model_name}</div>
                  <div className="text-gray-400 font-mono">Reference: <span className="text-gold">{selectedBooking.reference_number}</span></div>
                  <div className="text-gray-400 font-mono">
                    Serial Number: <span className="text-emerald-400 font-bold">{selectedBooking.serial_number || 'Pre-allocated'}</span>
                  </div>
                </div>
              </div>

              {/* Specialist Verification Checklist */}
              <div className="space-y-2.5">
                <div className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2">
                  Pre-Handover Verification Protocol
                </div>
                <label className="flex items-center space-x-3 text-xs text-gray-300">
                  <input type="checkbox" required defaultChecked className="w-4 h-4 rounded text-gold bg-neutral-900 border-neutral-700 focus:ring-gold" />
                  <span>Physical timepiece inspected for flawless condition under loupe (Calibre running, zero scratches).</span>
                </label>
                <label className="flex items-center space-x-3 text-xs text-gray-300">
                  <input type="checkbox" required defaultChecked className="w-4 h-4 rounded text-gold bg-neutral-900 border-neutral-700 focus:ring-gold" />
                  <span>Serial number stamped on watch case matches certificate card and warranty NFC tag.</span>
                </label>
                <label className="flex items-center space-x-3 text-xs text-gray-300">
                  <input type="checkbox" required defaultChecked className="w-4 h-4 rounded text-gold bg-neutral-900 border-neutral-700 focus:ring-gold" />
                  <span>Presentation wooden box, leather travel pouch, manuals, and papers presented to client.</span>
                </label>
              </div>

              {/* Handover Notes */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Handover Notes & Client Sign-off Commentary
                </label>
                <textarea
                  rows={3}
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-3 text-xs focus:border-gold focus:outline-none"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-neutral-800 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-8 py-3 text-xs uppercase tracking-wider font-semibold transition disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{submitting ? 'Committing Database Transaction...' : 'Fulfill & Finalize Handover'}</span>
                </button>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}