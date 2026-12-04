import React from 'react';
import { ShieldCheck, Award, Clock, MapPin, CheckCircle, Sparkles } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-20">
      {/* Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          The Story of LUXORA
        </span>
        <h1 className="font-serif text-4xl sm:text-6xl font-bold text-luxora-white leading-tight">
          Where Horological Artistry Meets Database Certainty
        </h1>
        <p className="text-sm text-luxora-lightGray/80 leading-relaxed">
          Founded in Geneva in 1892, LUXORA has served monarchs, visionaries, and discerning connoisseurs across four continents. Today, LUXORA pioneers the integration of physical luxury watch salons with advanced relational database precision.
        </p>
      </div>

      {/* Hero Image */}
      <div className="rounded-3xl overflow-hidden border border-luxora-border shadow-2xl relative aspect-[21/9]">
        <img
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80"
          alt="LUXORA Haute Horlogerie Salon Privé"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-luxora-black via-transparent to-transparent opacity-80" />
        <div className="absolute bottom-8 left-8 right-8 text-luxora-white">
          <p className="font-serif text-2xl font-bold">LUXORA Manhattan Salon Privé</p>
          <p className="text-xs text-luxora-gold uppercase tracking-widest mt-1">740 5th Avenue • By Private Appointment Only</p>
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <Award className="w-8 h-8 text-luxora-gold" />
          <h3 className="font-serif text-lg font-bold text-luxora-white">Manufacture Authentication</h3>
          <p className="text-xs text-luxora-muted leading-relaxed">
            Every timepiece admitted to our vault undergoes microscopic inspection by our Swiss-certified master horologists to ensure 100% genuine components, original factory dials, and certified chronometer tolerances.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <ShieldCheck className="w-8 h-8 text-luxora-gold" />
          <h3 className="font-serif text-lg font-bold text-luxora-white">ACID Row-Level Concurrency</h3>
          <p className="text-xs text-luxora-muted leading-relaxed">
            In ultra-luxury horology, false availability is unacceptable. Our backend utilizes MySQL strict transactions with row-level locks, guaranteeing that when you reserve a serial number, it is permanently locked until verified.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-luxora-card border border-luxora-border space-y-3">
          <Sparkles className="w-8 h-8 text-luxora-gold" />
          <h3 className="font-serif text-lg font-bold text-luxora-white">White-Glove Armored Courier</h3>
          <p className="text-xs text-luxora-muted leading-relaxed">
            Whether collecting in our private salon over vintage champagne or opting for insured biometric vault transport to your residence, client privacy and security remain sacred.
          </p>
        </div>
      </div>
    </div>
  );
};
