import React, { useState, useEffect } from 'react';
import { ShoppingBag, Eye, FileText, CheckCircle, Package } from 'lucide-react';
import { Order } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { InvoiceModal } from '../../components/common/InvoiceModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export const MyOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);

  useEffect(() => {
    setIsLoading(true);
    api.get('/orders')
      .then((res) => {
        if (res.data.success) {
          setOrders(res.data.orders);
        }
      })
      .catch((err) => console.error('Error fetching customer orders:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const openInvoice = async (orderId: number) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data.success) {
        setSelectedOrderForInvoice(res.data.order);
      }
    } catch (err) {
      console.error('Error fetching order details:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Client Acquisitions
        </span>
        <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
          My Order & Purchase History
        </h1>
        <p className="text-xs text-luxora-muted mt-1">
          Historical records of delivered and processing luxury timepieces with verified certificates.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading Orders..." />
      ) : orders.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <ShoppingBag className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">No Purchase Records</h3>
          <p className="text-xs text-luxora-muted">Timepiece acquisitions will appear here with printable invoices.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="p-6 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-luxora-gold/40 transition-colors shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-luxora-gold">
                    {ord.order_reference}
                  </span>
                  <LuxuryBadge status={ord.status} />
                  {ord.payment_status && (
                    <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                      Payment: {ord.payment_status}
                    </span>
                  )}
                </div>

                <div className="text-xs text-luxora-lightGray">
                  <span>Boutique: <strong className="text-luxora-white">{ord.boutique_name}</strong></span> • Placed on:{' '}
                  <span>{formatDate(ord.created_at)}</span>
                </div>

                <p className="text-xs text-luxora-muted">
                  Destination: <span className="text-luxora-lightGray/80">{ord.shipping_address}</span>
                </p>
              </div>

              <div className="text-right flex flex-col items-end gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-luxora-border">
                <div>
                  <span className="text-xs text-luxora-muted block">Total Investment</span>
                  <span className="font-serif text-xl font-bold text-luxora-gold">
                    {formatCurrency(ord.total_amount)}
                  </span>
                </div>

                <button
                  onClick={() => openInvoice(ord.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-luxora-surface border border-luxora-borderGold text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" /> Official Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <InvoiceModal
        order={selectedOrderForInvoice}
        isOpen={!!selectedOrderForInvoice}
        onClose={() => setSelectedOrderForInvoice(null)}
      />
    </div>
  );
};
