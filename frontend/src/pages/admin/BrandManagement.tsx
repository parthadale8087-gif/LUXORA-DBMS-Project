import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Globe, Search, Building2, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Brand } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function BrandManagement() {
  const { showToast } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    logoUrl: '',
    bannerUrl: '',
    countryOfOrigin: 'Switzerland',
    foundedYear: '1868',
    description: '',
    websiteUrl: '',
  });

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await api.get('/brands');
      setBrands(res.data.brands || []);
    } catch (err) {
      showToast('error', 'Failed to retrieve watch brands from database.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (brand?: Brand) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        logoUrl: brand.logo_url || '',
        bannerUrl: brand.banner_url || '',
        countryOfOrigin: brand.country_of_origin,
        foundedYear: brand.founded_year.toString(),
        description: brand.description || '',
        websiteUrl: brand.website_url || '',
      });
    } else {
      setEditingBrand(null);
      setFormData({
        name: '',
        logoUrl: '',
        bannerUrl: '',
        countryOfOrigin: 'Switzerland',
        foundedYear: '1900',
        description: '',
        websiteUrl: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.logoUrl.trim() || !formData.description.trim()) {
      showToast('error', 'Please provide brand name, logo URL, and description.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      logoUrl: formData.logoUrl.trim(),
      bannerUrl: formData.bannerUrl.trim() || null,
      countryOfOrigin: formData.countryOfOrigin.trim(),
      foundedYear: parseInt(formData.foundedYear, 10) || 1900,
      description: formData.description.trim(),
      websiteUrl: formData.websiteUrl.trim() || null,
    };

    try {
      if (editingBrand) {
        await api.put(`/brands/${editingBrand.id}`, payload);
        showToast('success', `${payload.name} updated successfully.`);
      } else {
        await api.post('/brands', payload);
        showToast('success', `${payload.name} created successfully.`);
      }
      setIsModalOpen(false);
      fetchBrands();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to save brand.');
    }
  };

  const toggleBrandStatus = async (brand: Brand) => {
    const newStatus = brand.is_active ? 0 : 1;
    try {
      await api.put(`/brands/${brand.id}`, { isActive: newStatus });
      showToast('success', `${brand.name} status updated.`);
      fetchBrands();
    } catch (err) {
      showToast('error', 'Failed to toggle brand status.');
    }
  };

  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.country_of_origin.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide">Brand Management</h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage prestigious watch houses, historical provenance, and boutique catalogues
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-5 py-2.5 text-xs uppercase tracking-wider font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Luxury Brand</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-[#171717] p-4 border border-neutral-800 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search luxury watch brands..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-neutral-700 text-white pl-10 pr-4 py-2 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div className="text-xs text-gray-400 uppercase tracking-wider">
          Total Houses: <span className="text-gold font-bold">{brands.length}</span>
        </div>
      </div>

      {/* Brands Grid */}
      {loading ? (
        <LoadingSpinner message="Querying brand archives..." />
      ) : filteredBrands.length === 0 ? (
        <div className="text-center py-16 bg-[#171717] border border-neutral-800 text-gray-400">
          No luxury brands found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBrands.map((brand) => (
            <div
              key={brand.id}
              className="bg-[#171717] border border-neutral-800 p-6 flex flex-col justify-between hover:border-gold/40 transition group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-16 h-16 bg-white/5 border border-neutral-700 p-2 flex items-center justify-center rounded">
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="max-h-full max-w-full object-contain filter invert contrast-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Building2 className="w-8 h-8 text-gold" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleBrandStatus(brand)}
                      className={`text-xs px-2.5 py-1 uppercase tracking-wider font-semibold rounded-none ${
                        brand.is_active
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-950/60 text-rose-400 border border-rose-800'
                      }`}
                    >
                      {brand.is_active ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      onClick={() => handleOpenModal(brand)}
                      className="p-1.5 text-gray-400 hover:text-gold hover:bg-neutral-800 transition"
                      title="Edit Brand"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-xl font-serif text-white tracking-wide">{brand.name}</h3>
                  <p className="text-xs text-gold uppercase tracking-widest mt-0.5">
                    {brand.country_of_origin} • Est. {brand.founded_year}
                  </p>
                  <p className="text-xs text-gray-400 mt-3 line-clamp-3 leading-relaxed">
                    {brand.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs text-gray-400">
                <div>
                  Models in Catalog:{' '}
                  <span className="text-white font-semibold">{brand.watch_count || 0}</span>
                </div>
                <div>
                  Stock Units:{' '}
                  <span className="text-gold font-semibold">{brand.available_units || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#171717] border border-neutral-800 max-w-xl w-full p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-xl font-serif text-white tracking-wide">
                {editingBrand ? `Edit Brand: ${editingBrand.name}` : 'Register New Luxury Watch Brand'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Brand Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Patek Philippe, Audemars Piguet"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Country of Origin *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.countryOfOrigin}
                    onChange={(e) => setFormData({ ...formData, countryOfOrigin: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                    Founded Year *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.foundedYear}
                    onChange={(e) => setFormData({ ...formData, foundedYear: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Brand Logo Image URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Website URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-3 py-2 text-sm focus:border-gold focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1.5">
                  Historical Description & Provenance *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the heritage and signature achievements of this manufacture..."
                  className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-3 text-sm focus:border-gold focus:outline-none"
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
                  {editingBrand ? 'Save Changes' : 'Create Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}