import React, { useState, useEffect } from 'react';
import { Search, Eye, FileText, CheckCircle, Clock } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Order } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import InvoiceModal from '../../components/InvoiceModal';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function OrderManagement() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Selected Order for Invoice
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/orders', { params });
      let data: Order[] = res.data.orders || [];
      if (search) {
        const term = search.toLowerCase();
        data = data.filter(
          (o) =>
            o.order_reference.toLowerCase().includes(term) ||
            o.customer_name?.toLowerCase().includes(term)
        );
      }
      setOrders(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve order records.');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId: number, status: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      showToast('success', `Order status updated to ${status}.`);
      fetchOrders();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to update order status.');
    }
  };

  const openInvoice = async (orderId: number) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      setSelectedOrder(res.data.order);
    } catch (err) {
      showToast('error', 'Failed to generate tax invoice.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Sales & Order Management</h1>
        <p className="text-gray-400 text-sm mt-1">
          Review sales acquisitions, tax invoices, and mark completed delivery handovers
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search order number (e.g. ORD-2026-00001), patron name..."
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
          <option value="">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Auditing sales order ledger..." />
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No orders on record.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Patron Details</th>
                <th className="py-3.5 px-4">Boutique</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Total Amount</th>
                <th className="py-3.5 px-4 text-center">Payment</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-gold text-xs">
                    {ord.order_reference}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{ord.customer_name || 'VIP Patron'}</div>
                    <div className="text-xs text-gray-500">{ord.customer_email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    {ord.boutique_name}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono text-gray-400">
                    {formatDate(ord.created_at)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-gold font-bold text-xs">
                    {formatCurrency(ord.total_amount)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <LuxuryBadge variant={ord.payment_status}>{ord.payment_status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <LuxuryBadge variant={ord.status}>{ord.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openInvoice(ord.id)}
                        className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                        title="Generate Tax Invoice"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      {ord.status !== 'completed' && ord.status !== 'cancelled' && (
                        <button
                          onClick={() => updateStatus(ord.id, 'completed')}
                          className="px-2.5 py-1 text-xs uppercase tracking-wider bg-gold hover:bg-gold-light text-black font-semibold transition"
                          title="Mark Order as Completed & Delivered"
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

      {/* Invoice Modal */}
      {selectedOrder && (
        <InvoiceModal isOpen={Boolean(selectedOrder)} order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
    </div>
  );
}