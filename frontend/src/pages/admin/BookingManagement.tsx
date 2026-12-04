import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle,
  XCircle,
  UserCheck,
  Eye,
  Calendar,
  Clock,
  Building,
  Shield,
  FileText,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Booking, Staff, InventoryItem } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function BookingManagement() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [staffList, setStaffList] = useState<Staff[]>([]);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Modals
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<string>('');
  const [statusComment, setStatusComment] = useState('');
  const [availableUnits, setAvailableUnits] = useState<InventoryItem[]>([]);
  const [selectedInventoryId, setSelectedInventoryId] = useState<string>('');
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');

  useEffect(() => {
    fetchStaff();
    fetchBookings();
  }, [statusFilter]);

  const fetchStaff = async () => {
    try {
      const res = await api.get('/staff');
      setStaffList(res.data.staff || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;

      const res = await api.get('/bookings', { params });
      setBookings(res.data.bookings || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings();
  };

  const openStatusModal = async (booking: Booking, status: string) => {
    setSelectedBooking(booking);
    setTargetStatus(status);
    setStatusComment('');
    setSelectedInventoryId('');

    if (status === 'confirmed') {
      try {
        const res = await api.get(`/inventory?watchId=${booking.watch_id}&status=available`);
        setAvailableUnits(res.data.inventory || []);
        if (res.data.inventory?.length > 0) {
          setSelectedInventoryId(res.data.inventory[0].id.toString());
        }
      } catch (err) {
        setAvailableUnits([]);
      }
    }

    setIsStatusModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    try {
      await api.put(`/bookings/${selectedBooking.id}/status`, {
        status: targetStatus,
        inventoryId: selectedInventoryId ? parseInt(selectedInventoryId, 10) : undefined,
        comment: statusComment || `Booking status updated to ${targetStatus} by concierge`,
        cancellationReason: targetStatus === 'cancelled' || targetStatus === 'rejected' ? statusComment : undefined,
      });

      showToast('success', `Booking ${selectedBooking.booking_reference} marked as ${targetStatus}.`);
      setIsStatusModalOpen(false);
      fetchBookings();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to update booking status.');
    }
  };

  const openAssignModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setSelectedStaffId(booking.assigned_staff_id ? booking.assigned_staff_id.toString() : '');
    setIsAssignModalOpen(true);
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking || !selectedStaffId) return;

    try {
      await api.put(`/bookings/${selectedBooking.id}/assign-staff`, {
        staffId: parseInt(selectedStaffId, 10),
      });
      showToast('success', 'Staff specialist assigned successfully.');
      setIsAssignModalOpen(false);
      fetchBookings();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to assign staff.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Reservation & Viewing Management</h1>
          <p className="text-gray-400 text-sm mt-1">
            Oversee bespoke watch appointments, allocate physical vault pieces, and assign dedicated horological specialists
          </p>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search booking reference (e.g. LUX-2026-00001), customer, model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2 text-xs focus:border-gold focus:outline-none uppercase tracking-wider"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>

            <button
              type="submit"
              className="bg-neutral-800 hover:bg-neutral-700 text-white px-5 py-2 text-xs uppercase tracking-wider font-semibold transition"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Querying VIP client reservations..." />
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No luxury watch reservations found matching the criteria.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Reference</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Timepiece</th>
                <th className="py-3.5 px-4">Schedule</th>
                <th className="py-3.5 px-4">Boutique</th>
                <th className="py-3.5 px-4">Specialist</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {bookings.map((bk) => (
                <tr key={bk.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-gold text-xs">
                    {bk.booking_reference}
                    <div className="text-[10px] text-gray-500 uppercase mt-0.5">{bk.booking_type}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-white">{bk.customer_name || 'VIP Patron'}</div>
                    <div className="text-xs text-gray-500">{bk.customer_phone}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{bk.model_name}</div>
                    <div className="text-xs text-gray-400 font-mono">
                      {bk.brand_name} • {bk.reference_number}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono">
                    <div className="text-white">{formatDate(bk.booking_date)}</div>
                    <div className="text-gold">{bk.preferred_time}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <div className="text-white">{bk.boutique_name}</div>
                    <div className="text-gray-500">{bk.boutique_city}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {bk.staff_name ? (
                      <span className="text-gray-300 font-medium">{bk.staff_name}</span>
                    ) : (
                      <span className="text-amber-500/80 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <LuxuryBadge variant={bk.status}>{bk.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={() => openAssignModal(bk)}
                        className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                        title="Assign Horological Specialist"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>

                      {bk.status === 'pending' && (
                        <>
                          <button
                            onClick={() => openStatusModal(bk, 'confirmed')}
                            className="p-1.5 text-emerald-400 hover:bg-emerald-950/40 transition"
                            title="Confirm Reservation & Lock Inventory"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openStatusModal(bk, 'rejected')}
                            className="p-1.5 text-rose-400 hover:bg-rose-950/40 transition"
                            title="Reject Reservation"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {bk.status === 'confirmed' && (
                        <>
                          <button
                            onClick={() => openStatusModal(bk, 'completed')}
                            className="px-2 py-1 text-[11px] uppercase tracking-wider bg-gold hover:bg-gold-light text-black font-semibold transition"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => openStatusModal(bk, 'cancelled')}
                            className="p-1.5 text-rose-400 hover:bg-rose-950/40 transition"
                            title="Cancel Booking & Unlock Inventory"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assign Staff Modal */}
      {isAssignModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Assign Horological Specialist
              </h2>
              <button onClick={() => setIsAssignModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignStaff} className="space-y-4">
              <div className="p-3 bg-[#0B0B0B] border border-neutral-800 text-xs space-y-1">
                <div className="text-gray-400">Booking: <span className="text-gold font-mono">{selectedBooking.booking_reference}</span></div>
                <div className="text-white font-medium">{selectedBooking.model_name}</div>
                <div className="text-gray-500">{selectedBooking.boutique_name}</div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Select Specialist
                </label>
                <select
                  required
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  <option value="">-- Choose Specialist --</option>
                  {staffList.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.full_name} ({st.designation} - {st.boutique_name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {isStatusModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Update Status to: <span className="uppercase text-gold">{targetStatus}</span>
              </h2>
              <button onClick={() => setIsStatusModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div className="p-3 bg-[#0B0B0B] border border-neutral-800 text-xs space-y-1">
                <div className="text-gray-400">Reference: <span className="text-white font-mono">{selectedBooking.booking_reference}</span></div>
                <div className="text-white font-medium">{selectedBooking.model_name}</div>
              </div>

              {targetStatus === 'confirmed' && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                    Allocate Serialized Inventory Unit *
                  </label>
                  {availableUnits.length === 0 ? (
                    <div className="p-3 bg-rose-950/30 border border-rose-800 text-rose-400 text-xs">
                      No physical units currently marked 'available' for this timepiece. You can still confirm, but inventory will not lock a unit until one is added.
                    </div>
                  ) : (
                    <select
                      value={selectedInventoryId}
                      onChange={(e) => setSelectedInventoryId(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                    >
                      {availableUnits.map((u) => (
                        <option key={u.id} value={u.id}>
                          Serial: {u.serial_number} ({u.condition_grade} - {u.boutique_name})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  {targetStatus === 'cancelled' || targetStatus === 'rejected'
                    ? 'Reason for Cancellation / Rejection *'
                    : 'Internal Note / Concierge Comment'}
                </label>
                <textarea
                  rows={3}
                  required={targetStatus === 'cancelled' || targetStatus === 'rejected'}
                  value={statusComment}
                  onChange={(e) => setStatusComment(e.target.value)}
                  placeholder="Provide brief commentary for audit logs..."
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsStatusModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Apply Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}