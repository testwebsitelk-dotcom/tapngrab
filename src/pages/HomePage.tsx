import React from 'react';
import { ArrowRight, BadgePercent, Cpu, Layers, Sparkles, SunMedium, TrendingUp } from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { ProductCard } from '../components/ProductCard';
import { CategoryIconBadge } from '../components/ProductVisual';
import type { Category, HeroBanner, Product, PromoBanner } from '../types';

interface HomePageProps {
  heroBanners: HeroBanner[];
  promoBanners: PromoBanner[];
  categories: Category[];
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (path: string) => void;
  onSelectCategoryAndGo: (catId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  heroBanners,
  promoBanners,
  categories,
  products,
  onOpenProduct,
  onAddToCart,
  onNavigate,
  onSelectCategoryAndGo,
}) => {
  const trendingProducts = products.filter((p) => p.section === 'trending').slice(0, 5);
  const dealsPreview = products.filter((p) => p.section === 'deals999').slice(0, 5);

  const handleBannerTarget = (target: string) => {
    if (target === 'deals999') {
      onNavigate('/deals');
    } else {
      onSelectCategoryAndGo(target);
    }
  };

  const getPromoIcon = (key: string) => {
    if (key === 'promo-tech') return Cpu;
    if (key === 'promo-solar') return SunMedium;
    return BadgePercent;
  };

  return (
    <main className="space-y-10 pb-8">
      {/* Hero & QR Panel */}
      <HeroSection banners={heroBanners} onSelectTarget={handleBannerTarget} />

      {/* Trending / Popular Right Now */}
      {trendingProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#d9142b] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Trending Now
                </h2>
                <p className="text-xs text-slate-500">Popular picks across Sri Lanka</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/products')}
              className="px-3.5 py-1.5 rounded-lg border border-[#d9142b] text-[#d9142b] hover:bg-[#d9142b] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Shop All Products</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {trendingProducts.map((p) => (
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

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Shop by Category
              </h2>
              <p className="text-xs text-slate-500">Select a department to browse our full catalog</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategoryAndGo('all')}
            className="text-xs font-semibold text-[#d9142b] hover:underline cursor-pointer"
          >
            View All
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategoryAndGo(cat.id)}
              className="group bg-white border border-slate-200 hover:border-[#d9142b] rounded-xl p-3 sm:p-4 flex flex-col items-center text-center transition-all hover:shadow-xs cursor-pointer"
            >
              <CategoryIconBadge iconKey={cat.iconKey} accentColor={cat.accentColor} />
              <span className="mt-2.5 text-xs font-semibold text-slate-800 group-hover:text-[#d9142b] line-clamp-2 leading-tight">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3-Column Promo Banner Strip */}
      {promoBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {promoBanners.map((promo) => {
              const PromoIcon = getPromoIcon(promo.graphicKey);
              return (
                <button
                  key={promo.id}
                  type="button"
                  onClick={() => handleBannerTarget(promo.targetCategory)}
                  className={`text-left rounded-2xl bg-gradient-to-br ${promo.bgGradient} text-white p-6 flex items-center justify-between gap-4 hover:opacity-95 transition-opacity cursor-pointer`}
                >
                  <div>
                    <p className="text-xs font-medium text-white/85">{promo.subtitle}</p>
                    <h3 className="font-display text-lg font-bold mt-1">{promo.title}</h3>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold bg-white text-slate-900 px-3 py-1.5 rounded-lg">
                      <span>{promo.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#d9142b]" strokeWidth={2} />
                    </span>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <PromoIcon className="w-7 h-7 text-white" strokeWidth={1.5} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 999 Deals Teaser */}
      {dealsPreview.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  999 Value Picks
                </h2>
                <p className="text-xs text-slate-500">Top everyday deals &amp; solar specials</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/deals')}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-[#d9142b] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Explore All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {dealsPreview.map((p) => (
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
    </main>
  );
};
