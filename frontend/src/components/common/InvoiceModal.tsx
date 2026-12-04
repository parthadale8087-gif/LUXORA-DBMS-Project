import React from 'react';
import { X, Printer, Shield, CheckCircle } from 'lucide-react';
import { Order } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface InvoiceModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, isOpen, onClose }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white text-zinc-900 rounded-2xl shadow-2xl overflow-hidden my-8 p-8 print:p-0 print:shadow-none print:w-full print:max-w-none">
        {/* Modal Controls (Hidden in print) */}
        <div className="flex justify-between items-center pb-6 border-b border-zinc-200 print:hidden">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-700" />
            <span className="text-xs font-semibold tracking-widest uppercase text-amber-800">
              Official Acquisition Dossier & Invoice
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Header */}
        <div className="mt-6 flex justify-between items-start">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-zinc-950">
              LUXORA
            </h1>
            <p className="text-xs uppercase tracking-widest text-amber-800 mt-0.5">
              Haute Horlogerie & Salon Privé
            </p>
            <p className="text-xs text-zinc-500 mt-2">
              Geneva • Beverly Hills • Manhattan • Mayfair
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono uppercase text-zinc-400 block">Invoice Number</span>
            <span className="font-mono text-base font-bold text-zinc-900">{order.order_reference}</span>
            <p className="text-xs text-zinc-500 mt-1">Date: {formatDate(order.created_at)}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <CheckCircle className="w-3 h-3" /> Status: {order.status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Client & Boutique info */}
        <div className="grid grid-cols-2 gap-8 my-8 p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
          <div>
            <h4 className="font-semibold text-zinc-900 uppercase tracking-wider mb-2">Acquired By (Client)</h4>
            <p className="font-medium text-zinc-800">{order.customer_name}</p>
            <p className="text-zinc-600 mt-0.5">{order.customer_email}</p>
            <p className="text-zinc-600">{order.customer_phone}</p>
            <p className="text-zinc-500 mt-2">Delivery Destination:</p>
            <p className="text-zinc-700 italic">{order.shipping_address}</p>
          </div>
          <div>
            <h4 className="font-semibold text-zinc-900 uppercase tracking-wider mb-2">Boutique Salon of Origin</h4>
            <p className="font-medium text-zinc-800">{order.boutique_name || 'LUXORA Flagship Salon'}</p>
            <p className="text-zinc-600 mt-0.5">White Glove Insured Courier Delivery</p>
            <p className="text-zinc-600">Provenance Verified & Sealed</p>
            <p className="text-zinc-500 mt-2">Specialist Concierge:</p>
            <p className="text-zinc-700">concierge@luxora.com</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-300 text-zinc-500 uppercase tracking-wider">
                <th className="py-2.5">Timepiece Description</th>
                <th className="py-2.5">Serial / Reference</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {order.items?.map((item, idx) => (
                <tr key={idx} className="hover:bg-zinc-50">
                  <td className="py-3 font-medium text-zinc-900">
                    <div>{item.model_name}</div>
                    <span className="text-[10px] text-amber-800 uppercase tracking-wider">
                      {item.brand_name}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-zinc-600">
                    <div>Ref. {item.reference_number}</div>
                    {item.serial_number && (
                      <div className="text-[10px] text-zinc-400">SN: {item.serial_number}</div>
                    )}
                  </td>
                  <td className="py-3 text-center font-mono">{item.quantity}</td>
                  <td className="py-3 text-right font-mono text-zinc-700">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="py-3 text-right font-mono font-semibold text-zinc-950">
                    {formatCurrency(Number(item.unit_price) * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-6 pt-4 border-t border-zinc-300 flex justify-end">
          <div className="w-64 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal:</span>
              <span className="font-mono text-zinc-800">
                {formatCurrency(Number(order.total_amount) - Number(order.tax_amount))}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Luxury VAT / Sales Tax:</span>
              <span className="font-mono text-zinc-800">{formatCurrency(order.tax_amount)}</span>
            </div>
            <div className="flex justify-between font-serif text-base font-bold text-zinc-950 pt-2 border-t border-zinc-200">
              <span>Total Amount:</span>
              <span className="font-mono text-amber-800">{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Footer Seal */}
        <div className="mt-8 pt-6 border-t border-zinc-200 text-center text-[10px] text-zinc-400 leading-relaxed">
          <p>This official receipt verifies authorized acquisition from the LUXORA Horological Registry.</p>
          <p>Every timepiece is certified for international manufacturer warranty and Swiss chronometer standards.</p>
        </div>
      </div>
    </div>
  );
};
