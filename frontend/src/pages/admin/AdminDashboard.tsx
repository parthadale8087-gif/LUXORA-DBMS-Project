import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Watch,
  Tag,
  Users,
  UserCheck,
  CalendarCheck,
  Clock,
  PackageCheck,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { DashboardMetrics, AnalyticsCharts } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import api from '../../services/api';

const COLORS = ['#C8A96B', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#3B82F6'];

export const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [charts, setCharts] = useState<AnalyticsCharts | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      api.get('/admin/metrics'),
      api.get('/admin/analytics'),
    ])
      .then(([metricsRes, analyticsRes]) => {
        if (metricsRes.data.success) setMetrics(metricsRes.data.metrics);
        if (analyticsRes.data.success) setCharts(analyticsRes.data.charts);
      })
      .catch((err) => console.error('Error fetching dashboard analytics:', err))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading || !metrics || !charts) {
    return <LoadingSpinner size="lg" label="Computing Real-Time SQL Database Analytics..." />;
  }

  const kpiCards = [
    { label: 'Total Luxury Watches', value: metrics.totalLuxuryWatches, icon: Watch, color: 'text-luxora-gold', path: '/admin/watches' },
    { label: 'Luxury Brands', value: metrics.totalBrands, icon: Tag, color: 'text-emerald-400', path: '/admin/brands' },
    { label: 'Total Customers', value: metrics.totalCustomers, icon: Users, color: 'text-blue-400', path: '/admin/customers' },
    { label: 'Horological Staff', value: metrics.totalStaff, icon: UserCheck, color: 'text-purple-400', path: '/admin/staff' },
    { label: 'Total Bookings', value: metrics.totalBookings, icon: CalendarCheck, color: 'text-amber-400', path: '/admin/bookings' },
    { label: 'Pending Bookings', value: metrics.pendingBookings, icon: Clock, color: 'text-amber-500', path: '/admin/bookings?status=pending' },
    { label: 'Confirmed Bookings', value: metrics.confirmedBookings, icon: ShieldCheck, color: 'text-emerald-400', path: '/admin/bookings?status=confirmed' },
    { label: 'Completed Handover', value: metrics.completedBookings, icon: TrendingUp, color: 'text-blue-400', path: '/admin/bookings?status=completed' },
    { label: 'Available Stock Units', value: metrics.availableWatches, icon: PackageCheck, color: 'text-emerald-400', path: '/admin/inventory?status=available' },
    { label: 'Reserved Physical Units', value: metrics.reservedWatches, icon: Clock, color: 'text-amber-400', path: '/admin/inventory?status=reserved' },
    { label: 'Sold Timepieces', value: metrics.soldWatches, icon: Sparkles, color: 'text-purple-400', path: '/admin/inventory?status=sold' },
    { label: 'Settled Gross Revenue', value: formatCurrency(metrics.totalRevenue), icon: DollarSign, color: 'text-luxora-gold', path: '/admin/payments', isCurrency: true },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            Executive Analytics Console
          </span>
          <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
            HAUTE HORLOGERIE DATABASE CONTROL
          </h1>
          <p className="text-xs text-luxora-muted mt-1">
            Real-time MySQL aggregation across catalog, physical serials, and reservations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/reports"
            className="px-4 py-2 rounded-xl text-xs uppercase font-semibold border border-luxora-borderGold text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-colors"
          >
            Export Reports (CSV)
          </Link>
          <Link
            to="/admin/watches/add"
            className="px-4 py-2 rounded-xl text-xs uppercase font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-colors shadow-gold-subtle"
          >
            + Add Watch
          </Link>
        </div>
      </div>

      {/* 12 SQL KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={idx}
              to={kpi.path}
              className="group p-5 rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 transition-all flex flex-col justify-between shadow-sm hover:shadow-gold-subtle"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-luxora-muted group-hover:text-luxora-lightGray transition-colors">
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 ${kpi.color} shrink-0`} />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-serif text-2xl font-bold text-luxora-white">
                  {kpi.value}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-luxora-muted group-hover:text-luxora-gold opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* 6 RECHARTS DATA VISUALIZATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Monthly Revenue Area Chart */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-base font-bold text-luxora-white">Monthly Revenue Progression</h3>
              <p className="text-[11px] text-luxora-muted">Settled payments in USD over time</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyRevenue}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8A96B" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#C8A96B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="month" stroke="#8E8E93" fontSize={11} />
                <YAxis stroke="#8E8E93" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }}
                  formatter={(val: any) => [formatCurrency(val), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#C8A96B" strokeWidth={2} fillOpacity={1} fill="url(#goldGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Bookings Bar Chart */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-base font-bold text-luxora-white">Monthly Reservations & Confirmed Holds</h3>
              <p className="text-[11px] text-luxora-muted">Total vs confirmed customer watch requests</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyBookings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="month" stroke="#8E8E93" fontSize={11} />
                <YAxis stroke="#8E8E93" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="bookings" name="Total Bookings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="confirmed" name="Confirmed Holds" fill="#C8A96B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Brand-wise Watch Distribution */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-base font-bold text-luxora-white">Brand-wise Catalog Models</h3>
              <p className="text-[11px] text-luxora-muted">Models registered per luxury manufacture</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.brandDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis type="number" stroke="#8E8E93" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="#8E8E93" fontSize={10} width={90} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }}
                />
                <Bar dataKey="watch_count" name="Models" fill="#C8A96B" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Most Booked Watches */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-serif text-base font-bold text-luxora-white">Most Booked Timepieces</h3>
              <p className="text-[11px] text-luxora-muted">Top references requested by private clients</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.mostBookedWatches}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="name" stroke="#8E8E93" fontSize={10} tickFormatter={(t) => t.slice(0, 12)} />
                <YAxis stroke="#8E8E93" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }}
                />
                <Bar dataKey="bookings" name="Booking Reservations" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 5: Booking Status Distribution (Donut) */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div>
            <h3 className="font-serif text-base font-bold text-luxora-white">Booking Status Breakdown</h3>
            <p className="text-[11px] text-luxora-muted">Pending, confirmed, completed, cancelled</p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.bookingStatusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {charts.bookingStatusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6: Inventory Status Distribution */}
        <div className="p-6 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
          <div>
            <h3 className="font-serif text-base font-bold text-luxora-white">Physical Inventory Stock Status</h3>
            <p className="text-[11px] text-luxora-muted">Available vs Reserved vs Sold vs Maintenance</p>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.inventoryStatusDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {charts.inventoryStatusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#C8A96B', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
