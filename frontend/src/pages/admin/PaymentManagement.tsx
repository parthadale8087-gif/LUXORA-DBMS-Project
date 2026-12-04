import React, { useState, useEffect } from 'react';
import { Search, CreditCard, DollarSign, Plus, CheckCircle, ShieldCheck, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Payment } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function PaymentManagement() {
  const { showToast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [search, setSearch] = useState('');

  // Simulation Modal
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);
  const [simForm, setSimForm] = useState({
    amount: '18500.00',
    paymentMethod: 'card',
    paymentStatus: 'paid',
    orderId: '',
    bookingId: '',
    notes: 'In-boutique simulated Swiss banking terminal transaction.',
  });

  useEffect(() => {
    fetchPayments();
  }, [statusFilter, methodFilter]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (methodFilter) params.method = methodFilter;

      const res = await api.get('/payments', { params });
      let data: Payment[] = res.data.payments || [];
      if (search) {
        const term = search.toLowerCase();
        data = data.filter(
          (p) =>
            p.payment_reference.toLowerCase().includes(term) ||
            p.transaction_reference.toLowerCase().includes(term) ||
            p.customer_name?.toLowerCase().includes(term)
        );
      }
      setPayments(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve payments.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simForm.amount) {
      showToast('error', 'Please enter a valid payment amount.');
      return;
    }

    try {
      await api.post('/payments/simulate', {
        amount: parseFloat(simForm.amount),
        paymentMethod: simForm.paymentMethod,
        paymentStatus: simForm.paymentStatus,
        orderId: simForm.orderId ? parseInt(simForm.orderId, 10) : undefined,
        bookingId: simForm.bookingId ? parseInt(simForm.bookingId, 10) : undefined,
        notes: simForm.notes,
      });

      showToast('success', 'Simulated transaction successfully committed to database.');
      setIsSimModalOpen(false);
      fetchPayments();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to simulate payment transaction.');
    }
  };

  const totalVolume = payments
    .filter((p) => p.payment_status === 'paid')
    .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Financial Ledger & Transactions</h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time audit records of deposits, boutique wire transfers, and credit authorizations
          </p>
        </div>
        <button
          onClick={() => setIsSimModalOpen(true)}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <CreditCard className="w-4 h-4" />
          <span>Simulate Payment</span>
        </button>
      </div>

      {/* Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Settled Transaction Volume</div>
          <div className="text-2xl font-serif text-gold font-bold mt-1">
            {formatCurrency(totalVolume)}
          </div>
        </div>
        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Total Recorded Payments</div>
          <div className="text-2xl font-serif text-white font-bold mt-1">
            {payments.length} Records
          </div>
        </div>
        <div className="bg-[#171717] p-5 border border-neutral-800">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Settlement Rate</div>
          <div className="text-2xl font-serif text-emerald-400 font-bold mt-1">
            {payments.length > 0
              ? `${Math.round(
                  (payments.filter((p) => p.payment_status === 'paid').length / payments.length) * 100
                )}%`
              : '100%'}
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search payment reference, transaction ID, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex gap-3">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none uppercase tracking-wider"
          >
            <option value="">All Methods</option>
            <option value="card">Card (Amex/Visa Black)</option>
            <option value="bank_transfer">Swiss Wire Transfer</option>
            <option value="upi">Bespoke UPI</option>
            <option value="cash">Vault Cash</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none uppercase tracking-wider"
          >
            <option value="">All Statuses</option>
            <option value="paid">Settled / Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Auditing luxury financial ledger..." />
      ) : payments.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No payment transactions match the filter criteria.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Payment Ref</th>
                <th className="py-3.5 px-4">Patron</th>
                <th className="py-3.5 px-4">Linked Reference</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Transaction Auth Code</th>
                <th className="py-3.5 px-4 text-right">Amount ($)</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Settled At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4 font-mono font-medium text-gold text-xs">
                    {p.payment_reference}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{p.customer_name || 'VIP Patron'}</div>
                    <div className="text-xs text-gray-500">{p.customer_email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono text-gray-400">
                    {p.order_reference ? (
                      <span className="text-white">Order: {p.order_reference}</span>
                    ) : p.booking_reference ? (
                      <span className="text-gold">Hold: {p.booking_reference}</span>
                    ) : (
                      'Direct Consultation'
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs capitalize text-gray-300">
                    {p.payment_method?.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-gray-400">
                    {p.transaction_reference}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-white text-xs">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <LuxuryBadge variant={p.payment_status}>{p.payment_status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-400">
                    {formatDate(p.payment_date || p.created_at || '')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Simulate Modal */}
      {isSimModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Simulate Payment Transaction
              </h2>
              <button onClick={() => setIsSimModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSimulatePayment} className="space-y-4">
              <div className="p-3 bg-amber-950/30 border border-amber-800 text-amber-300 text-xs">
                This triggers a simulated payment record directly into the MySQL database for academic evaluation of ACID transactions.
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Amount ($ USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={simForm.amount}
                  onChange={(e) => setSimForm({ ...simForm, amount: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={simForm.paymentMethod}
                    onChange={(e) => setSimForm({ ...simForm, paymentMethod: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none"
                  >
                    <option value="card">Credit Card (Black Card)</option>
                    <option value="bank_transfer">Swiss Wire Transfer</option>
                    <option value="upi">Bespoke UPI</option>
                    <option value="cash">Vault Cash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Payment Status
                  </label>
                  <select
                    value={simForm.paymentStatus}
                    onChange={(e) => setSimForm({ ...simForm, paymentStatus: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none"
                  >
                    <option value="paid">Paid / Settled</option>
                    <option value="pending">Pending Settlement</option>
                    <option value="failed">Failed / Declined</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  value={simForm.notes}
                  onChange={(e) => setSimForm({ ...simForm, notes: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-2.5 text-xs focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsSimModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Post Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}