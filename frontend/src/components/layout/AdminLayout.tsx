import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Watch,
  PlusCircle,
  Tag,
  Layers,
  PackageCheck,
  CalendarCheck,
  Clock,
  Users,
  ShoppingBag,
  CreditCard,
  UserCheck,
  FileBarChart,
  ShieldAlert,
  Wrench,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Watches Catalog', path: '/admin/watches', icon: Watch },
    { label: 'Add New Watch', path: '/admin/watches/add', icon: PlusCircle },
    { label: 'Brands', path: '/admin/brands', icon: Tag },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Inventory Stock', path: '/admin/inventory', icon: PackageCheck },
    { label: 'Bookings & Holds', path: '/admin/bookings', icon: CalendarCheck },
    { label: 'Appointments', path: '/admin/appointments', icon: Clock },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Orders & Sales', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Payments', path: '/admin/payments', icon: CreditCard },
    { label: 'Staff Specialists', path: '/admin/staff', icon: UserCheck },
    { label: 'Certificates (COSC)', path: '/admin/certificates', icon: ShieldAlert },
    { label: 'Service History', path: '/admin/service-history', icon: Wrench },
    { label: 'Analytics Reports', path: '/admin/reports', icon: FileBarChart },
  ];

  const isActive = (path: string) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path !== '/admin' && location.pathname === path) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-luxora-black text-luxora-lightGray flex">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden md:flex flex-col bg-luxora-charcoal border-r border-luxora-border transition-all duration-300 z-30 ${
          isSidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-20 flex items-center justify-between px-5 border-b border-luxora-border bg-luxora-surface/30">
          <Link to="/admin" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-luxora-card border border-luxora-borderGold flex items-center justify-center text-luxora-gold shrink-0">
              <Watch className="w-5 h-5 text-luxora-gold" />
            </div>
            {isSidebarOpen && (
              <div>
                <span className="font-serif text-lg font-bold tracking-wider text-luxora-white block">
                  LUXORA
                </span>
                <span className="text-[9px] uppercase tracking-widest text-luxora-gold block -mt-1 font-semibold">
                  Admin Console
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1 rounded text-luxora-muted hover:text-luxora-white"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-luxora-gold text-luxora-black font-semibold shadow-gold-subtle'
                    : 'text-luxora-lightGray hover:bg-luxora-surface hover:text-luxora-gold'
                }`}
                title={!isSidebarOpen ? item.label : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {isSidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-luxora-border bg-luxora-surface/20 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-luxora-muted hover:text-luxora-white hover:bg-luxora-surface transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span>View Boutique Site</span>}
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-luxora-surface transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-luxora-charcoal/80 backdrop-blur-md border-b border-luxora-border px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 text-luxora-white hover:text-luxora-gold"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 text-xs text-luxora-muted">
              <span>Admin</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-luxora-white font-medium capitalize">
                {location.pathname.replace('/admin', '').replace('/', '') || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-luxora-white">{user?.name || 'Administrator'}</p>
              <p className="text-[10px] text-luxora-gold uppercase tracking-wider">Super Administrator</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-luxora-surface border border-luxora-gold flex items-center justify-center text-luxora-gold font-bold text-xs uppercase">
              A
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-72 bg-luxora-charcoal h-full p-4 flex flex-col">
            <div className="flex justify-between items-center pb-4 border-b border-luxora-border">
              <span className="font-serif text-lg font-bold text-luxora-white">LUXORA ADMIN</span>
              <button onClick={() => setIsMobileOpen(false)} className="text-luxora-muted hover:text-luxora-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium ${
                      active ? 'bg-luxora-gold text-luxora-black font-semibold' : 'text-luxora-lightGray hover:text-luxora-gold'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="pt-3 border-t border-luxora-border">
              <Link to="/" className="block py-2 text-xs text-luxora-muted hover:text-luxora-white">
                View Boutique Site
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="w-full text-left py-2 text-xs text-red-400"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
