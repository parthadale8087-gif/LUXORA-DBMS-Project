import React, { useState, useEffect } from 'react';
import { Search, UserCheck, UserX, Eye, Mail, Phone, MapPin, Calendar, DollarSign, Clock } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomerManagement() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Details Modal
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [customerDetails, setCustomerDetails] = useState<any | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      const res = await api.get('/customers', { params });
      setCustomers(res.data.customers || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve patron directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  const toggleCustomerStatus = async (customer: any) => {
    const newStatus = !customer.is_active;
    try {
      await api.put(`/customers/${customer.id}/status`, { isActive: newStatus });
      showToast('success', `Customer account ${newStatus ? 'activated' : 'deactivated'}.`);
      fetchCustomers();
    } catch (err) {
      showToast('error', 'Failed to update customer status.');
    }
  };

  const openCustomerDetails = async (customer: any) => {
    setSelectedCustomer(customer);
    setLoadingDetails(true);
    try {
      const res = await api.get(`/customers/${customer.id}`);
      setCustomerDetails(res.data.customer);
    } catch (err) {
      showToast('error', 'Failed to fetch customer profile and engagement history.');
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Clientele & Patron Directory</h1>
        <p className="text-gray-400 text-sm mt-1">
          Review luxury watch collectors, lifetime transactions, and clienteling history
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800">
        <form onSubmit={handleSearchSubmit} className="flex gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search patron by name, email, phone number, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Querying VIP client ledger..." />
      ) : customers.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No customer records found.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Patron Name</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Preferred Boutique</th>
                <th className="py-3.5 px-4 text-center">Bookings</th>
                <th className="py-3.5 px-4 text-center">Orders</th>
                <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{c.full_name}</div>
                    <div className="text-[10px] text-gray-500 font-mono">
                      Client ID: #{c.id} • Joined {formatDate(c.created_at)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <div className="text-gray-300">{c.email}</div>
                    <div className="text-gray-500 font-mono">{c.phone || '—'}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    {c.city ? `${c.city}, ${c.state || ''}` : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gold">
                    {c.preferred_boutique_name || 'Geneva Flagship'}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono font-medium text-white text-xs">
                    {c.total_bookings}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono font-medium text-white text-xs">
                    {c.total_orders}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-gold font-semibold text-xs">
                    {formatCurrency(c.total_spend || 0)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`text-[10px] px-2 py-0.5 uppercase tracking-wider font-semibold ${
                        c.is_active
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950/60 text-rose-400 border border-rose-800'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openCustomerDetails(c)}
                        className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                        title="View Full Patron Dossier"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleCustomerStatus(c)}
                        className={`p-1.5 transition ${
                          c.is_active
                            ? 'text-gray-400 hover:text-rose-400 hover:bg-rose-950/30'
                            : 'text-gray-400 hover:text-emerald-400 hover:bg-emerald-950/30'
                        }`}
                        title={c.is_active ? 'Deactivate Customer' : 'Activate Customer'}
                      >
                        {c.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dossier Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <h2 className="text-2xl font-serif text-white tracking-wide">
                  VIP Patron Dossier: {selectedCustomer.full_name}
                </h2>
                <p className="text-xs text-gold font-mono mt-0.5">
                  Account: {selectedCustomer.email} • ID #{selectedCustomer.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-gray-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            {loadingDetails || !customerDetails ? (
              <LoadingSpinner message="Fetching collector records..." />
            ) : (
              <div className="space-y-6">
                {/* Contact & Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#0B0B0B] p-4 border border-neutral-800 text-xs">
                  <div className="space-y-2">
                    <div className="text-gray-400 uppercase tracking-wider font-semibold">Contact Details</div>
                    <div className="text-white flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-gold" />
                      <span>{customerDetails.email}</span>
                    </div>
                    <div className="text-white flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-gold" />
                      <span>{customerDetails.phone || 'Not provided'}</span>
                    </div>
                    <div className="text-gray-400">
                      Boutique Preference: <span className="text-gold">{customerDetails.preferred_boutique_name || 'Geneva Flagship'}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-gray-400 uppercase tracking-wider font-semibold">Delivery Address</div>
                    <div className="text-gray-300">
                      {customerDetails.address || 'No billing address on file'}<br />
                      {customerDetails.city && `${customerDetails.city}, `}
                      {customerDetails.state && `${customerDetails.state} `}
                      {customerDetails.pin_code}
                    </div>
                  </div>
                </div>

                {/* Booking History */}
                <div>
                  <h3 className="text-sm font-serif text-gold uppercase tracking-wider mb-3">
                    Boutique Reservations & Viewings ({customerDetails.bookings?.length || 0})
                  </h3>
                  {customerDetails.bookings?.length === 0 ? (
                    <p className="text-xs text-gray-500 italic">No bookings on record.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {customerDetails.bookings.map((b: any) => (
                        <div
                          key={b.id}
                          className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="text-white font-semibold">
                              {b.model_name} <span className="text-gray-400 font-mono">({b.reference_number})</span>
                            </div>
                            <div className="text-gray-500 font-mono text-[11px]">
                              {b.booking_reference} • {formatDate(b.booking_date)} at {b.preferred_time} • {b.boutique_name}
                            </div>
                          </div>
                          <LuxuryBadge variant={b.status}>{b.status}</LuxuryBadge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Order History */}
                <div>
                  <h3 className="text-sm font-serif text-gold uppercase tracking-wider mb-3">
                    Purchases & Acquired Timepieces ({customerDetails.orders?.length || 0})
                  </h3>
                  {customerDetails.orders?.length === 0 ? (
                    <p className="text-xs text-gray-500 italic">No completed watch orders yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {customerDetails.orders.map((o: any) => (
                        <div
                          key={o.id}
                          className="p-3 bg-[#0B0B0B] border border-neutral-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="text-white font-semibold font-mono">{o.order_number}</div>
                            <div className="text-gray-500 text-[11px]">
                              Ordered {formatDate(o.created_at)} • {o.boutique_name}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-gold font-mono font-semibold">
                              {formatCurrency(o.total_amount)}
                            </div>
                            <LuxuryBadge variant={o.status}>{o.status}</LuxuryBadge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="bg-neutral-800 hover:bg-neutral-700 text-white px-6 py-2 text-xs uppercase tracking-wider transition"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}