import React, { useState, useEffect } from 'react';
import { Plus, Search, Wrench, Shield, Calendar, DollarSign, UserCheck } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { InventoryItem } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function ServiceHistoryManagement() {
  const { showToast } = useToast();
  const [serviceLogs, setServiceLogs] = useState<any[]>([]);
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    inventoryId: '',
    serviceDate: new Date().toISOString().split('T')[0],
    serviceType: 'Complete Movement Overhaul',
    performedBy: 'Geneva Central Horology Atelier',
    cost: '1250.00',
    description: 'Complete disassembly, ultrasonic cleaning of calibre components, lubrication with Moebius oils, escapement regulation to -1/+2 sec/day, and new gaskets.',
    nextRecommendedServiceDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchInventory();
    fetchServiceHistory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await api.get('/inventory?limit=100');
      setInventoryList(res.data.inventory || []);
      if (res.data.inventory?.length > 0) {
        setFormData((prev) => ({ ...prev, inventoryId: res.data.inventory[0].id.toString() }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchServiceHistory = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.serialNumber = search;
      const res = await api.get('/service-history', { params });
      setServiceLogs(res.data.serviceHistory || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve watch maintenance records.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.inventoryId || !formData.performedBy.trim() || !formData.description.trim()) {
      showToast('error', 'Please fill in all service record fields.');
      return;
    }

    try {
      await api.post('/service-history', {
        inventoryId: parseInt(formData.inventoryId, 10),
        serviceDate: formData.serviceDate,
        serviceType: formData.serviceType,
        performedBy: formData.performedBy.trim(),
        cost: parseFloat(formData.cost) || 0,
        description: formData.description.trim(),
        nextRecommendedServiceDate: formData.nextRecommendedServiceDate || null,
      });

      showToast('success', 'Maintenance overhaul recorded in watch lifecycle log.');
      setIsModalOpen(false);
      fetchServiceHistory();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to record service history.');
    }
  };

  const filtered = serviceLogs.filter((s) =>
    s.serial_number?.toLowerCase().includes(search.toLowerCase()) ||
    s.model_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.performed_by?.toLowerCase().includes(search.toLowerCase()) ||
    s.service_type?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Watch Maintenance & Service Records</h1>
          <p className="text-gray-400 text-sm mt-1">
            Official servicing dossiers, calibre overhauls, pressure testing, and master watchmaker notes
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Log Service Record</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex justify-between items-center">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by serial number, timepiece, watchmaker..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div className="text-xs text-gray-400 uppercase tracking-wider">
          Total Overhauls: <span className="text-gold font-bold">{serviceLogs.length}</span>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Querying horological maintenance ledgers..." />
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No service records found.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Timepiece / Model</th>
                <th className="py-3.5 px-4">Serial Number</th>
                <th className="py-3.5 px-4">Service Type</th>
                <th className="py-3.5 px-4">Watchmaker Atelier</th>
                <th className="py-3.5 px-4">Date Performed</th>
                <th className="py-3.5 px-4 text-right">Cost ($)</th>
                <th className="py-3.5 px-4 text-right">Next Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{log.model_name}</div>
                    <div className="text-xs text-gold font-mono">{log.brand_name} • {log.reference_number}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium text-white text-xs">
                    {log.serial_number}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="px-2 py-0.5 uppercase tracking-wider font-semibold bg-neutral-800 text-gray-200 border border-neutral-700">
                      {log.service_type}
                    </span>
                    <p className="text-[11px] text-gray-400 mt-1 max-w-xs line-clamp-1">{log.description}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    {log.performed_by}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-400">
                    {formatDate(log.service_date)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-white text-xs">
                    {formatCurrency(log.cost)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-gold">
                    {log.next_recommended_service_date ? formatDate(log.next_recommended_service_date) : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-lg w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Log Watch Maintenance / Overhaul
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Physical Watch Serial Unit *
                </label>
                <select
                  required
                  value={formData.inventoryId}
                  onChange={(e) => setFormData({ ...formData, inventoryId: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                >
                  {inventoryList.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      SN: {inv.serial_number} - {inv.model_name} ({inv.boutique_name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Service Type *
                  </label>
                  <select
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="Complete Movement Overhaul">Complete Movement Overhaul</option>
                    <option value="Water Resistance Pressure Test">Water Resistance Pressure Test</option>
                    <option value="Case & Bracelet Refinishing (Polish)">Case & Bracelet Refinishing</option>
                    <option value="Calibre Timing Regulation">Calibre Timing Regulation</option>
                    <option value="Sapphire Crystal Replacement">Sapphire Crystal Replacement</option>
                    <option value="Escapement Lubrication">Escapement Lubrication</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Service Cost ($ USD)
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
                  Watchmaker / Service Facility *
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
                  Detailed Diagnostic & Servicing Notes *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detail operations performed, amplitude, beat error, parts replaced..."
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-2.5 text-xs focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Save Service Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}