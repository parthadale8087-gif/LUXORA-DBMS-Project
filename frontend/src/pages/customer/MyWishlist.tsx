import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Calendar, Eye, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { BookingModal } from '../../components/common/BookingModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { Watch } from '../../types';
import api from '../../services/api';

export const MyWishlist: React.FC = () => {
  const { success, error } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedWatchForBooking, setSelectedWatchForBooking] = useState<Watch | null>(null);

  const fetchWishlist = () => {
    setIsLoading(true);
    api.get('/wishlist')
      .then((res) => {
        if (res.data.success) {
          setItems(res.data.items);
        }
      })
      .catch((err) => console.error('Error fetching wishlist:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (watchId: number, modelName: string) => {
    try {
      const res = await api.delete(`/wishlist/${watchId}`);
      if (res.data.success) {
        success('Removed', `${modelName} removed from wishlist.`);
        setItems((prev) => prev.filter((i) => i.watch_id !== watchId));
      }
    } catch {
      error('Error', 'Failed to remove watch from wishlist.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Private Collection
        </span>
        <h1 className="font-serif text-3xl font-bold text-luxora-white mt-1">
          My Saved Wishlist
        </h1>
        <p className="text-xs text-luxora-muted mt-1">
          Exclusive timepieces preserved in your private client vault.
        </p>
      </div>

      {isLoading ? (
        <LoadingSpinner size="lg" label="Loading Wishlist..." />
      ) : items.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <Heart className="w-8 h-8 text-luxora-gold mx-auto" />
          <h3 className="font-serif text-lg font-semibold text-luxora-white">Your Vault is Empty</h3>
          <p className="text-xs text-luxora-muted">Save your favorite luxury references while browsing our collection.</p>
          <Link
            to="/collection"
            className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-luxora-gold text-luxora-black text-xs font-semibold"
          >
            Explore Masterpieces
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.wishlist_item_id}
              className="p-5 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col justify-between hover:border-luxora-gold/40 transition-colors shadow-sm"
            >
              <div>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-luxora-surface mb-4">
                  <img src={item.primary_image_url} alt="" className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3">
                    <LuxuryBadge status={Number(item.available_units) > 0 ? 'available' : 'reserved'} />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-wider text-luxora-gold font-semibold">
                    {item.brand_name}
                  </span>
                  <h3 className="font-serif text-base font-bold text-luxora-white">{item.model_name}</h3>
                  <p className="text-xs font-mono text-luxora-muted">Ref. {item.reference_number}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-luxora-border flex justify-between items-baseline">
                  <span className="text-xs text-luxora-muted">Price</span>
                  <span className="font-serif text-lg font-bold text-luxora-gold">
                    {formatCurrency(item.price)}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-luxora-border flex items-center gap-2">
                <Link
                  to={`/collection/${item.watch_id}`}
                  className="flex-1 py-2 text-center text-xs font-medium border border-luxora-border text-luxora-lightGray rounded-lg hover:border-luxora-gold hover:text-luxora-gold transition-colors"
                >
                  View Dossier
                </Link>
                <button
                  onClick={() => setSelectedWatchForBooking({
                    id: item.watch_id,
                    brand_id: 1,
                    category_id: 1,
                    model_name: item.model_name,
                    reference_number: item.reference_number,
                    description: '',
                    price: item.price,
                    movement: 'Automatic',
                    case_material: item.case_material,
                    case_diameter_mm: 40,
                    dial_color: item.dial_color,
                    strap_material: '',
                    water_resistance: '',
                    power_reserve_hours: 48,
                    crystal_material: '',
                    complications: '',
                    warranty_years: 5,
                    gender: 'Unisex',
                    primary_image_url: item.primary_image_url,
                    is_featured: false,
                    is_limited_edition: false,
                    status: 'active',
                    brand_name: item.brand_name,
                  })}
                  className="flex-1 py-2 text-center text-xs font-semibold bg-luxora-gold text-luxora-black rounded-lg hover:bg-luxora-goldLight transition-colors"
                >
                  Book Now
                </button>
                <button
                  onClick={() => handleRemove(item.watch_id, item.model_name)}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-950/40 border border-transparent hover:border-red-900 transition-colors"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BookingModal
        watch={selectedWatchForBooking}
        isOpen={!!selectedWatchForBooking}
        onClose={() => setSelectedWatchForBooking(null)}
      />
    </div>
  );
};
