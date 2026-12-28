import React from 'react';
import { BadgePercent, ChevronRight, Home, Sparkles, SunMedium } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Product } from '../types';

interface DealsPageProps {
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (path: string) => void;
}

export const DealsPage: React.FC<DealsPageProps> = ({
  products,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}) => {
  const deals999 = products.filter((p) => p.section === 'deals999');
  const bmlSolar = products.filter((p) => p.section === 'bml');
  const topDiscounts = [...products]
    .filter((p) => p.discountPercent >= 25)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 10);

  return (
    <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8 space-y-10">
      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 hover:text-[#d9142b] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-900 font-medium">999 Deals &amp; Offers</span>
        </nav>

        <div className="rounded-2xl bg-gradient-to-r from-[#d9142b] via-rose-600 to-orange-500 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-white/90">Limited-Time Sri Lanka Offers</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              999 Value Picks &amp; Super Savers
            </h1>
            <p className="mt-1.5 text-sm text-white/90 max-w-xl">
              Save up to 57% on everyday home gear, sports essentials, and BML commercial solar lighting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            Browse Full Catalog
          </button>
        </div>
      </div>

      {/* 999 Value Picks */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Everything at 999 &amp; Under LKR 2,000
            </h2>
            <p className="text-xs text-slate-500">Budget-friendly problem solvers</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {deals999.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onOpenProduct={onOpenProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* BML Solar & Outdoor Power */}
      {bmlSolar.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <SunMedium className="w-5 h-5 text-amber-600" strokeWidth={1.75} />
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                BML Solar Street Lights &amp; Power Deals
              </h2>
              <p className="text-xs text-slate-500">Waterproof IP67 outdoor illumination</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {bmlSolar.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpenProduct={onOpenProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      )}

      {/* Biggest Price Drops */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <BadgePercent className="w-5 h-5 text-[#d9142b]" />
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Top Markdowns (25% – 57% Off)
            </h2>
            <p className="text-xs text-slate-500">Deepest discounts across all categories</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {topDiscounts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onOpenProduct={onOpenProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
    </main>
  );
};
