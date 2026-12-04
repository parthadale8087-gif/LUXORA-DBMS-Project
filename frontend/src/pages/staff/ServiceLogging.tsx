import React, { useState, useEffect } from 'react';
import { Wrench, CheckCircle, Search, Clock, DollarSign, Calendar } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { InventoryItem } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function ServiceLogging() {
  const { showToast } = useToast();
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    inventoryId: '',
    serviceDate: new Date().toISOString().split('T')[0],
    serviceType: 'Water Resistance Pressure Test',
    performedBy: 'Boutique Master Watchmaker',
    cost: '350.00',
    description: 'Dry and wet chamber vacuum pressure test to 10 ATM. Gaskets inspected and treated with silicone grease.',
    nextRecommendedServiceDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, logRes] = await Promise.all([
        api.get('/inventory?limit=50'),
        api.get('/service-history'),
      ]);
      setInventoryList(invRes.data.inventory || []);
      setRecentLogs(logRes.data.serviceHistory || []);
      if (invRes.data.inventory?.length > 0) {
        setFormData((prev) => ({ ...prev, inventoryId: invRes.data.inventory[0].id.toString() }));
      }
    } catch (err) {
      showToast('error', 'Failed to retrieve inventory or service records.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.inventoryId || !formData.performedBy.trim() || !formData.description.trim()) {
      showToast('error', 'Please fill in all mandatory service fields.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/service-history', {
        inventoryId: parseInt(formData.inventoryId, 10),
        serviceDate: formData.serviceDate,
        serviceType: formData.serviceType,
        performedBy: formData.performedBy.trim(),
        cost: parseFloat(formData.cost) || 0,
        description: formData.description.trim(),
        nextRecommendedServiceDate: formData.nextRecommendedServiceDate || null,
      });

      showToast('success', 'Service log successfully registered.');
      fetchData();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to record service history.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Opening atelier service console..." />;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-white tracking-wide">Atelier Service & Maintenance Logging</h1>
        <p className="text-gray-400 text-sm mt-1">
          Record diagnostic tests, calibre regulations, crystal replacements, and overhaul records
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Log Form */}
        <div className="lg:col-span-2 bg-[#171717] border border-neutral-800 p-6 space-y-6">
          <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3 flex items-center space-x-2">
            <Wrench className="w-4 h-4 text-gold" />
            <span>Record Maintenance Event</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                Physical Timepiece (Serial #) *
              </label>
              <select
                required
                value={formData.inventoryId}
                onChange={(e) => setFormData({ ...formData, inventoryId: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
              >
                {inventoryList.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    Serial: {inv.serial_number} — {inv.model_name} ({inv.boutique_name})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Service Operation *
                </label>
                <select
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  <option value="Water Resistance Pressure Test">Water Resistance Pressure Test</option>
                  <option value="Complete Movement Overhaul">Complete Movement Overhaul</option>
                  <option value="Calibre Timing Regulation">Calibre Timing Regulation</option>
                  <option value="Case & Bracelet Refinishing">Case & Bracelet Refinishing</option>
                  <option value="Sapphire Crystal Replacement">Sapphire Crystal Replacement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Cost ($ USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Date Performed *
                </label>
                <input
                  type="date"
                  required
                  value={formData.serviceDate}
                  onChange={(e) => setFormData({ ...formData, serviceDate: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Next Recommended Service
                </label>
                <input
                  type="date"
                  value={formData.nextRecommendedServiceDate}
                  onChange={(e) => setFormData({ ...formData, nextRecommendedServiceDate: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                Specialist / Atelier Facility *
              </label>
              <input
                type="text"
                required
                value={formData.performedBy}
                onChange={(e) => setFormData({ ...formData, performedBy: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                Service Diagnostics & Commentary *
              </label>
              <textarea
                rows={3}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-3 text-xs focus:border-gold focus:outline-none"
              />
            </div>

            <div className="pt-4 border-t border-neutral-800 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-6 py-2.5 text-xs uppercase tracking-wider font-semibold transition disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{submitting ? 'Recording Log...' : 'Commit Service Record'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Recent Service Feed */}
        <div className="bg-[#171717] border border-neutral-800 p-6 space-y-4">
          <h3 className="text-base font-serif text-white tracking-wide border-b border-neutral-800 pb-3">
            Recent Atelier Records
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {recentLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="p-3 bg-[#0B0B0B] border border-neutral-800 space-y-1 text-xs"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-white">{log.model_name}</span>
                  <span className="font-mono text-gold">{formatCurrency(log.cost)}</span>
                </div>
                <div className="text-gray-400 font-mono text-[11px]">
                  Serial: {log.serial_number} • {formatDate(log.service_date)}
                </div>
                <div className="text-gray-500 text-[11px] truncate">{log.service_type}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}