import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, UserCheck, CheckCircle, XCircle, Building2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Appointment, Staff } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatDate } from '../../utils/formatters';

export default function AppointmentManagement() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [staffList, setStaffList] = useState<Staff[]>([]);

  // Filter
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Modals
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');

  useEffect(() => {
    fetchStaff();
    fetchAppointments();
  }, [statusFilter]);

  const fetchStaff = async () => {
    try {
      const res = await api.get('/staff');
      setStaffList(res.data.staff || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/appointments');
      let data: Appointment[] = res.data.appointments || [];
      if (statusFilter) {
        data = data.filter((a) => a.status === statusFilter);
      }
      if (search) {
        const term = search.toLowerCase();
        data = data.filter(
          (a) =>
            a.appointment_reference?.toLowerCase().includes(term) ||
            a.customer_name?.toLowerCase().includes(term) ||
            a.boutique_name?.toLowerCase().includes(term)
        );
      }
      setAppointments(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve boutique appointments.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      showToast('success', `Appointment marked as ${status}.`);
      fetchAppointments();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to update appointment status.');
    }
  };

  const openAssignModal = (appt: Appointment) => {
    setSelectedAppt(appt);
    setSelectedStaffId(appt.assigned_staff_id ? appt.assigned_staff_id.toString() : '');
    setIsStaffModalOpen(true);
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppt || !selectedStaffId) return;

    try {
      await api.put(`/appointments/${selectedAppt.id}`, {
        assignedStaffId: parseInt(selectedStaffId, 10),
      });
      showToast('success', 'Staff specialist assigned to appointment.');
      setIsStaffModalOpen(false);
      fetchAppointments();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to assign staff.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Boutique Appointment Management</h1>
        <p className="text-gray-400 text-sm mt-1">
          Coordinate private salon consultations, VIP viewings, and bespoke horological appointments
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search appointment reference, patron, boutique..."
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
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Retrieving appointment ledger..." />
      ) : appointments.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No appointments recorded in the system.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Appointment Ref</th>
                <th className="py-3.5 px-4">Patron Details</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Boutique Salon</th>
                <th className="py-3.5 px-4">Purpose</th>
                <th className="py-3.5 px-4">Dedicated Specialist</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-gold text-xs">
                    {appt.appointment_reference}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-white">{appt.customer_name || 'VIP Patron'}</div>
                    <div className="text-xs text-gray-500">{appt.customer_phone || appt.customer_email}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">
                    <div className="text-white">{formatDate(appt.appointment_date)}</div>
                    <div className="text-gold">{appt.preferred_time}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <div className="text-white">{appt.boutique_name}</div>
                    <div className="text-gray-500">{appt.boutique_city}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300 capitalize">
                    {appt.purpose?.replace(/_/g, ' ') || 'Viewing'}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {appt.staff_name ? (
                      <span className="text-gray-300 font-medium">{appt.staff_name}</span>
                    ) : (
                      <span className="text-amber-500/80 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <LuxuryBadge variant={appt.status}>{appt.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={() => openAssignModal(appt)}
                        className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                        title="Assign Specialist"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>

                      {appt.status === 'pending' && (
                        <button
                          onClick={() => updateStatus(appt.id, 'confirmed')}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-950/40 transition"
                          title="Confirm Appointment"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {appt.status === 'confirmed' && (
                        <button
                          onClick={() => updateStatus(appt.id, 'completed')}
                          className="px-2 py-1 text-[11px] uppercase tracking-wider bg-gold hover:bg-gold-light text-black font-semibold transition"
                        >
                          Complete
                        </button>
                      )}

                      {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                        <button
                          onClick={() => updateStatus(appt.id, 'cancelled')}
                          className="p-1.5 text-rose-400 hover:bg-rose-950/40 transition"
                          title="Cancel"
                        >
                          <XCircle className="w-4 h-4" />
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

      {/* Assign Modal */}
      {isStaffModalOpen && selectedAppt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Assign Specialist
              </h2>
              <button onClick={() => setIsStaffModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignStaff} className="space-y-4">
              <div className="p-3 bg-[#0B0B0B] border border-neutral-800 text-xs space-y-1">
                <div className="text-gray-400">Appointment: <span className="text-gold font-mono">{selectedAppt.appointment_reference}</span></div>
                <div className="text-white font-medium">{selectedAppt.customer_name}</div>
                <div className="text-gray-500">{selectedAppt.boutique_name} • {selectedAppt.preferred_time}</div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                  Select Horological Specialist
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
                  onClick={() => setIsStaffModalOpen(false)}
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
    </div>
  );
}