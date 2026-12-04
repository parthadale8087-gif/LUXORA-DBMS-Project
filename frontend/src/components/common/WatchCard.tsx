import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Calendar, Eye, Sparkles } from 'lucide-react';
import { Watch } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { LuxuryBadge } from './LuxuryBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

interface WatchCardProps {
  watch: Watch;
  onBookNow?: (watch: Watch) => void;
  isWishlisted?: boolean;
  onWishlistToggle?: (watchId: number, added: boolean) => void;
}

export const WatchCard: React.FC<WatchCardProps> = ({
  watch,
  onBookNow,
  isWishlisted: initialWishlisted = false,
  onWishlistToggle,
}) => {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  const [wishlisted, setWishlisted] = useState<boolean>(initialWishlisted);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [imgSrc, setImgSrc] = useState<string>(
    watch.primary_image_url || 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80'
  );

  const availableUnits = Number(watch.available_units ?? 0);
  const isAvailable = availableUnits > 0;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      info('Please sign in', 'Sign in to save luxury timepieces to your private vault.');
      return;
    }

    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${watch.id}`);
        setWishlisted(false);
        onWishlistToggle?.(watch.id, false);
        success('Removed from Wishlist', `${watch.model_name} was removed.`);
      } else {
        await api.post('/wishlist', { watchId: watch.id });
        setWishlisted(true);
        onWishlistToggle?.(watch.id, true);
        success('Added to Wishlist', `${watch.model_name} added to your private vault.`);
      }
    } catch {
      error('Wishlist Error', 'Could not update your wishlist.');
    }
  };

  return (
    <div
      className="group relative bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 rounded-xl overflow-hidden transition-all duration-500 hover:shadow-gold-subtle flex flex-col h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top badges */}
      <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-start pointer-events-none">
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          {watch.is_limited_edition ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-2.5 h-2.5" /> Limited Edition
            </span>
          ) : watch.is_featured ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-luxora-gold/20 text-luxora-gold border border-luxora-gold/30">
              Featured
            </span>
          ) : null}
          <LuxuryBadge status={isAvailable ? 'available' : 'reserved'} />
        </div>

        <button
          onClick={handleWishlist}
          title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          className={`pointer-events-auto p-2 rounded-full border transition-all duration-300 backdrop-blur-md ${
            wishlisted
              ? 'bg-luxora-gold text-luxora-black border-luxora-gold shadow-gold-glow'
              : 'bg-luxora-black/60 text-luxora-lightGray border-luxora-border hover:border-luxora-gold hover:text-luxora-gold'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Image Container */}
      <Link to={`/watches/${watch.id}`} className="block relative aspect-square overflow-hidden bg-luxora-surface">
        <img
          src={imgSrc}
          alt={watch.model_name}
          onError={() => setImgSrc('https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80')}
          className="w-full h-full object-cover object-center transform transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-luxora-card via-transparent to-transparent opacity-60" />
      </Link>

      {/* Details Container */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-xs text-luxora-muted mb-1.5 tracking-wider uppercase">
            <span className="text-luxora-gold font-medium">{watch.brand_name || 'Haute Horlogerie'}</span>
            <span className="text-luxora-muted/80">{watch.category_name}</span>
          </div>

          {/* Model Name */}
          <Link to={`/collection/${watch.id}`} className="block group-hover:text-luxora-gold transition-colors">
            <h3 className="font-serif text-lg font-medium text-luxora-white line-clamp-1">
              {watch.model_name}
            </h3>
          </Link>

          {/* Reference Number */}
          <p className="text-xs font-mono text-luxora-muted mt-1">Ref. {watch.reference_number}</p>

          {/* Key Specs Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-luxora-lightGray/80">
            <span className="px-2 py-0.5 rounded bg-luxora-surface/80 border border-luxora-border">
              {watch.movement}
            </span>
            <span className="px-2 py-0.5 rounded bg-luxora-surface/80 border border-luxora-border">
              {watch.case_material}
            </span>
            <span className="px-2 py-0.5 rounded bg-luxora-surface/80 border border-luxora-border">
              {watch.case_diameter_mm}mm
            </span>
          </div>
        </div>

        {/* Pricing and Action Buttons */}
        <div className="mt-5 pt-4 border-t border-luxora-border">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-luxora-muted block">Boutique Price</span>
              <span className="font-serif text-xl font-semibold text-luxora-gold">
                {formatCurrency(watch.price)}
              </span>
            </div>
            {isAvailable ? (
              <span className="text-[11px] text-emerald-400 font-medium">
                {availableUnits} in stock
              </span>
            ) : (
              <span className="text-[11px] text-amber-400 font-medium">
                Waitlist / Inquiry
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/collection/${watch.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-luxora-border text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold transition-colors"
            >
              <Eye className="w-3.5 h-3.5" /> Details
            </Link>

            <button
              onClick={() => onBookNow?.(watch)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-colors shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" /> Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
