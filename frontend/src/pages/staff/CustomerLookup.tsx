import React, { useState } from 'react';
import { Search, User, Mail, Phone, MapPin, Clock, Package, Heart } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomerLookup() {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;

    try {
      setLoading(true);
      const res = await api.get(`/customers?search=${encodeURIComponent(search.trim())}`);
      setCustomers(res.data.customers || []);
      if (res.data.customers?.length > 0) {
        loadFullDetails(res.data.customers[0].id);
      } else {
        setSelectedCustomer(null);
        showToast('error', 'No patrons found with the given search criteria.');
      }
    } catch (err) {
      showToast('error', 'Failed to search customer records.');
    } finally {
      setLoading(false);
    }
  };

  const loadFullDetails = async (id: number) => {
    try {
      const res = await api.get(`/customers/${id}`);
      setSelectedCustomer(res.data.customer);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Clienteling & Patron Lookup</h1>
        <p className="text-gray-400 text-sm mt-1">
          Salon clienteling assistant: look up collector preferences, reserved watches, and past acquisitions
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-[#171717] p-5 border border-neutral-800">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patron by full name, phone number, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-gold hover:bg-gold-light text-black px-8 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
          >
            Lookup
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner message="Searching collector databases..." />
      ) : selectedCustomer ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patron Summary Profile */}
          <div className="bg-[#171717] border border-neutral-800 p-6 space-y-6">
            <div className="text-center pb-6 border-b border-neutral-800">
              <div className="w-20 h-20 bg-white/5 border border-gold/30 rounded-full flex items-center justify-center font-serif text-2xl text-gold mx-auto mb-3">
                {selectedCustomer.full_name?.charAt(0)}
              </div>
              <h2 className="text-xl font-serif text-white">{selectedCustomer.full_name}</h2>
              <p className="text-xs text-gold uppercase tracking-widest mt-0.5">VIP Patron #{selectedCustomer.id}</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center space-x-2 text-gray-300">
                <Mail className="w-4 h-4 text-gray-500" />
                <span>{selectedCustomer.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300 font-mono">
                <Phone className="w-4 h-4 text-gray-500" />
                <span>{selectedCustomer.phone || 'No phone recorded'}</span>
              </div>
              <div className="flex items-start space-x-2 text-gray-300">
                <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                <span>
                  {selectedCustomer.city ? `${selectedCustomer.city}, ${selectedCustomer.state || ''}` : 'Location unlisted'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800 text-xs space-y-2">
              <div className="flex justify-between text-gray-400">
                <span>Preferred Salon:</span>
                <span className="text-white font-medium">{selectedCustomer.preferred_boutique_name || 'Geneva Flagship'}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Member Since:</span>
                <span className="text-white font-mono">{formatDate(selectedCustomer.created_at)}</span>
              </div>
            </div>
          </div>

          {/* Activity / Engagement Columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bookings */}
            <div className="bg-[#171717] border border-neutral-800 p-6 space-y-4">
              <h3 className="text-base font-serif text-white tracking-wide flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gold" />
                <span>Boutique Reservations & Viewings ({selectedCustomer.bookings?.length || 0})</span>
              </h3>

              {selectedCustomer.bookings?.length === 0 ? (
                <p className="text-xs text-gray-500 italic">No bookings on file.</p>
              ) : (
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {selectedCustomer.bookings?.map((b: any) => (
                    <div
                      key={b.id}
                      className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-white">{b.model_name}</div>
                        <div className="text-gray-500 text-[11px] font-mono">
                          {b.booking_reference} • {formatDate(b.booking_date)} at {b.preferred_time}
                        </div>
                      </div>
                      <LuxuryBadge variant={b.status}>{b.status}</LuxuryBadge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Purchases */}
            <div className="bg-[#171717] border border-neutral-800 p-6 space-y-4">
              <h3 className="text-base font-serif text-white tracking-wide flex items-center space-x-2">
                <Package className="w-4 h-4 text-gold" />
                <span>Acquired Timepieces & Orders ({selectedCustomer.orders?.length || 0})</span>
              </h3>

              {selectedCustomer.orders?.length === 0 ? (
                <p className="text-xs text-gray-500 italic">No watch orders yet.</p>
              ) : (
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {selectedCustomer.orders?.map((o: any) => (
                    <div
                      key={o.id}
                      className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold font-mono text-white">{o.order_reference}</div>
                        <div className="text-gray-500 text-[11px]">
                          {formatDate(o.created_at)} • {o.boutique_name}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-gold font-mono font-semibold">{formatCurrency(o.total_amount)}</div>
                        <LuxuryBadge variant={o.status}>{o.status}</LuxuryBadge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}