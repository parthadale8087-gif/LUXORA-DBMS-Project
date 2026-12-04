import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Shield } from 'lucide-react';
import { Brand } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import api from '../../services/api';

export const BrandsPage: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/brands')
      .then((res) => res.data.success && setBrands(res.data.brands))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <LoadingSpinner size="lg" label="Loading Luxury Brands..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.25em] text-luxora-gold font-medium block">
          Haute Horlogerie Partners
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-luxora-white">
          Our Luxury Manufactures
        </h1>
        <p className="text-xs sm:text-sm text-luxora-muted leading-relaxed">
          Explore the world&apos;s most revered watchmaking houses, each with centuries of unbroken horological lineage, artisanal hand-finishing, and mechanical patents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {brands.map((brand) => (
          <div
            key={brand.id}
            className="group rounded-2xl bg-luxora-card border border-luxora-border hover:border-luxora-gold/50 p-6 flex flex-col justify-between transition-all duration-500 hover:shadow-gold-subtle"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-luxora-surface border border-luxora-border flex items-center justify-center p-2 group-hover:scale-105 transition-transform">
                  <img src={brand.logo_url} alt={brand.name} className="w-full h-full object-cover rounded-xl" />
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-luxora-gold block">
                    Est. {brand.founded_year}
                  </span>
                  <span className="text-xs text-luxora-muted">{brand.country_of_origin}</span>
                </div>
              </div>

              <h3 className="font-serif text-2xl font-bold text-luxora-white group-hover:text-luxora-gold transition-colors">
                {brand.name}
              </h3>

              <p className="text-xs text-luxora-lightGray/80 mt-3 leading-relaxed line-clamp-3">
                {brand.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-luxora-border flex items-center justify-between">
              <span className="text-xs text-luxora-muted">
                {brand.watch_count || 0} Models in Catalog
              </span>
              <Link
                to={`/collection?brand=${brand.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-luxora-gold hover:underline"
              >
                View Collection <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
