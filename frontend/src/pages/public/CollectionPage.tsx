import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Watch, Brand, Category } from '../../types';
import { WatchCard } from '../../components/common/WatchCard';
import { BookingModal } from '../../components/common/BookingModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export const CollectionPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [watches, setWatches] = useState<Watch[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Filter States
  const [search, setSearch] = useState<string>(searchParams.get('search') || '');
  const [selectedBrand, setSelectedBrand] = useState<string>(searchParams.get('brand') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState<string>(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState<string>(searchParams.get('maxPrice') || '');
  const [movement, setMovement] = useState<string>(searchParams.get('movement') || '');
  const [caseMaterial, setCaseMaterial] = useState<string>(searchParams.get('caseMaterial') || '');
  const [dialColor, setDialColor] = useState<string>(searchParams.get('dialColor') || '');
  const [strapMaterial, setStrapMaterial] = useState<string>(searchParams.get('strapMaterial') || '');
  const [gender, setGender] = useState<string>(searchParams.get('gender') || '');
  const [availability, setAvailability] = useState<string>(searchParams.get('availability') || '');
  const [sort, setSort] = useState<string>(searchParams.get('sort') || 'popular');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Booking modal
  const [selectedWatchForBooking, setSelectedWatchForBooking] = useState<Watch | null>(null);

  // Fetch reference metadata (brands & categories)
  useEffect(() => {
    api.get('/brands').then((res) => res.data.success && setBrands(res.data.brands));
    api.get('/categories').then((res) => res.data.success && setCategories(res.data.categories));
  }, []);

  // Fetch filtered watches
  useEffect(() => {
    setIsLoading(true);
    const params: Record<string, string> = {};

    if (search) params.search = search;
    if (selectedBrand) params.brand = selectedBrand;
    if (selectedCategory) params.category = selectedCategory;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (movement) params.movement = movement;
    if (caseMaterial) params.caseMaterial = caseMaterial;
    if (dialColor) params.dialColor = dialColor;
    if (strapMaterial) params.strapMaterial = strapMaterial;
    if (gender) params.gender = gender;
    if (availability) params.availability = availability;
    if (sort) params.sort = sort;

    // Check URL parameters for featured or limited
    if (searchParams.get('featured')) params.featured = 'true';
    if (searchParams.get('limited')) params.limited = 'true';

    api.get('/watches', { params })
      .then((res) => {
        if (res.data.success) {
          setWatches(res.data.watches);
          setTotalCount(res.data.count);
        }
      })
      .catch((err) => console.error('Error fetching filtered watches:', err))
      .finally(() => setIsLoading(false));
  }, [
    search,
    selectedBrand,
    selectedCategory,
    minPrice,
    maxPrice,
    movement,
    caseMaterial,
    dialColor,
    strapMaterial,
    gender,
    availability,
    sort,
    searchParams,
  ]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedBrand('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setMovement('');
    setCaseMaterial('');
    setDialColor('');
    setStrapMaterial('');
    setGender('');
    setAvailability('');
    setSort('popular');
    setSearchParams({});
  };

  const movements = ['Automatic', 'Manual-wind', 'Tourbillon', 'Quartz'];
  const materials = ['Oystersteel', 'Titanium', 'Rose Gold', 'White Gold', 'Yellow Gold', 'Ceramic', 'Carbon TPT'];
  const dialColors = ['Black', 'Blue', 'White', 'Green', 'Champagne', 'Silver', 'Burgundy', 'Orange'];
  const strapMaterials = ['Oystersteel', 'Alligator', 'Rubber', 'Titanium', 'Leather'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="mb-10 text-center sm:text-left">
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Haute Horlogerie Catalog
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-luxora-white mt-1">
          The Watch Collection
        </h1>
        <p className="text-xs sm:text-sm text-luxora-muted mt-2 max-w-2xl">
          Discover {totalCount} authentic luxury timepieces from the world&apos;s most prestigious manufactures. Real-time availability verified against physical boutique vaults.
        </p>
      </div>

      {/* Search & Sort Bar */}
      <div className="p-4 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col md:flex-row gap-4 items-center justify-between mb-8 shadow-sm">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, model, reference #..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none placeholder:text-luxora-muted/60"
          />
          <Search className="w-4 h-4 text-luxora-gold absolute left-3.5 top-3 pointer-events-none" />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-luxora-muted hover:text-luxora-white text-xs"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Toggle Mobile & Sorter */}
        <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="md:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-luxora-surface border border-luxora-border text-luxora-white"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-luxora-gold" /> Filters
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-luxora-muted uppercase tracking-wider hidden sm:inline">Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">New Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block space-y-6 bg-luxora-card/60 p-6 rounded-2xl border border-luxora-border h-fit sticky top-28">
          <div className="flex items-center justify-between pb-4 border-b border-luxora-border">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-luxora-gold" />
              <h3 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider">
                Refine Timepieces
              </h3>
            </div>
            <button
              onClick={handleResetFilters}
              title="Reset all filters"
              className="text-xs text-luxora-muted hover:text-luxora-gold flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Boutique Availability
            </label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="">All Watches</option>
              <option value="available">In Stock at Boutique</option>
              <option value="out_of_stock">Waitlist / By Request</option>
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Manufacture / Brand
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="">All Brands (12)</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Watch Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="">All Categories (10)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Price Range ($)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
              />
              <input
                type="number"
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
              />
            </div>
          </div>

          {/* Movement Type */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Movement Calibre
            </label>
            <div className="space-y-1.5">
              {movements.map((mov) => (
                <label key={mov} className="flex items-center gap-2 text-xs text-luxora-lightGray cursor-pointer">
                  <input
                    type="radio"
                    name="movement"
                    value={mov}
                    checked={movement === mov}
                    onChange={(e) => setMovement(e.target.value === movement ? '' : e.target.value)}
                    className="accent-luxora-gold"
                  />
                  <span>{mov}</span>
                </label>
              ))}
              {movement && (
                <button
                  onClick={() => setMovement('')}
                  className="text-[11px] text-luxora-gold hover:underline pt-1 block"
                >
                  Clear Movement
                </button>
              )}
            </div>
          </div>

          {/* Case Material */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Case Material
            </label>
            <select
              value={caseMaterial}
              onChange={(e) => setCaseMaterial(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="">All Materials</option>
              {materials.map((mat) => (
                <option key={mat} value={mat}>
                  {mat}
                </option>
              ))}
            </select>
          </div>

          {/* Dial Color */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Dial Color
            </label>
            <select
              value={dialColor}
              onChange={(e) => setDialColor(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-luxora-surface border border-luxora-border text-luxora-white text-xs focus:border-luxora-gold focus:outline-none"
            >
              <option value="">All Colors</option>
              {dialColors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs uppercase tracking-wider text-luxora-muted block font-semibold mb-2">
              Target Gender
            </label>
            <div className="grid grid-cols-3 gap-1">
              {['Men', 'Women', 'Unisex'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(gender === g ? '' : g)}
                  className={`py-1.5 text-xs rounded border transition-colors ${
                    gender === g
                      ? 'bg-luxora-gold text-luxora-black font-semibold border-luxora-gold'
                      : 'bg-luxora-surface border-luxora-border text-luxora-lightGray hover:border-luxora-muted'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="md:col-span-3">
          {isLoading ? (
            <LoadingSpinner size="lg" label="Querying LUXORA MySQL Database..." />
          ) : watches.length === 0 ? (
            <div className="text-center py-20 p-8 rounded-2xl bg-luxora-card border border-luxora-border space-y-4">
              <Sparkles className="w-8 h-8 text-luxora-gold mx-auto" />
              <h3 className="font-serif text-xl font-semibold text-luxora-white">
                No Luxury Watches Match Your Criteria
              </h3>
              <p className="text-xs text-luxora-muted max-w-md mx-auto">
                Try widening your price range or clearing some of the brand, caliber, and material filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {watches.map((watch) => (
                <WatchCard
                  key={watch.id}
                  watch={watch}
                  onBookNow={(w) => setSelectedWatchForBooking(w)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filters Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-80 max-w-full bg-luxora-charcoal h-full p-6 flex flex-col overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-luxora-border">
              <h3 className="font-serif text-base font-bold text-luxora-white">Filters</h3>
              <button onClick={() => setIsMobileFilterOpen(false)} className="text-luxora-muted hover:text-luxora-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-4 space-y-4">
              <div>
                <label className="text-xs text-luxora-muted uppercase tracking-wider block mb-1">Brand</label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-luxora-surface border border-luxora-border text-luxora-white text-xs"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.slug}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-luxora-muted uppercase tracking-wider block mb-1">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-luxora-surface border border-luxora-border text-luxora-white text-xs"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="pt-4 border-t border-luxora-border mt-auto">
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-2.5 rounded-lg text-xs uppercase font-semibold bg-luxora-gold text-luxora-black"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      <BookingModal
        watch={selectedWatchForBooking}
        isOpen={!!selectedWatchForBooking}
        onClose={() => setSelectedWatchForBooking(null)}
      />
    </div>
  );
};
