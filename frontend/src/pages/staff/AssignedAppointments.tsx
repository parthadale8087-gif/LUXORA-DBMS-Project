import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, CheckCircle, XCircle, Building2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Appointment } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatDate } from '../../utils/formatters';

export default function AssignedAppointments() {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/staff/assigned-appointments');
      let data: Appointment[] = res.data.appointments || [];
      if (search) {
        const term = search.toLowerCase();
        data = data.filter(
          (a) =>
            a.appointment_reference?.toLowerCase().includes(term) ||
            a.customer_name?.toLowerCase().includes(term)
        );
      }
      setAppointments(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve assigned appointments.');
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
      showToast('error', err.response?.data?.message || 'Failed to update appointment.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Assigned Salon Appointments</h1>
        <p className="text-gray-400 text-sm mt-1">
          Private viewing appointments and bespoke horological consultations scheduled at your salon
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search appointment reference, patron name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Retrieving your salon appointment calendar..." />
      ) : appointments.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No appointments currently assigned to you.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Appointment Ref</th>
                <th className="py-3.5 px-4">Patron Details</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Purpose</th>
                <th className="py-3.5 px-4">Special Requests</th>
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
                    <div className="font-semibold text-white">{appt.customer_name}</div>
                    <div className="text-xs text-gray-500">{appt.customer_phone || appt.customer_email}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">
                    <div className="text-white">{formatDate(appt.appointment_date)}</div>
                    <div className="text-gold">{appt.preferred_time}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs capitalize text-gray-300">
                    {appt.purpose?.replace(/_/g, ' ') || 'Viewing'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-400 max-w-xs truncate">
                    {appt.notes || 'None specified'}
                  </td>
                  <td className="py-3.5 px-4">
                    <LuxuryBadge variant={appt.status}>{appt.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      {appt.status === 'scheduled' || appt.status === 'pending' ? (
                        <button
                          onClick={() => updateStatus(appt.id, 'confirmed')}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-950/40 transition"
                          title="Confirm Appointment"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      ) : null}

                      {appt.status === 'confirmed' && (
                        <button
                          onClick={() => updateStatus(appt.id, 'completed')}
                          className="px-2.5 py-1 text-xs uppercase tracking-wider bg-gold hover:bg-gold-light text-black font-semibold transition"
                        >
                          Complete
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