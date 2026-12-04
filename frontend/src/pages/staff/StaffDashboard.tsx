import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, Package, ArrowRight, UserCheck, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Booking, Appointment } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatDate } from '../../utils/formatters';

export default function StaffDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [assignedBookings, setAssignedBookings] = useState<Booking[]>([]);
  const [assignedAppointments, setAssignedAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    fetchStaffWorkload();
  }, []);

  const fetchStaffWorkload = async () => {
    try {
      setLoading(true);
      const [bkRes, aptRes] = await Promise.all([
        api.get('/staff/assigned-bookings'),
        api.get('/staff/assigned-appointments'),
      ]);
      setAssignedBookings(bkRes.data.bookings || []);
      setAssignedAppointments(aptRes.data.appointments || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve specialist assignments.');
    } finally {
      setLoading(false);
    }
  };

  const pendingBookings = assignedBookings.filter((b) => b.status === 'pending');
  const confirmedBookings = assignedBookings.filter((b) => b.status === 'confirmed');

  if (loading) {
    return <LoadingSpinner message="Loading specialist console..." />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-[#171717] border border-neutral-800 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="text-xs text-gold uppercase tracking-widest font-mono">
            {user?.designation || 'Horological Specialist'} • {user?.boutique_name || 'Geneva Flagship'}
          </div>
          <h1 className="text-3xl font-serif text-white tracking-wide mt-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Boutique staff portal for managing appointments, customer consultations, and watch handovers
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/staff/handover"
            className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
          >
            <Package className="w-4 h-4" />
            <span>Fulfill Handover</span>
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Pending Confirmations</div>
          <div className="text-3xl font-serif text-amber-400 font-bold mt-1">
            {pendingBookings.length}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Awaiting specialist approval</div>
        </div>

        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Confirmed Viewings</div>
          <div className="text-3xl font-serif text-gold font-bold mt-1">
            {confirmedBookings.length}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Timepieces reserved in vault</div>
        </div>

        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Scheduled Consultations</div>
          <div className="text-3xl font-serif text-white font-bold mt-1">
            {assignedAppointments.length}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Private salon visits</div>
        </div>

        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Assigned Salon Location</div>
          <div className="text-lg font-serif text-gray-200 font-bold mt-1">
            {user?.boutique_name || 'Geneva Flagship'}
          </div>
          <div className="text-[11px] text-gold font-mono mt-1">Active Duty</div>
        </div>
      </div>

      {/* Two Columns: Upcoming Bookings & Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bookings */}
        <div className="bg-[#171717] border border-neutral-800 p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
            <h2 className="text-lg font-serif text-white tracking-wide flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gold" />
              <span>Assigned Watch Bookings</span>
            </h2>
            <Link
              to="/staff/bookings"
              className="text-xs text-gold hover:underline uppercase tracking-wider flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {assignedBookings.length === 0 ? (
            <p className="text-gray-400 text-xs py-6 text-center">
              No active watch bookings assigned to your schedule.
            </p>
          ) : (
            <div className="space-y-3">
              {assignedBookings.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{b.model_name}</div>
                    <div className="text-gray-400 text-[11px]">
                      Patron: {b.customer_name} • {formatDate(b.booking_date)} at {b.preferred_time}
                    </div>
                  </div>
                  <LuxuryBadge variant={b.status}>{b.status}</LuxuryBadge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Appointments */}
        <div className="bg-[#171717] border border-neutral-800 p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
            <h2 className="text-lg font-serif text-white tracking-wide flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gold" />
              <span>Salon Appointments</span>
            </h2>
            <Link
              to="/staff/appointments"
              className="text-xs text-gold hover:underline uppercase tracking-wider flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {assignedAppointments.length === 0 ? (
            <p className="text-gray-400 text-xs py-6 text-center">
              No private salon appointments scheduled today.
            </p>
          ) : (
            <div className="space-y-3">
              {assignedAppointments.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{a.customer_name}</div>
                    <div className="text-gray-400 text-[11px]">
                      {formatDate(a.appointment_date)} at {a.appointment_time} • {a.purpose?.replace(/_/g, ' ')}
                    </div>
                  </div>
                  <LuxuryBadge variant={a.status}>{a.status}</LuxuryBadge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}