import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Shield,
  Award,
  Sparkles,
  ArrowRight,
  Calendar,
  Star,
  Clock,
  Compass,
  CheckCircle,
} from 'lucide-react';
import { Watch, Brand, Category } from '../../types';
import { WatchCard } from '../../components/common/WatchCard';
import { BookingModal } from '../../components/common/BookingModal';
import { AppointmentModal } from '../../components/common/AppointmentModal';
import api from '../../services/api';

export const HomePage: React.FC = () => {
  const [featuredWatches, setFeaturedWatches] = useState<Watch[]>([]);
  const [newArrivals, setNewArrivals] = useState<Watch[]>([]);
  const [limitedEditions, setLimitedEditions] = useState<Watch[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedWatchForBooking, setSelectedWatchForBooking] = useState<Watch | null>(null);
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);

  useEffect(() => {
    // Fetch featured watches
    api.get('/watches?featured=true&limit=4')
      .then((res) => res.data.success && setFeaturedWatches(res.data.watches))
      .catch(console.error);

    // Fetch new arrivals (sorted by newest)
    api.get('/watches?sort=newest&limit=4')
      .then((res) => res.data.success && setNewArrivals(res.data.watches))
      .catch(console.error);

    // Fetch limited editions
    api.get('/watches?limited=true&limit=4')
      .then((res) => res.data.success && setLimitedEditions(res.data.watches))
      .catch(console.error);

    // Fetch brands
    api.get('/brands')
      .then((res) => res.data.success && setBrands(res.data.brands))
      .catch(console.error);

    // Fetch categories
    api.get('/categories')
      .then((res) => res.data.success && setCategories(res.data.categories))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* 1 & 2. HERO BANNER WITH LUXURY WATCH BACKGROUND IMAGE */}
      <section className="relative min-h-[92vh] flex items-center justify-center bg-luxora-black overflow-hidden">
        {/* Background Image with Dark Vignette */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=2000&q=85"
            alt="Haute Horlogerie Luxury Watch Hero"
            className="w-full h-full object-cover object-center opacity-30 transform scale-105 animate-pulse-slow"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-luxora-black via-luxora-black/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-luxora-black via-transparent to-luxora-black/50" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-luxora-borderGold bg-luxora-card/60 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-luxora-gold" />
              <span className="text-xs uppercase tracking-[0.2em] text-luxora-gold font-medium">
                Haute Horlogerie Boutique
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-luxora-white leading-[1.1]">
              Experience Time. <br />
              <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-luxora-gold via-luxora-goldLight to-luxora-goldDark">
                Experience Luxury.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-luxora-lightGray/80 max-w-xl leading-relaxed">
              Curating the world&apos;s most coveted mechanical masterworks from Rolex, Patek Philippe, Audemars Piguet, and Richard Mille. Secured by verified provenance and private salon reservations.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle transform hover:-translate-y-0.5"
              >
                Explore Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setIsAppointmentOpen(true)}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold border border-luxora-border text-luxora-white hover:border-luxora-gold hover:text-luxora-gold bg-luxora-card/40 backdrop-blur-md transition-all"
              >
                <Calendar className="w-4 h-4 text-luxora-gold" /> Book Private Visit
              </button>
            </div>

            {/* Key stats pill */}
            <div className="pt-8 grid grid-cols-3 gap-6 border-t border-luxora-border/60 max-w-md">
              <div>
                <span className="font-serif text-2xl font-bold text-luxora-gold block">12</span>
                <span className="text-[11px] uppercase tracking-wider text-luxora-muted">Master Brands</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-luxora-gold block">100%</span>
                <span className="text-[11px] uppercase tracking-wider text-luxora-muted">Geneva Verified</span>
              </div>
              <div>
                <span className="font-serif text-2xl font-bold text-luxora-gold block">4</span>
                <span className="text-[11px] uppercase tracking-wider text-luxora-muted">Global Salons</span>
              </div>
            </div>
          </div>

          {/* Hero Floating Watch Spotlight Card */}
          <div className="relative w-full max-w-sm lg:max-w-md">
            <div className="relative rounded-2xl bg-gradient-to-b from-luxora-surface/80 to-luxora-card/90 border border-luxora-borderGold p-6 shadow-2xl backdrop-blur-xl group">
              <div className="absolute top-4 right-4">
                <span className="px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-widest bg-luxora-gold/20 text-luxora-gold border border-luxora-gold/30">
                  Salon Spotlight
                </span>
              </div>
              <div className="aspect-square overflow-hidden rounded-xl bg-luxora-black flex items-center justify-center p-4">
                <img
                  src="https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80"
                  alt="Rolex Daytona Oyster Cosmograph"
                  className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="mt-5 space-y-1">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs uppercase tracking-widest text-luxora-gold font-semibold">
                    Rolex
                  </span>
                  <span className="font-serif text-lg font-bold text-luxora-white">$34,500</span>
                </div>
                <h3 className="font-serif text-xl font-medium text-luxora-white">
                  Cosmograph Daytona Panda
                </h3>
                <p className="text-xs text-luxora-muted">Ref. 126500LN • Cerachrom Tachymeter</p>
              </div>
              <div className="mt-4 pt-3 border-t border-luxora-border flex justify-between items-center text-xs">
                <span className="text-emerald-400 font-medium">Beverly Hills & Manhattan In Stock</span>
                <Link
                  to="/collection/1"
                  className="text-luxora-gold hover:underline flex items-center gap-1 font-semibold"
                >
                  View Dossier <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BRAND INTRODUCTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              The Heritage of Haute Horlogerie
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-luxora-white leading-tight">
              A Legacy of Pure Mechanical Distinction
            </h2>
            <p className="text-sm text-luxora-lightGray/80 leading-relaxed">
              At LUXORA, a wristwatch is not an instrument of mere chronology; it is a sacred mechanical sculpture. Founded on principles of Swiss artisanal mastery, our boutiques in Geneva, Beverly Hills, Manhattan, and London provide private client salons dedicated to exceptional calibres.
            </p>
            <p className="text-sm text-luxora-lightGray/80 leading-relaxed">
              Every timepiece in our catalog is authenticated by master horologists, cataloged with rigorous physical serial numbers, and reserved through transactional certainty.
            </p>
            <div className="pt-2 flex items-center gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-luxora-gold" />
                <span className="text-xs text-luxora-white">Certified Origin</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-luxora-gold" />
                <span className="text-xs text-luxora-white">No Double-Booking</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-luxora-gold" />
                <span className="text-xs text-luxora-white">COSC Authenticity</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-luxora-border shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=1200&q=80"
                alt="Swiss Watchmaking Master at Work"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-luxora-charcoal/95 border border-luxora-borderGold p-4 rounded-xl shadow-xl backdrop-blur-md hidden sm:block">
              <p className="font-serif text-sm font-semibold text-luxora-white">Geneva Master Horology</p>
              <p className="text-[11px] text-luxora-muted">Grand Complications & Tourbillon Escapements</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED LUXURY WATCHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              Curated Selection
            </span>
            <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
              Featured Luxury Timepieces
            </h2>
          </div>
          <Link
            to="/collection?featured=true"
            className="text-xs uppercase tracking-widest text-luxora-gold hover:underline inline-flex items-center gap-1 font-semibold"
          >
            View All Featured <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredWatches.map((watch) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              onBookNow={(w) => setSelectedWatchForBooking(w)}
            />
          ))}
        </div>
      </section>

      {/* 5. EXCLUSIVE WATCH COLLECTIONS (Categories) */}
      <section className="bg-luxora-charcoal/50 border-y border-luxora-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              Horological Classifications
            </span>
            <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
              Exclusive Watch Categories
            </h2>
            <p className="text-xs text-luxora-muted mt-2">
              Explore timepieces categorized by mechanical design, engineering purpose, and aesthetic tradition.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                to={`/collection?category=${cat.slug}`}
                className="group relative rounded-xl overflow-hidden bg-luxora-card border border-luxora-border hover:border-luxora-gold transition-all duration-300 aspect-[4/5] flex flex-col justify-end p-4"
              >
                <img
                  src={cat.image_url || 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=600&q=80'}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 opacity-40 group-hover:opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-luxora-black via-luxora-black/50 to-transparent" />
                <div className="relative z-10">
                  <h3 className="font-serif text-sm font-semibold text-luxora-white group-hover:text-luxora-gold transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-[10px] text-luxora-muted block mt-0.5">
                    {cat.watch_count || 'Exclusive'} models
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. POPULAR WATCH BRANDS MARQUEE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            The Haute Horlogerie Pantheon
          </span>
          <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
            Official Luxury Watch Brands
          </h2>
          <p className="text-xs text-luxora-muted mt-2">
            The finest Swiss and European manufactures represented in our global salons.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/collection?brand=${brand.slug}`}
              className="group p-5 rounded-xl bg-luxora-card border border-luxora-border hover:border-luxora-gold flex flex-col items-center justify-center text-center transition-all duration-300 hover:shadow-gold-subtle"
            >
              <div className="w-14 h-14 rounded-full overflow-hidden bg-luxora-surface border border-luxora-border flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <img
                  src={brand.logo_url}
                  alt={brand.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h4 className="font-serif text-sm font-semibold text-luxora-white group-hover:text-luxora-gold transition-colors">
                {brand.name}
              </h4>
              <span className="text-[10px] text-luxora-muted mt-0.5">
                {brand.country_of_origin} • Est. {brand.founded_year}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              Recent Vault Acquisitions
            </span>
            <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
              New Horological Arrivals
            </h2>
          </div>
          <Link
            to="/collection?sort=newest"
            className="text-xs uppercase tracking-widest text-luxora-gold hover:underline inline-flex items-center gap-1 font-semibold"
          >
            Explore All New Arrivals <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((watch) => (
            <WatchCard
              key={watch.id}
              watch={watch}
              onBookNow={(w) => setSelectedWatchForBooking(w)}
            />
          ))}
        </div>
      </section>

      {/* 8 & 9. LIMITED EDITION WATCHES & TOURBILLON SPOTLIGHT */}
      <section className="bg-gradient-to-b from-luxora-charcoal via-luxora-black to-luxora-charcoal border-y border-luxora-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
                Extremely Restricted Production
              </span>
              <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
                Limited Editions & Master Complications
              </h2>
            </div>
            <Link
              to="/collection?limited=true"
              className="text-xs uppercase tracking-widest text-luxora-gold hover:underline inline-flex items-center gap-1 font-semibold"
            >
              View Limited Editions <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {limitedEditions.map((watch) => (
              <WatchCard
                key={watch.id}
                watch={watch}
                onBookNow={(w) => setSelectedWatchForBooking(w)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 10. WHY CHOOSE LUXORA? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
            The LUXORA Standard
          </span>
          <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
            Why Discerning Collectors Choose LUXORA
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold mb-6 shadow-gold-subtle">
              <Shield className="w-6 h-6 text-luxora-gold" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-luxora-white mb-2">
              ACID Transactional Guarantees
            </h3>
            <p className="text-xs text-luxora-muted leading-relaxed">
              Every physical watch is registered with a unique serial number. Our MySQL transaction engine locks records with row-level precision (`FOR UPDATE`), making double-booking physically impossible.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold mb-6 shadow-gold-subtle">
              <Award className="w-6 h-6 text-luxora-gold" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-luxora-white mb-2">
              Official Certificates & COSC
            </h3>
            <p className="text-xs text-luxora-muted leading-relaxed">
              Provenance is everything. We store certified chronometer credentials, manufacture warranty registers, and historical service overhauls in our dedicated relational database.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold mb-6 shadow-gold-subtle">
              <Compass className="w-6 h-6 text-luxora-gold" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-luxora-white mb-2">
              Four Global Private Salons
            </h3>
            <p className="text-xs text-luxora-muted leading-relaxed">
              Schedule personalized salon appointments in Beverly Hills, Manhattan, Geneva, or London with Dom Pérignon reception and horological master briefings.
            </p>
          </div>
        </div>
      </section>

      {/* 11. CUSTOMER TESTIMONIALS */}
      <section className="bg-luxora-surface/40 border-y border-luxora-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              Collector Experiences
            </span>
            <h2 className="font-serif text-3xl font-bold text-luxora-white mt-1">
              Private Client Testimonials
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote:
                  'Acquiring the Patek Philippe 5711 in olive green through LUXORA was an unmatched experience. The Geneva salon reception and instant database provenance confirmation set the gold standard.',
                author: 'Lord Alexander Vane',
                location: 'Bel Air & London',
                rating: 5,
              },
              {
                quote:
                  'The appointment booking system is flawlessly executed. I was greeted with my reserved Royal Oak Jumbo already prepared in the private room. No queue, no uncertainty.',
                author: 'Victoria Sterling',
                location: 'Manhattan 5th Ave',
                rating: 5,
              },
              {
                quote:
                  'As an avid chronograph collector, the ability to inspect the exact serial number, COSC certificates, and service log beforehand makes LUXORA my primary horological resource.',
                author: 'Dr. Sophia Chen',
                location: 'Menlo Park, CA',
                rating: 5,
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="p-8 rounded-2xl bg-luxora-card border border-luxora-border flex flex-col justify-between space-y-4"
              >
                <div className="flex gap-1 text-luxora-gold">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-luxora-lightGray/90 italic leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="pt-4 border-t border-luxora-border">
                  <h4 className="font-serif text-sm font-semibold text-luxora-white">{t.author}</h4>
                  <p className="text-[10px] text-luxora-muted uppercase tracking-wider">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CONTACT / SALON INVITATION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-luxora-charcoal via-luxora-surface to-luxora-charcoal border border-luxora-borderGold p-8 sm:p-14 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-4 max-w-xl text-center lg:text-left">
            <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
              Private Salon Reception
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-luxora-white">
              Schedule Your Private Viewing
            </h2>
            <p className="text-xs sm:text-sm text-luxora-lightGray/80 leading-relaxed">
              Connect with our senior horologists for a private viewing of exceptional calibres. We reserve dedicated private salons for you and your guests.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <button
              onClick={() => setIsAppointmentOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold bg-luxora-gold text-luxora-black hover:bg-luxora-goldLight transition-all shadow-gold-subtle"
            >
              <Calendar className="w-4 h-4" /> Book Appointment
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-xs uppercase tracking-widest font-semibold border border-luxora-border text-luxora-white hover:border-luxora-gold hover:text-luxora-gold transition-colors"
            >
              Boutique Salons
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Booking Modal */}
      <BookingModal
        watch={selectedWatchForBooking}
        isOpen={!!selectedWatchForBooking}
        onClose={() => setSelectedWatchForBooking(null)}
      />

      {/* Interactive Appointment Modal */}
      <AppointmentModal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
      />
    </div>
  );
};
