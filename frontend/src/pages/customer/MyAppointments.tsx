import React, { useState, useEffect } from 'react';
import { Clock, Calendar, MapPin, Plus, XCircle } from 'lucide-react';
import { Appointment } from '../../types';
import { formatDate } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { AppointmentModal } from '../../components/common/AppointmentModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const MyAppointments: React.FC = () => {
  const { success, error } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchAppointments = () => {
    setIsLoading(true);
    api.get('/appointments')
      .then((res) => {
        if (res.data.success) {
          setAppointments(res.data.appointments);
        }
      })
      .catch((err) => console.error('Error fetching customer appointments:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async (id: number) => {
    if (!window.confirm('Are you sure you wish to cancel this scheduled salon viewing?')) return;
    try {
      const res = await api.delete(`/appointments/${id}`);
      if (res.data.success) {
        success('Appointment Cancelled', 'Your salon schedule has been updated.');
        fetchAppointments();
      }
    } catch {
      error('Error', 'Failed to cancel appointment.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            Salon Reservations
          </span>
          <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
            My Boutique Appointments
          </h1>
          <p className="text-xs text-luxora-muted mt-1">
            Scheduled consultations in our private boutique suites.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
        >
          <Plus className="w-4 h-4" /> Schedule New Visit
        </button>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading Appointments..." />
      ) : appointments.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <Clock className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">No Appointments Scheduled</h3>
          <p className="text-xs text-luxora-muted">Reserve private salon time with our horological specialists.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-block mt-2 px-6 py-2 rounded-xl bg-luxora-gold text-luxora-black text-xs font-semibold"
          >
            Schedule Private Visit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="p-6 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col justify-between space-y-4 hover:border-luxora-gold/40 transition-colors shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-luxora-gold">
                    {apt.appointment_reference}
                  </span>
                  <LuxuryBadge status={apt.status} />
                </div>

                <div>
                  <h3 className="font-serif text-lg font-bold text-luxora-white">{apt.boutique_name}</h3>
                  <p className="text-xs text-luxora-muted flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-luxora-gold" /> {apt.boutique_city}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-luxora-surface/60 border border-luxora-border space-y-1 text-xs">
                  <p className="text-luxora-white font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-luxora-gold" /> {formatDate(apt.appointment_date)}
                  </p>
                  <p className="text-luxora-lightGray flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-luxora-gold" /> {apt.appointment_time} ({apt.duration_minutes} mins)
                  </p>
                  <p className="text-[11px] text-luxora-muted pt-1">Party: {apt.guest_count} Guest(s)</p>
                </div>

                {apt.notes && (
                  <p className="text-[11px] text-luxora-muted italic border-l-2 border-luxora-gold pl-2.5">
                    &ldquo;{apt.notes}&rdquo;
                  </p>
                )}
              </div>

              {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                <div className="pt-3 border-t border-luxora-border flex justify-end">
                  <button
                    onClick={() => handleCancelAppointment(apt.id)}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Cancel Appointment
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchAppointments()}
      />
    </div>
  );
};
