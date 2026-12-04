import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ShoppingBag,
  Heart,
  CreditCard,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { Booking, Appointment, Order } from '../../types';
import api from '../../services/api';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistCount, setWishlistCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api.get('/bookings'),
      api.get('/appointments'),
      api.get('/orders'),
      api.get('/wishlist'),
    ])
      .then(([bkRes, aptRes, ordRes, wlRes]) => {
        if (bkRes.data.success) setBookings(bkRes.data.bookings);
        if (aptRes.data.success) setAppointments(aptRes.data.appointments);
        if (ordRes.data.success) setOrders(ordRes.data.orders);
        if (wlRes.data.success) setWishlistCount(wlRes.data.items?.length || 0);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const upcomingAppointments = appointments.filter((a) => a.status === 'scheduled' || a.status === 'confirmed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-luxora-charcoal via-luxora-surface to-luxora-card border border-luxora-borderGold flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1.5">
          <span className="text-xs uppercase tracking-widest text-luxora-gold font-medium block">
            Private Client Dossier
          </span>
          <h1 className="font-serif text-3xl font-bold text-luxora-white">
            Welcome, {user?.name || 'Private Collector'}
          </h1>
          <p className="text-xs text-luxora-muted max-w-md">
            Manage your authenticated watch reservations, boutique viewing schedules, and official provenance records.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/collection"
            className="px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
          >
            Browse Vault
          </Link>
          <Link
            to="/customer/bookings"
            className="px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold border border-luxora-border text-luxora-white hover:border-luxora-gold hover:text-luxora-gold transition-colors"
          >
            My Bookings
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-luxora-card border border-luxora-border space-y-2">
          <div className="flex items-center justify-between text-luxora-gold">
            <span className="text-xs uppercase tracking-wider text-luxora-muted">Total Holds</span>
            <Calendar className="w-4 h-4" />
          </div>
          <p className="font-serif text-2xl font-bold text-luxora-white">{bookings.length}</p>
          <p className="text-[11px] text-amber-300 font-medium">{pendingBookings.length} Pending Review</p>
        </div>

        <div className="p-5 rounded-2xl bg-luxora-card border border-luxora-border space-y-2">
          <div className="flex items-center justify-between text-luxora-gold">
            <span className="text-xs uppercase tracking-wider text-luxora-muted">Salon Visits</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="font-serif text-2xl font-bold text-luxora-white">{appointments.length}</p>
          <p className="text-[11px] text-emerald-400 font-medium">{upcomingAppointments.length} Upcoming</p>
        </div>

        <div className="p-5 rounded-2xl bg-luxora-card border border-luxora-border space-y-2">
          <div className="flex items-center justify-between text-luxora-gold">
            <span className="text-xs uppercase tracking-wider text-luxora-muted">Wishlist Items</span>
            <Heart className="w-4 h-4" />
          </div>
          <p className="font-serif text-2xl font-bold text-luxora-white">{wishlistCount}</p>
          <p className="text-[11px] text-luxora-muted">Saved Timepieces</p>
        </div>

        <div className="p-5 rounded-2xl bg-luxora-card border border-luxora-border space-y-2">
          <div className="flex items-center justify-between text-luxora-gold">
            <span className="text-xs uppercase tracking-wider text-luxora-muted">Acquisitions</span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="font-serif text-2xl font-bold text-luxora-white">{orders.length}</p>
          <p className="text-[11px] text-luxora-muted">Completed Orders</p>
        </div>
      </div>

      {/* Main 2-Column Split: Active Bookings & Upcoming Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Bookings */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-luxora-border">
            <h3 className="font-serif text-lg font-bold text-luxora-white">Active Watch Reservations</h3>
            <Link to="/customer/bookings" className="text-xs text-luxora-gold hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <p className="text-xs text-luxora-muted py-8 text-center">No active watch reservations placed.</p>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 3).map((bk) => (
                <div
                  key={bk.id}
                  className="p-4 rounded-xl bg-luxora-surface/60 border border-luxora-border flex items-center justify-between gap-4"
                >
                  <img
                    src={bk.primary_image_url || 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=200&q=80'}
                    alt=""
                    className="w-12 h-12 object-cover rounded-lg border border-luxora-border shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-mono text-[10px] text-luxora-muted block">{bk.booking_reference}</span>
                    <h4 className="font-serif text-sm font-semibold text-luxora-white truncate">
                      {bk.model_name}
                    </h4>
                    <span className="text-[11px] text-luxora-muted">{bk.boutique_name} • {formatDate(bk.booking_date)}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <LuxuryBadge status={bk.status} />
                    <Link
                      to={`/customer/bookings/${bk.id}`}
                      className="block text-[11px] text-luxora-gold hover:underline mt-1.5"
                    >
                      Dossier Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Appointments */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-luxora-border">
            <h3 className="font-serif text-lg font-bold text-luxora-white">Boutique Appointments</h3>
            <Link to="/customer/appointments" className="text-xs text-luxora-gold hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {appointments.length === 0 ? (
            <p className="text-xs text-luxora-muted py-8 text-center">No boutique salon appointments scheduled.</p>
          ) : (
            <div className="space-y-3">
              {appointments.slice(0, 3).map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 rounded-xl bg-luxora-surface/60 border border-luxora-border flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-luxora-card border border-luxora-border flex items-center justify-center text-luxora-gold shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-luxora-muted block">{apt.appointment_reference}</span>
                      <h4 className="text-xs font-semibold text-luxora-white">{apt.boutique_name}</h4>
                      <p className="text-[11px] text-luxora-muted">
                        {formatDate(apt.appointment_date)} at {apt.appointment_time}
                      </p>
                    </div>
                  </div>
                  <LuxuryBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
