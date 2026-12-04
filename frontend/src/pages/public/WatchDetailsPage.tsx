import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar,
  Heart,
  Clock,
  ShieldCheck,
  CheckCircle,
  MapPin,
  ChevronRight,
  Eye,
  Award,
  Sparkles,
} from 'lucide-react';
import { Watch } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { LuxuryBadge } from '../../components/common/LuxuryBadge';
import { BookingModal } from '../../components/common/BookingModal';
import { AppointmentModal } from '../../components/common/AppointmentModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export const WatchDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { success, error, info } = useToast();

  const [watch, setWatch] = useState<Watch | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isWishlisted, setIsWishlisted] = useState<boolean>(false);
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState<boolean>(false);

  useEffect(() => {
    setIsLoading(true);
    api.get(`/watches/${id}`)
      .then((res) => {
        if (res.data.success && res.data.watch) {
          setWatch(res.data.watch);
          setSelectedImage(res.data.watch.primary_image_url);
        }
      })
      .catch((err) => console.error('Error fetching watch details:', err))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleWishlist = async () => {
    if (!user) {
      info('Sign in required', 'Please sign in to save timepieces to your private vault.');
      return;
    }
    if (!watch) return;

    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${watch.id}`);
        setIsWishlisted(false);
        success('Removed from Wishlist', `${watch.model_name} removed.`);
      } else {
        await api.post('/wishlist', { watchId: watch.id });
        setIsWishlisted(true);
        success('Added to Wishlist', `${watch.model_name} saved to your vault.`);
      }
    } catch {
      error('Wishlist Error', 'Could not update wishlist.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Retrieving Horological Dossier from MySQL..." />
      </div>
    );
  }

  if (!watch) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4">
        <h2 className="font-serif text-2xl text-luxora-white">Timepiece Not Found</h2>
        <p className="text-xs text-luxora-muted">The requested reference does not exist or has been archived.</p>
        <Link to="/collection" className="inline-block px-6 py-2.5 rounded-lg bg-luxora-gold text-luxora-black text-xs font-semibold">
          Return to Collection
        </Link>
      </div>
    );
  }

  const availableUnits = Number(watch.available_units ?? 0);
  const isAvailable = availableUnits > 0;

  const specifications = [
    { label: 'Manufacture / Brand', value: watch.brand_name },
    { label: 'Model Name', value: watch.model_name },
    { label: 'Reference Number', value: watch.reference_number },
    { label: 'Watch Classification', value: watch.category_name },
    { label: 'Calibre Movement', value: watch.movement },
    { label: 'Case Material', value: watch.case_material },
    { label: 'Case Diameter', value: `${watch.case_diameter_mm} mm` },
    { label: 'Case Thickness', value: `${watch.case_thickness_mm || 12.0} mm` },
    { label: 'Dial Color & Finish', value: watch.dial_color },
    { label: 'Strap / Bracelet', value: watch.strap_material },
    { label: 'Water Resistance', value: watch.water_resistance },
    { label: 'Power Reserve', value: `${watch.power_reserve_hours} Hours` },
    { label: 'Crystal Material', value: watch.crystal_material },
    { label: 'Horological Complications', value: watch.complications },
    { label: 'International Warranty', value: `${watch.warranty_years} Years Manufacture Warranty` },
    { label: 'Year of Release', value: watch.release_year || 'Heritage Edition' },
    { label: 'Gender Classification', value: watch.gender },
    { label: 'Provenance Certification', value: 'Geneva Certified & COSC Chronometer Tested' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-luxora-muted">
        <Link to="/" className="hover:text-luxora-white">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/collection" className="hover:text-luxora-white">Collections</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/collection?brand=${watch.brand_slug}`} className="hover:text-luxora-white">{watch.brand_name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-luxora-gold truncate max-w-[200px]">{watch.model_name}</span>
      </nav>

      {/* Main Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl bg-luxora-card border border-luxora-border overflow-hidden relative group">
            <img
              src={selectedImage}
              alt={watch.model_name}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              <LuxuryBadge status={isAvailable ? 'available' : 'reserved'} />
              {watch.is_limited_edition && (
                <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Limited Edition
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {watch.images && watch.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {watch.images.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(img.image_url)}
                  className={`aspect-square rounded-xl overflow-hidden border transition-all ${
                    selectedImage === img.image_url
                      ? 'border-luxora-gold shadow-gold-glow scale-95'
                      : 'border-luxora-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Watch Info & Action Controls */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-semibold">
                {watch.brand_name}
              </span>
              <span className="text-xs text-luxora-muted font-mono">Ref. {watch.reference_number}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxora-white leading-tight">
              {watch.model_name}
            </h1>

            <div className="mt-4 flex items-baseline gap-4">
              <span className="font-serif text-3xl font-bold text-luxora-gold">
                {formatCurrency(watch.price)}
              </span>
              <span className="text-xs text-luxora-muted uppercase tracking-wider">
                Excl. Local Duties & Import VAT
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-luxora-surface/60 border border-luxora-border text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-luxora-white font-medium">Boutique Allocation Status:</span>
            </div>
            {isAvailable ? (
              <span className="text-emerald-400 font-semibold">{availableUnits} Unit(s) Available for Reservation</span>
            ) : (
              <span className="text-amber-400 font-semibold">Allocated / Available for In-Store Viewing</span>
            )}
          </div>

          <div className="prose prose-invert max-w-none text-xs text-luxora-lightGray/80 leading-relaxed border-y border-luxora-border py-4">
            <p>{watch.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setIsBookingOpen(true)}
                className="w-full py-3.5 px-6 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Book This Watch
              </button>

              <button
                onClick={() => setIsAppointmentOpen(true)}
                className="w-full py-3.5 px-6 rounded-xl text-xs uppercase tracking-widest font-semibold border border-luxora-borderGold text-luxora-gold hover:bg-luxora-gold hover:text-luxora-black transition-all flex items-center justify-center gap-2"
              >
                <Clock className="w-4 h-4" /> Schedule Boutique Visit
              </button>
            </div>

            <button
              onClick={handleWishlist}
              className={`w-full py-3 rounded-xl text-xs uppercase tracking-wider font-medium border transition-colors flex items-center justify-center gap-2 ${
                isWishlisted
                  ? 'bg-luxora-surface border-luxora-gold text-luxora-gold'
                  : 'bg-luxora-card border-luxora-border text-luxora-lightGray hover:border-luxora-gold hover:text-luxora-gold'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved in Personal Vault' : 'Add to Wishlist'}
            </button>
          </div>

          {/* Boutique Stock Breakdown */}
          {watch.boutiqueStock && watch.boutiqueStock.length > 0 && (
            <div className="pt-4 space-y-2">
              <h4 className="text-xs uppercase tracking-wider text-luxora-muted font-semibold">
                Physical Stock by Boutique Salon
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {watch.boutiqueStock.map((b) => (
                  <div key={b.boutique_id} className="p-2.5 rounded-lg bg-luxora-card border border-luxora-border flex justify-between items-center">
                    <span className="text-luxora-white font-medium">{b.city}</span>
                    <span className={Number(b.available_units) > 0 ? 'text-emerald-400' : 'text-luxora-muted'}>
                      {b.available_units} Available
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Complete 17-Point Specifications Grid */}
      <section className="bg-luxora-card border border-luxora-border rounded-2xl p-8 sm:p-12 space-y-8">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            Technical Horology
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-luxora-white mt-1">
            Complete Specifications
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-xs divide-y md:divide-y-0 divide-luxora-border/50">
          {specifications.map((spec, i) => (
            <div key={i} className="flex justify-between py-3 border-b border-luxora-border/40">
              <span className="text-luxora-muted">{spec.label}</span>
              <span className="font-medium text-luxora-white text-right max-w-xs">{spec.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Official Certificates Dossier */}
      {watch.certificates && watch.certificates.length > 0 && (
        <section className="bg-luxora-surface/40 border border-luxora-borderGold rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-luxora-gold" />
            <h3 className="font-serif text-lg font-bold text-luxora-white">
              Official Certificates & COSC Credentials
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {watch.certificates.map((cert: any) => (
              <div key={cert.id} className="p-4 rounded-xl bg-luxora-card border border-luxora-border space-y-1.5 text-xs">
                <span className="text-[10px] uppercase font-bold text-luxora-gold block">
                  {cert.certificate_type.replace('_', ' ')}
                </span>
                <p className="font-mono font-bold text-luxora-white">Cert. #{cert.certificate_number}</p>
                <p className="text-luxora-muted">Issued by: {cert.issued_by}</p>
                <p className="text-luxora-muted">Assigned Serial: {cert.serial_number}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Timepieces */}
      {watch.relatedWatches && watch.relatedWatches.length > 0 && (
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-xs uppercase tracking-widest text-luxora-gold block font-medium">
                Similar Masterpieces
              </span>
              <h3 className="font-serif text-2xl font-bold text-luxora-white mt-1">
                From the Same Manufacture
              </h3>
            </div>
            <Link to={`/collection?brand=${watch.brand_slug}`} className="text-xs text-luxora-gold hover:underline">
              View All {watch.brand_name}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {watch.relatedWatches.map((rel) => (
              <div key={rel.id} className="bg-luxora-card border border-luxora-border rounded-xl p-4 flex flex-col justify-between">
                <img src={rel.primary_image_url} alt={rel.model_name} className="w-full aspect-square object-cover rounded-lg mb-3" />
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-luxora-gold">{rel.brand_name}</span>
                  <h4 className="font-serif text-sm font-semibold text-luxora-white line-clamp-1">{rel.model_name}</h4>
                  <p className="font-serif text-sm font-bold text-luxora-gold mt-1">{formatCurrency(rel.price)}</p>
                </div>
                <Link to={`/collection/${rel.id}`} className="mt-3 block text-center py-1.5 text-xs font-semibold border border-luxora-border text-luxora-lightGray rounded-lg hover:border-luxora-gold hover:text-luxora-gold transition-colors">
                  View Dossier
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <BookingModal
        watch={watch}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />

      <AppointmentModal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
      />
    </div>
  );
};
