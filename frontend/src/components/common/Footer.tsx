import React from 'react';
import { Link } from 'react-router-dom';
import { Watch, MapPin, Mail, Phone, ShieldCheck, Award, Clock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-luxora-black border-t border-luxora-border text-luxora-lightGray text-xs">
      {/* Brand pillars */}
      <div className="border-b border-luxora-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-luxora-gold" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider">
                100% Certified Provenance
              </h4>
              <p className="text-luxora-muted text-[11px] mt-0.5">
                Every timepiece backed by manufacture papers and Geneva chronometer registry.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-luxora-gold" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider">
                Physical Inventory Locked
              </h4>
              <p className="text-luxora-muted text-[11px] mt-0.5">
                Row-level locking guarantees zero double-booking on physical serialized watches.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-luxora-gold" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider">
                Master Watchmakers
              </h4>
              <p className="text-luxora-muted text-[11px] mt-0.5">
                Swiss-trained horological specialists at all 4 global salon locations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center shrink-0">
              <MapPin className="w-6 h-6 text-luxora-gold" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider">
                White Glove Delivery
              </h4>
              <p className="text-luxora-muted text-[11px] mt-0.5">
                Fully insured armored transport and in-boutique VIP private salon reception.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand identity */}
        <div className="md:col-span-2 space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-luxora-surface border border-luxora-borderGold flex items-center justify-center text-luxora-gold">
              <Watch className="w-5 h-5" />
            </div>
            <span className="font-serif text-2xl font-bold tracking-widest text-luxora-white">
              LUXORA
            </span>
          </Link>
          <p className="text-luxora-muted leading-relaxed text-xs max-w-sm">
            Experience Time. Experience Luxury. An exclusive haute horlogerie boutique curated for discerning collectors of Rolex, Patek Philippe, Audemars Piguet, and extraordinary mechanical timepieces.
          </p>
          <div className="pt-2 text-[11px] text-luxora-gold font-medium">
            Academic DBMS Capstone Project • Fully Relational MySQL 8.0+
          </div>
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider mb-4">
            Watch Categories
          </h4>
          <ul className="space-y-2 text-luxora-muted">
            <li><Link to="/collection?category=dress-watches" className="hover:text-luxora-gold transition-colors">Dress Watches</Link></li>
            <li><Link to="/collection?category=sports-watches" className="hover:text-luxora-gold transition-colors">Sports Watches</Link></li>
            <li><Link to="/collection?category=diver-watches" className="hover:text-luxora-gold transition-colors">Diver Watches</Link></li>
            <li><Link to="/collection?category=chronograph-watches" className="hover:text-luxora-gold transition-colors">Chronographs</Link></li>
            <li><Link to="/collection?category=skeleton-watches" className="hover:text-luxora-gold transition-colors">Skeleton Openwork</Link></li>
            <li><Link to="/collection?category=tourbillon-watches" className="hover:text-luxora-gold transition-colors">Tourbillons</Link></li>
          </ul>
        </div>

        {/* Global Salons */}
        <div>
          <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider mb-4">
            Boutique Salons
          </h4>
          <ul className="space-y-2.5 text-luxora-muted text-[11px]">
            <li>
              <span className="text-luxora-white font-medium block">Beverly Hills Flagship</span>
              <span>250 N Rodeo Dr, Beverly Hills, CA</span>
            </li>
            <li>
              <span className="text-luxora-white font-medium block">Manhattan Salon Privé</span>
              <span>740 5th Avenue, New York, NY</span>
            </li>
            <li>
              <span className="text-luxora-white font-medium block">Geneva Salon Rhône</span>
              <span>Rue du Rhône 42, Geneva, CH</span>
            </li>
            <li>
              <span className="text-luxora-white font-medium block">Mayfair Gallery</span>
              <span>14 New Bond Street, London, UK</span>
            </li>
          </ul>
        </div>

        {/* Concierge & Portals */}
        <div>
          <h4 className="font-serif text-sm font-semibold text-luxora-white uppercase tracking-wider mb-4">
            Private Access
          </h4>
          <ul className="space-y-2 text-luxora-muted">
            <li><Link to="/contact" className="hover:text-luxora-gold transition-colors">Schedule Salon Visit</Link></li>
            <li><Link to="/login" className="hover:text-luxora-gold transition-colors">Client Sign In</Link></li>
            <li><Link to="/register" className="hover:text-luxora-gold transition-colors">Private Client Registration</Link></li>
            <li><Link to="/staff" className="hover:text-luxora-gold transition-colors">Staff Specialist Portal</Link></li>
            <li><Link to="/admin" className="hover:text-luxora-gold transition-colors">Administrator Console</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-luxora-border/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-luxora-muted">
          <div>
            © {new Date().getFullYear()} LUXORA Haute Horlogerie. All rights reserved.
          </div>
          <div>
            Built with React, Vite, TypeScript, Tailwind CSS, Express, Node.js & MySQL 8.0+.
          </div>
        </div>
      </div>
    </footer>
  );
};
