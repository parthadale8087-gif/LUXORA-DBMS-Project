import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Clock, Package, Eye } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Booking } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatDate } from '../../utils/formatters';

export default function AssignedBookings() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAssignedBookings();
  }, [statusFilter]);

  const fetchAssignedBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/staff/assigned-bookings');
      let data: Booking[] = res.data.bookings || [];
      if (statusFilter) {
        data = data.filter((b) => b.status === statusFilter);
      }
      if (search) {
        const term = search.toLowerCase();
        data = data.filter(
          (b) =>
            b.booking_reference.toLowerCase().includes(term) ||
            b.customer_name?.toLowerCase().includes(term) ||
            b.model_name?.toLowerCase().includes(term)
        );
      }
      setBookings(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve assigned bookings.');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (id: number, status: string) => {
    try {
      await api.put(`/bookings/${id}/status`, {
        status,
        comment: `Updated to ${status} by assigned horological specialist`,
      });
      showToast('success', `Booking status changed to ${status}.`);
      fetchAssignedBookings();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to update booking.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Assigned Watch Bookings</h1>
        <p className="text-gray-400 text-sm mt-1">
          Review VIP reservations, check timepiece availability, and confirm boutique viewing sessions
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search reference, patron, timepiece..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2 text-xs focus:border-gold focus:outline-none uppercase tracking-wider"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Retrieving your assigned watch schedules..." />
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No bookings assigned to your schedule match the criteria.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Booking Ref</th>
                <th className="py-3.5 px-4">Patron Details</th>
                <th className="py-3.5 px-4">Watch Model</th>
                <th className="py-3.5 px-4">Scheduled Date</th>
                <th className="py-3.5 px-4">Preferred Time</th>
                <th className="py-3.5 px-4">Vault Serial #</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {bookings.map((bk) => (
                <tr key={bk.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-gold text-xs">
                    {bk.booking_reference}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{bk.customer_name}</div>
                    <div className="text-xs text-gray-500">{bk.customer_phone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{bk.model_name}</div>
                    <div className="text-xs text-gray-400 font-mono">{bk.brand_name} • {bk.reference_number}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-white">
                    {formatDate(bk.booking_date)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gold">
                    {bk.preferred_time}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-300">
                    {bk.serial_number || <span className="text-amber-500/80 italic">Unassigned</span>}
                  </td>
                  <td className="py-3.5 px-4">
                    <LuxuryBadge variant={bk.status}>{bk.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {bk.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateBookingStatus(bk.id, 'confirmed')}
                            className="p-1.5 text-emerald-400 hover:bg-emerald-950/40 transition"
                            title="Confirm Booking"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => updateBookingStatus(bk.id, 'rejected')}
                            className="p-1.5 text-rose-400 hover:bg-rose-950/40 transition"
                            title="Reject Booking"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {bk.status === 'confirmed' && (
                        <button
                          onClick={() => updateBookingStatus(bk.id, 'completed')}
                          className="px-2.5 py-1 text-xs uppercase tracking-wider bg-gold hover:bg-gold-light text-black font-semibold transition"
                        >
                          Complete Handover
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}