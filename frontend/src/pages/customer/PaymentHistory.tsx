import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, Clock, ShieldCheck, DollarSign } from 'lucide-react';
import { Payment } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export const PaymentHistory: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    api.get('/payments')
      .then((res) => {
        if (res.data.success) {
          setPayments(res.data.payments);
        }
      })
      .catch((err) => console.error('Error fetching payments:', err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Financial Ledger
        </span>
        <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
          Payment & Settlement History
        </h1>
        <p className="text-xs text-luxora-muted mt-1">
          Historical records of advance deposits, wire settlements, and simulated payments recorded in MySQL.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading Payment Records..." />
      ) : payments.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <CreditCard className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">No Payments Recorded</h3>
          <p className="text-xs text-luxora-muted">Financial transactions and deposit records will appear here.</p>
        </div>
      ) : (
        <div className="bg-luxora-card border border-luxora-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-luxora-surface/70 border-b border-luxora-border text-luxora-muted uppercase tracking-wider">
                <tr>
                  <th className="p-4">Payment Ref</th>
                  <th className="p-4">Transaction Ref</th>
                  <th className="p-4">Document Associated</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Settled Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxora-border">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-luxora-surface/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-luxora-white">{p.payment_reference}</td>
                    <td className="p-4 font-mono text-luxora-muted text-[11px]">{p.transaction_reference}</td>
                    <td className="p-4 font-mono text-luxora-gold">
                      {p.order_reference ? (
                        <span>Order: {p.order_reference}</span>
                      ) : p.booking_reference ? (
                        <span>Hold: {p.booking_reference}</span>
                      ) : (
                        <span className="text-luxora-muted">Direct Deposit</span>
                      )}
                    </td>
                    <td className="p-4 capitalize text-luxora-lightGray">
                      <span className="px-2 py-0.5 rounded bg-luxora-surface border border-luxora-border text-[11px]">
                        {p.payment_method.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 font-serif text-sm font-bold text-luxora-gold">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="p-4">
                      <LuxuryBadge status={p.payment_status} />
                    </td>
                    <td className="p-4 font-mono text-luxora-muted text-[11px]">
                      {formatDateTime(p.payment_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
