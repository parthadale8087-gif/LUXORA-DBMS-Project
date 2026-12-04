import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Watch,
  Heart,
  Calendar,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Shield,
  Briefcase,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenAppointmentModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAppointmentModal }) => {
  const { user, logout, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Collections', path: '/collections' },
    { label: 'Brands', path: '/brands' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-luxora-black/90 backdrop-blur-md border-b border-luxora-border">
      {/* Top micro bar for luxury tagline and boutique locator */}
      <div className="hidden lg:flex items-center justify-between px-8 py-1.5 text-[11px] tracking-widest uppercase border-b border-luxora-border/50 text-luxora-muted">
        <div>Haute Horlogerie • Experience Time. Experience Luxury.</div>
        <div className="flex items-center gap-6">
          <span>Geneva • Beverly Hills • Manhattan • Mayfair</span>
          {isAdmin && (
            <Link to="/admin" className="text-luxora-gold flex items-center gap-1 font-semibold hover:underline">
              <Shield className="w-3 h-3" /> Admin Portal
            </Link>
          )}
          {isStaff && !isAdmin && (
            <Link to="/staff" className="text-luxora-gold flex items-center gap-1 font-semibold hover:underline">
              <Briefcase className="w-3 h-3" /> Staff Specialist Portal
            </Link>
          )}
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold group-hover:scale-105 transition-transform shadow-gold-subtle">
            <Watch className="w-5 h-5 text-luxora-gold" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-widest text-luxora-white group-hover:text-luxora-gold transition-colors">
              LUXORA
            </span>
            <span className="text-[8px] uppercase tracking-[0.25em] text-luxora-gold -mt-1 font-medium">
              Geneva 1892
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-xs uppercase tracking-widest font-medium transition-colors hover:text-luxora-gold ${
                isActive(link.path) ? 'text-luxora-gold border-b border-luxora-gold pb-1' : 'text-luxora-lightGray'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Action Icons */}
        <div className="hidden md:flex items-center gap-4">
          {/* Book Appointment CTA */}
          <button
            onClick={onOpenAppointmentModal || (() => navigate('/contact'))}
            className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold border border-luxora-borderGold text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-all shadow-gold-subtle"
          >
            <Calendar className="w-3.5 h-3.5" /> Book Appointment
          </button>

          {/* Wishlist Link */}
          <Link
            to="/customer/wishlist"
            className="p-2.5 rounded-lg text-luxora-lightGray hover:text-luxora-gold hover:bg-luxora-surface transition-colors"
            title="My Wishlist"
          >
            <Heart className="w-4 h-4" />
          </Link>

          {/* User Account / Login */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-3 pr-2.5 rounded-lg bg-luxora-surface border border-luxora-border hover:border-luxora-gold text-xs text-luxora-white transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-luxora-charcoal text-luxora-gold flex items-center justify-center font-bold text-xs uppercase">
                  {(user.name || user.email || 'VIP').charAt(0)}
                </div>
                <span className="font-medium max-w-[100px] truncate">{(user.name || user.email || 'VIP').split(' ')[0]}</span>
              </button>

              {isUserDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-luxora-charcoal border border-luxora-border shadow-2xl py-2 z-50 text-xs"
                  onMouseLeave={() => setIsUserDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-luxora-border">
                    <p className="font-semibold text-luxora-white truncate">{user.name || 'VIP Patron'}</p>
                    <p className="text-luxora-muted text-[11px] truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] uppercase font-semibold tracking-wider bg-luxora-gold/20 text-luxora-gold">
                      {user.role || 'Member'}
                    </span>
                  </div>

                  {user.role === 'customer' && (
                    <>
                      <Link
                        to="/customer"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-luxora-surface text-luxora-lightGray hover:text-luxora-gold"
                      >
                        Customer Dashboard
                      </Link>
                      <Link
                        to="/customer/bookings"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-luxora-surface text-luxora-lightGray hover:text-luxora-gold"
                      >
                        My Bookings
                      </Link>
                      <Link
                        to="/customer/appointments"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-luxora-surface text-luxora-lightGray hover:text-luxora-gold"
                      >
                        My Appointments
                      </Link>
                      <Link
                        to="/customer/orders"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-luxora-surface text-luxora-lightGray hover:text-luxora-gold"
                      >
                        My Orders
                      </Link>
                      <Link
                        to="/customer/profile"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-luxora-surface text-luxora-lightGray hover:text-luxora-gold"
                      >
                        My Profile & Settings
                      </Link>
                    </>
                  )}

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-luxora-surface text-luxora-gold font-semibold"
                    >
                      Administrator Dashboard
                    </Link>
                  )}

                  {isStaff && !isAdmin && (
                    <Link
                      to="/staff"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-luxora-surface text-luxora-gold font-semibold"
                    >
                      Staff Specialist Portal
                    </Link>
                  )}

                  <div className="border-t border-luxora-border mt-1 pt-1">
                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full text-left px-4 py-2 text-red-400 hover:bg-luxora-surface flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5" /> Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          <Link to="/customer/wishlist" className="p-2 text-luxora-lightGray">
            <Heart className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-luxora-white hover:text-luxora-gold"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-luxora-charcoal border-b border-luxora-border px-6 py-4 space-y-3 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-sm uppercase tracking-wider py-2 text-luxora-lightGray hover:text-luxora-gold"
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-3 border-t border-luxora-border space-y-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/customer'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-sm text-luxora-gold py-1.5 font-medium"
                >
                  My Portal ({user.role ? user.role.toUpperCase() : 'VIP'})
                </Link>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                    navigate('/');
                  }}
                  className="block w-full text-left text-sm text-red-400 py-1.5"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2 text-xs uppercase font-semibold border border-luxora-gold text-luxora-gold rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2 text-xs uppercase font-semibold bg-luxora-gold text-luxora-black rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
