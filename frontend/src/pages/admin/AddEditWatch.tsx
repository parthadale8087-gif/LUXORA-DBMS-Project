import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Sparkles, Image, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Brand, Category } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AddEditWatch() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [formData, setFormData] = useState({
    brandId: '',
    categoryId: '',
    modelName: '',
    referenceNumber: '',
    description: '',
    price: '',
    movement: 'Automatic',
    caseMaterial: '18K Yellow Gold',
    caseDiameterMm: '40',
    caseThicknessMm: '12.0',
    dialColor: 'Black',
    strapMaterial: 'Alligator Leather',
    waterResistance: '100m / 330ft',
    powerReserveHours: '72',
    crystalMaterial: 'Scratch-resistant Sapphire',
    complications: 'Date, Chronometer',
    warrantyYears: '5',
    releaseYear: new Date().getFullYear().toString(),
    gender: 'Men',
    primaryImageUrl: '',
    isFeatured: false,
    isLimitedEdition: false,
    status: 'active',
    additionalImages: '',
  });

  useEffect(() => {
    fetchPrerequisites();
    if (isEdit && id) {
      fetchWatchDetails(id);
    }
  }, [id]);

  const fetchPrerequisites = async () => {
    try {
      const [brandRes, catRes] = await Promise.all([
        api.get('/brands'),
        api.get('/categories'),
      ]);
      setBrands(brandRes.data.brands || []);
      setCategories(catRes.data.categories || []);
      if (!isEdit && brandRes.data.brands?.length > 0) {
        setFormData((prev) => ({
          ...prev,
          brandId: brandRes.data.brands[0].id.toString(),
          categoryId: catRes.data.categories?.[0]?.id.toString() || '',
        }));
      }
    } catch (err) {
      showToast('error', 'Failed to load brands and categories.');
    }
  };

  const fetchWatchDetails = async (watchId: string) => {
    try {
      setFetching(true);
      const res = await api.get(`/watches/${watchId}`);
      const w = res.data.watch;
      setFormData({
        brandId: w.brand_id.toString(),
        categoryId: w.category_id.toString(),
        modelName: w.model_name || '',
        referenceNumber: w.reference_number || '',
        description: w.description || '',
        price: w.price.toString(),
        movement: w.movement || 'Automatic',
        caseMaterial: w.case_material || '',
        caseDiameterMm: w.case_diameter_mm?.toString() || '40',
        caseThicknessMm: w.case_thickness_mm?.toString() || '12',
        dialColor: w.dial_color || '',
        strapMaterial: w.strap_material || '',
        waterResistance: w.water_resistance || '',
        powerReserveHours: w.power_reserve_hours?.toString() || '48',
        crystalMaterial: w.crystal_material || '',
        complications: w.complications || '',
        warrantyYears: w.warranty_years?.toString() || '5',
        releaseYear: w.release_year?.toString() || '',
        gender: w.gender || 'Men',
        primaryImageUrl: w.primary_image_url || '',
        isFeatured: Boolean(w.is_featured),
        isLimitedEdition: Boolean(w.is_limited_edition),
        status: w.status || 'active',
        additionalImages: w.images
          ? w.images.filter((img: any) => !img.is_primary).map((img: any) => img.image_url).join('\n')
          : '',
      });
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to load watch specifications.');
      navigate('/admin/watches');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.modelName.trim() || !formData.referenceNumber.trim() || !formData.price || !formData.primaryImageUrl.trim()) {
      showToast('error', 'Please fill in all required fields (Model, Reference, Price, Image URL).');
      return;
    }

    const payload = {
      brandId: parseInt(formData.brandId, 10),
      categoryId: parseInt(formData.categoryId, 10),
      modelName: formData.modelName.trim(),
      referenceNumber: formData.referenceNumber.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      movement: formData.movement,
      caseMaterial: formData.caseMaterial.trim(),
      caseDiameterMm: parseFloat(formData.caseDiameterMm),
      caseThicknessMm: parseFloat(formData.caseThicknessMm) || 12.0,
      dialColor: formData.dialColor.trim(),
      strapMaterial: formData.strapMaterial.trim(),
      waterResistance: formData.waterResistance.trim() || '100m / 330ft',
      powerReserveHours: parseInt(formData.powerReserveHours, 10) || 48,
      crystalMaterial: formData.crystalMaterial.trim() || 'Sapphire Crystal',
      complications: formData.complications.trim() || 'Time and Date',
      warrantyYears: parseInt(formData.warrantyYears, 10) || 5,
      releaseYear: formData.releaseYear ? parseInt(formData.releaseYear, 10) : null,
      gender: formData.gender,
      primaryImageUrl: formData.primaryImageUrl.trim(),
      isFeatured: formData.isFeatured,
      isLimitedEdition: formData.isLimitedEdition,
      status: formData.status,
      additionalImages: formData.additionalImages
        ? formData.additionalImages.split('\n').map((u) => u.trim()).filter(Boolean)
        : [],
    };

    try {
      setLoading(true);
      if (isEdit) {
        await api.put(`/watches/${id}`, payload);
        showToast('success', 'Watch details successfully updated.');
      } else {
        await api.post('/watches', payload);
        showToast('success', 'New luxury timepiece added to catalog.');
      }
      navigate('/admin/watches');
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to save timepiece.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <LoadingSpinner message="Retrieving horological specifications..." />;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/admin/watches"
            className="p-2 text-gray-400 hover:text-gold hover:bg-neutral-900 border border-neutral-800 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif text-white tracking-wide">
              {isEdit ? 'Edit Luxury Timepiece' : 'Add New Luxury Timepiece'}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {isEdit ? `Updating catalog record #${id}` : 'Register a new haute horlogerie reference in the database'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Identity */}
        <div className="bg-[#171717] p-6 border border-neutral-800 space-y-6">
          <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-gold" />
            <span>Timepiece Identity & Classification</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Luxury Brand *
              </label>
              <select
                name="brandId"
                value={formData.brandId}
                onChange={handleChange}
                required
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.country_of_origin})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Watch Category *
              </label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Model Name *
              </label>
              <input
                type="text"
                name="modelName"
                value={formData.modelName}
                onChange={handleChange}
                required
                placeholder="e.g. Submariner Date, Nautilus"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Reference Number (Unique) *
              </label>
              <input
                type="text"
                name="referenceNumber"
                value={formData.referenceNumber}
                onChange={handleChange}
                required
                placeholder="e.g. 126610LN, 5711/1A-010"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Retail Price (USD $) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                placeholder="14500.00"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Gender Classification
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              >
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
              Horological Description *
            </label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Provide historical context, finishing details, movement calibres, and artistic provenance..."
              className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-3 text-sm focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="bg-[#171717] p-6 border border-neutral-800 space-y-6">
          <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3">
            Technical & Calibre Specifications
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Movement Calibre Type *
              </label>
              <select
                name="movement"
                value={formData.movement}
                onChange={handleChange}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              >
                <option value="Automatic">Automatic (Self-winding)</option>
                <option value="Manual-wind">Manual-wind</option>
                <option value="Tourbillon">Tourbillon</option>
                <option value="Spring Drive">Spring Drive</option>
                <option value="Quartz">High-Precision Quartz</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Case Material *
              </label>
              <input
                type="text"
                name="caseMaterial"
                value={formData.caseMaterial}
                onChange={handleChange}
                placeholder="Oystersteel / 18K Sedna Gold"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Case Diameter (mm) *
              </label>
              <input
                type="number"
                step="0.1"
                name="caseDiameterMm"
                value={formData.caseDiameterMm}
                onChange={handleChange}
                required
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Case Thickness (mm)
              </label>
              <input
                type="number"
                step="0.1"
                name="caseThicknessMm"
                value={formData.caseThicknessMm}
                onChange={handleChange}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Dial Color & Finish *
              </label>
              <input
                type="text"
                name="dialColor"
                value={formData.dialColor}
                onChange={handleChange}
                placeholder="Sunburst Blue / Grand Tapisserie"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Strap / Bracelet Material *
              </label>
              <input
                type="text"
                name="strapMaterial"
                value={formData.strapMaterial}
                onChange={handleChange}
                placeholder="Integrated Steel Bracelet / Alligator"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Water Resistance
              </label>
              <input
                type="text"
                name="waterResistance"
                value={formData.waterResistance}
                onChange={handleChange}
                placeholder="300m / 1000ft"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Power Reserve (Hours)
              </label>
              <input
                type="number"
                name="powerReserveHours"
                value={formData.powerReserveHours}
                onChange={handleChange}
                placeholder="70"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Crystal Material
              </label>
              <input
                type="text"
                name="crystalMaterial"
                value={formData.crystalMaterial}
                onChange={handleChange}
                placeholder="Sapphire with anti-reflective coating"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Complications
              </label>
              <input
                type="text"
                name="complications"
                value={formData.complications}
                onChange={handleChange}
                placeholder="Chronograph, Date, Flyback"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Manufacturer Warranty (Years)
              </label>
              <input
                type="number"
                name="warrantyYears"
                value={formData.warrantyYears}
                onChange={handleChange}
                placeholder="5"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Release Year
              </label>
              <input
                type="number"
                name="releaseYear"
                value={formData.releaseYear}
                onChange={handleChange}
                placeholder="2024"
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Media & Gallery */}
        <div className="bg-[#171717] p-6 border border-neutral-800 space-y-6">
          <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3 flex items-center space-x-2">
            <Image className="w-4 h-4 text-gold" />
            <span>High-Resolution Photography & Gallery</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Primary Front Photo URL *
              </label>
              <input
                type="url"
                name="primaryImageUrl"
                value={formData.primaryImageUrl}
                onChange={handleChange}
                required
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>

            {formData.primaryImageUrl && (
              <div className="p-4 bg-[#0B0B0B] border border-neutral-800 flex items-center space-x-4">
                <img
                  src={formData.primaryImageUrl}
                  alt="Preview"
                  className="w-20 h-20 object-cover border border-neutral-700"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <span className="text-xs text-gray-400">Primary display preview</span>
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Additional Gallery Image URLs (one per line)
              </label>
              <textarea
                name="additionalImages"
                rows={3}
                value={formData.additionalImages}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/...&#10;https://images.unsplash.com/..."
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white p-3 text-sm focus:border-gold focus:outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Flags & Status */}
        <div className="bg-[#171717] p-6 border border-neutral-800 space-y-6">
          <h2 className="text-lg font-serif text-gold tracking-wide border-b border-neutral-800 pb-3">
            Boutique Visibility & Catalogue Status
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isFeatured"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="w-4 h-4 text-gold rounded border-neutral-700 bg-neutral-900 focus:ring-gold"
              />
              <label htmlFor="isFeatured" className="text-sm text-gray-200">
                Featured on Homepage
              </label>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isLimitedEdition"
                name="isLimitedEdition"
                checked={formData.isLimitedEdition}
                onChange={handleChange}
                className="w-4 h-4 text-gold rounded border-neutral-700 bg-neutral-900 focus:ring-gold"
              />
              <label htmlFor="isLimitedEdition" className="text-sm text-gray-200">
                Numbered Limited Edition
              </label>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">
                Catalogue Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-[#0B0B0B] border border-neutral-700 text-white px-4 py-2 text-sm focus:border-gold focus:outline-none"
              >
                <option value="active">Active (Available for booking)</option>
                <option value="inactive">Inactive (Hidden from customers)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-neutral-800">
          <Link
            to="/admin/watches"
            className="px-6 py-2.5 text-sm uppercase tracking-wider text-gray-400 hover:text-white transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center space-x-2 bg-gold hover:bg-gold-light text-black px-8 py-3 text-sm uppercase tracking-wider font-semibold transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving Timepiece...' : isEdit ? 'Update Timepiece' : 'Save Timepiece'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}