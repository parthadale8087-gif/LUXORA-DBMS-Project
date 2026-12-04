import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  History,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Building,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { InventoryItem, Watch, Boutique, Brand } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import LuxuryBadge from '../../components/LuxuryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function InventoryManagement() {
  const { showToast } = useToast();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [boutiques, setBoutiques] = useState<Boutique[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [boutiqueFilter, setBoutiqueFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [search, setSearch] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);

  // Add Item Form State
  const [addForm, setAddForm] = useState({
    watchId: '',
    boutiqueId: '',
    serialNumber: '',
    inventoryCode: '',
    conditionGrade: 'Brand New',
    purchasePrice: '',
    acquisitionDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  // Edit Item Form State
  const [editForm, setEditForm] = useState({
    boutiqueId: '',
    status: 'available',
    conditionGrade: 'Brand New',
    purchasePrice: '',
    notes: '',
  });

  useEffect(() => {
    fetchPrerequisites();
    fetchInventory();
  }, [statusFilter, boutiqueFilter, brandFilter]);

  const fetchPrerequisites = async () => {
    try {
      const [wRes, bRes, brRes] = await Promise.all([
        api.get('/watches?limit=100'),
        api.get('/boutiques'),
        api.get('/brands'),
      ]);
      setWatches(wRes.data.watches || []);
      setBoutiques(bRes.data.boutiques || []);
      setBrands(brRes.data.brands || []);
      if (wRes.data.watches?.length > 0 && !addForm.watchId) {
        setAddForm((prev) => ({
          ...prev,
          watchId: wRes.data.watches[0].id.toString(),
          boutiqueId: bRes.data.boutiques?.[0]?.id.toString() || '1',
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (boutiqueFilter) params.boutiqueId = boutiqueFilter;
      if (brandFilter) params.brandId = brandFilter;
      if (search) params.search = search;

      const res = await api.get('/inventory', { params });
      setInventory(res.data.inventory || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve serialized inventory stock.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInventory();
  };

  const handleOpenAddModal = () => {
    setAddForm({
      watchId: watches[0]?.id.toString() || '',
      boutiqueId: boutiques[0]?.id.toString() || '',
      serialNumber: `SN-${Math.floor(100000 + Math.random() * 900000)}`,
      inventoryCode: `INV-${Date.now().toString().slice(-6)}`,
      conditionGrade: 'Brand New',
      purchasePrice: '8500.00',
      acquisitionDate: new Date().toISOString().split('T')[0],
      notes: 'Acquired directly from Swiss manufacture headquarters with papers.',
    });
    setIsAddModalOpen(true);
  };

  const handleCreateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.serialNumber.trim() || !addForm.purchasePrice) {
      showToast('error', 'Serial number and acquisition cost are required.');
      return;
    }

    try {
      await api.post('/inventory', {
        watchId: parseInt(addForm.watchId, 10),
        boutiqueId: parseInt(addForm.boutiqueId, 10),
        serialNumber: addForm.serialNumber.trim(),
        inventoryCode: addForm.inventoryCode.trim(),
        conditionGrade: addForm.conditionGrade,
        purchasePrice: parseFloat(addForm.purchasePrice),
        acquisitionDate: addForm.acquisitionDate,
        notes: addForm.notes.trim() || null,
      });
      showToast('success', `Physical watch serial ${addForm.serialNumber} safely recorded.`);
      setIsAddModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to register physical timepiece.');
    }
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setEditForm({
      boutiqueId: item.boutique_id.toString(),
      status: item.status,
      conditionGrade: item.condition_grade,
      purchasePrice: item.purchase_price.toString(),
      notes: item.notes || '',
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      await api.put(`/inventory/${selectedItem.id}`, {
        boutiqueId: parseInt(editForm.boutiqueId, 10),
        status: editForm.status,
        conditionGrade: editForm.conditionGrade,
        purchasePrice: parseFloat(editForm.purchasePrice),
        notes: editForm.notes.trim() || null,
      });
      showToast('success', `Unit ${selectedItem.serial_number} updated.`);
      setIsEditModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to update stock unit.');
    }
  };

  const handleViewTransactions = async (item: InventoryItem) => {
    setSelectedItem(item);
    try {
      const res = await api.get(`/inventory/transactions?inventoryId=${item.id}`);
      setTransactions(res.data.transactions || []);
      setIsTxModalOpen(true);
    } catch (err) {
      showToast('error', 'Failed to retrieve inventory audit ledger.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Physical Watch Inventory</h1>
          <p className="text-gray-400 text-sm mt-1">
            Track individual serial numbers, boutique stock allocations, and audit movements
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Physical Stock Unit</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search serial number, inventory code, model name, ref #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none"
            >
              <option value="">All Inventory Statuses</option>
              <option value="available">Available (Vault/Display)</option>
              <option value="reserved">Reserved (Customer Hold)</option>
              <option value="sold">Sold</option>
              <option value="maintenance">Under Maintenance</option>
            </select>

            <select
              value={boutiqueFilter}
              onChange={(e) => setBoutiqueFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none"
            >
              <option value="">All Boutiques</option>
              {boutiques.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.city})
                </option>
              ))}
            </select>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-xs focus:border-gold focus:outline-none"
            >
              <option value="">All Brands</option>
              {brands.map((br) => (
                <option key={br.id} value={br.id}>
                  {br.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 text-xs uppercase tracking-wider font-semibold transition"
            >
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Auditing physical inventory vaults..." />
      ) : inventory.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No physical inventory records match the selected filters.
        </div>
      ) : (
        <div className="bg-[#171717] border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#0B0B0B] text-xs uppercase tracking-wider text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="py-3.5 px-4">Watch Model / Ref</th>
                <th className="py-3.5 px-4">Unique Serial #</th>
                <th className="py-3.5 px-4">Inventory Code</th>
                <th className="py-3.5 px-4">Boutique Vault</th>
                <th className="py-3.5 px-4">Condition</th>
                <th className="py-3.5 px-4">Acquisition / Retail</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-900/60 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{item.model_name}</div>
                    <div className="text-xs text-gold font-mono">{item.brand_name} • {item.reference_number}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium text-white">
                    {item.serial_number}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-400">
                    {item.inventory_code}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <div className="text-white font-medium">{item.boutique_name}</div>
                    <div className="text-gray-500">{item.boutique_city}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-gray-300">
                    {item.condition_grade}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">
                    <div className="text-gray-400">Cost: {formatCurrency(item.purchase_price)}</div>
                    <div className="text-gold font-semibold">Retail: {formatCurrency(item.retail_price || 0)}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <LuxuryBadge variant={item.status}>{item.status}</LuxuryBadge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleViewTransactions(item)}
                        className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                        title="Movement History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="p-1.5 text-gray-400 hover:text-white hover:bg-neutral-800 transition"
                        title="Edit Stock Item"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Stock Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-xl w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Register Physical Stock Unit
              </h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInventory} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Watch Model Reference *
                </label>
                <select
                  value={addForm.watchId}
                  onChange={(e) => setAddForm({ ...addForm, watchId: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  {watches.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.brand_name} - {w.model_name} ({w.reference_number})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Boutique Vault Location *
                  </label>
                  <select
                    value={addForm.boutiqueId}
                    onChange={(e) => setAddForm({ ...addForm, boutiqueId: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    {boutiques.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Condition Grade
                  </label>
                  <select
                    value={addForm.conditionGrade}
                    onChange={(e) => setAddForm({ ...addForm, conditionGrade: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="Brand New">Brand New (Box & Papers)</option>
                    <option value="Mint">Mint</option>
                    <option value="Near Mint">Near Mint</option>
                    <option value="Store Display">Store Display</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Unique Serial Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={addForm.serialNumber}
                    onChange={(e) => setAddForm({ ...addForm, serialNumber: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Inventory Code (Internal)
                  </label>
                  <input
                    type="text"
                    value={addForm.inventoryCode}
                    onChange={(e) => setAddForm({ ...addForm, inventoryCode: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Purchase Price / Acquisition Cost ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={addForm.purchasePrice}
                    onChange={(e) => setAddForm({ ...addForm, purchasePrice: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Acquisition Date
                  </label>
                  <input
                    type="date"
                    value={addForm.acquisitionDate}
                    onChange={(e) => setAddForm({ ...addForm, acquisitionDate: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Internal Vault / Provenance Notes
                </label>
                <textarea
                  rows={3}
                  value={addForm.notes}
                  onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Add to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Stock Modal */}
      {isEditModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-lg w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                Update Stock Unit: {selectedItem.serial_number}
              </h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateInventory} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Assigned Boutique Vault
                </label>
                <select
                  value={editForm.boutiqueId}
                  onChange={(e) => setEditForm({ ...editForm, boutiqueId: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  {boutiques.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Inventory Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                  <option value="maintenance">Under Maintenance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Condition Grade
                </label>
                <select
                  value={editForm.conditionGrade}
                  onChange={(e) => setEditForm({ ...editForm, conditionGrade: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Mint">Mint</option>
                  <option value="Near Mint">Near Mint</option>
                  <option value="Store Display">Store Display</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Acquisition Cost ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.purchasePrice}
                  onChange={(e) => setEditForm({ ...editForm, purchasePrice: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Vault Notes
                </label>
                <textarea
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-2 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs uppercase tracking-wider text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-light text-black px-6 py-2 text-xs uppercase tracking-wider font-semibold transition"
                >
                  Update Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movement History / Audit Ledger Modal */}
      {isTxModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-2xl w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <h2 className="text-xl font-serif text-white tracking-wide">
                  Audit Ledger: {selectedItem.serial_number}
                </h2>
                <p className="text-xs text-gold font-mono mt-0.5">
                  {selectedItem.model_name} ({selectedItem.reference_number})
                </p>
              </div>
              <button onClick={() => setIsTxModalOpen(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>

            {transactions.length === 0 ? (
              <p className="text-center py-8 text-gray-400 text-sm">
                No recorded movements or status changes for this physical watch.
              </p>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {transactions.map((tx: any) => (
                  <div
                    key={tx.id}
                    className="p-4 bg-[#0B0B0B] border border-neutral-800 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-center text-gray-400">
                      <span className="font-mono text-gold font-semibold uppercase">
                        {tx.transaction_type}
                      </span>
                      <span>{formatDate(tx.created_at)}</span>
                    </div>
                    <div className="text-gray-300">
                      Status changed from{' '}
                      <span className="text-white font-mono">{tx.previous_status || 'Initial'}</span> to{' '}
                      <span className="text-gold font-mono">{tx.new_status}</span>
                    </div>
                    {tx.notes && <div className="text-gray-400 italic">"{tx.notes}"</div>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setIsTxModalOpen(false)}
                className="bg-neutral-800 hover:bg-neutral-700 text-white px-6 py-2 text-xs uppercase tracking-wider transition"
              >
                Close Ledger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}