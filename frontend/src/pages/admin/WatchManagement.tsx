import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Watch as WatchIcon,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
  Tag,
} from 'lucide-react';
import { Watch, Brand, Category } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const WatchManagement: React.FC = () => {
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [watches, setWatches] = useState<Watch[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchWatches = () => {
    setIsLoading(true);
    const params: Record<string, string> = { limit: '100' };
    if (search) params.search = search;
    if (selectedBrand) params.brand = selectedBrand;
    if (selectedCategory) params.category = selectedCategory;
    if (statusFilter) params.status = statusFilter;

    api.get('/watches', { params })
      .then((res) => {
        if (res.data.success) {
          setWatches(res.data.watches);
        }
      })
      .catch((err) => console.error('Error fetching admin watches:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    api.get('/brands').then((res) => res.data.success && setBrands(res.data.brands));
    api.get('/categories').then((res) => res.data.success && setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    fetchWatches();
  }, [search, selectedBrand, selectedCategory, statusFilter]);

  const handleDelete = async (watch: Watch) => {
    if (!window.confirm(`Are you sure you want to delete or deactivate ${watch.model_name}?`)) return;

    try {
      const res = await api.delete(`/watches/${watch.id}`);
      if (res.data.success) {
        success('Watch Updated', res.data.message);
        fetchWatches();
      }
    } catch (err: any) {
      error('Delete Error', err.response?.data?.message || 'Failed to remove watch.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            Catalog Master
          </span>
          <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
            Luxury Watch Management
          </h1>
          <p className="text-xs text-luxora-muted mt-1">
            Manage luxury watch models, specifications, retail prices, and catalog status.
          </p>
        </div>

        <Link
          to="/admin/watches/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
        >
          <Plus className="w-4 h-4" /> Add Luxury Watch
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="p-4 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col md:flex-row items-center gap-4 justify-between shadow-sm">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search model, reference #..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
          />
          <Search className="w-3.5 h-3.5 text-luxora-gold absolute left-3 top-2.5 pointer-events-none" />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>{b.name}</option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <LoadingSpinner size="lg" label="Querying Watches Catalog..." />
      ) : watches.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <WatchIcon className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">No Watches Found</h3>
          <p className="text-xs text-luxora-muted">Add a new watch or clear search filters.</p>
        </div>
      ) : (
        <div className="bg-luxora-card border border-luxora-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-luxora-surface/70 border-b border-luxora-border text-luxora-muted uppercase tracking-wider">
                <tr>
                  <th className="p-4">Timepiece</th>
                  <th className="p-4">Reference #</th>
                  <th className="p-4">Brand / Category</th>
                  <th className="p-4">Movement & Case</th>
                  <th className="p-4">Retail Price</th>
                  <th className="p-4">Physical Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxora-border">
                {watches.map((w) => (
                  <tr key={w.id} className="hover:bg-luxora-surface/40 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={w.primary_image_url}
                          alt=""
                          className="w-10 h-10 object-cover rounded-lg border border-luxora-border shrink-0 bg-luxora-black"
                        />
                        <div>
                          <span className="font-serif font-bold text-luxora-white block">{w.model_name}</span>
                          <span className="text-[10px] text-luxora-muted">{w.gender} • {w.dial_color} Dial</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-luxora-white">
                      Ref. {w.reference_number}
                    </td>
                    <td className="p-4">
                      <span className="text-luxora-gold font-medium block">{w.brand_name}</span>
                      <span className="text-luxora-muted text-[11px]">{w.category_name}</span>
                    </td>
                    <td className="p-4 text-luxora-lightGray">
                      <span>{w.movement}</span>
                      <span className="text-luxora-muted text-[10px] block">{w.case_material} ({w.case_diameter_mm}mm)</span>
                    </td>
                    <td className="p-4 font-serif text-sm font-bold text-luxora-gold">
                      {formatCurrency(w.price)}
                    </td>
                    <td className="p-4">
                      <span className={Number(w.available_units) > 0 ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                        {w.available_units || 0} Avail / {w.total_units || 0} Units
                      </span>
                    </td>
                    <td className="p-4">
                      <LuxuryBadge status={w.status} />
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/collection/${w.id}`}
                          title="View on site"
                          className="p-1.5 rounded text-luxora-muted hover:text-luxora-white hover:bg-luxora-surface"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to={`/admin/watches/edit/${w.id}`}
                          title="Edit specifications"
                          className="p-1.5 rounded text-luxora-gold hover:text-luxora-goldLight hover:bg-luxora-surface"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(w)}
                          title="Delete or deactivate"
                          className="p-1.5 rounded text-red-400 hover:text-red-300 hover:bg-luxora-surface"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
