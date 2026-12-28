import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronRight, Home, Search, SlidersHorizontal, Tag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { Category, Product } from '../types';

interface ProductsPageProps {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  searchQuery: string;
  onSelectCategory: (catId: string) => void;
  onSearchChange: (q: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (path: string) => void;
}

type PriceRange = 'all' | 'under_2000' | '2000_5000' | 'above_5000';

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  categories,
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'discount'>('featured');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [visibleCount, setVisibleCount] = useState(16);

  const activeCategoryName =
    selectedCategory === 'all'
      ? 'All Products'
      : categories.find((c) => c.id === selectedCategory)?.name || 'Catalog';

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (priceRange === 'under_2000' && p.price >= 2000) return false;
      if (priceRange === '2000_5000' && (p.price < 2000 || p.price > 5000)) return false;
      if (priceRange === 'above_5000' && p.price <= 5000) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'discount') return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return list;
  }, [products, selectedCategory, priceRange, searchQuery, sortBy]);

  return (
    <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      {/* Breadcrumb */}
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
        <span className="text-slate-900 font-medium">Products</span>
        {selectedCategory !== 'all' && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#d9142b] font-semibold">{activeCategoryName}</span>
          </>
        )}
      </nav>

      {/* Page Title Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {activeCategoryName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 tabular-nums">
            Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} products available
            for islandwide delivery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by keyword..."
              className="pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm w-48 sm:w-56 focus:outline-none focus:border-[#d9142b]"
            />
          </div>
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="pl-8 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-[#d9142b] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Horizontal Category Chips */}
      <div className="lg:hidden mb-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#d9142b] text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-[#d9142b] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-6 sticky top-28">
          <div>
            <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2 mb-3">
              <SlidersHorizontal className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
              <span>Categories</span>
            </h2>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                  selectedCategory === 'all'
                    ? 'bg-rose-50 text-[#d9142b] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>All Products</span>
                <span className="tabular-nums text-slate-400">{products.length}</span>
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      selectedCategory === cat.id
                        ? 'bg-rose-50 text-[#d9142b] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="tabular-nums text-slate-400">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h2 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
              <span>Price Range</span>
            </h2>
            <div className="space-y-1.5 text-xs">
              {(
                [
                  ['all', 'Any Price'],
                  ['under_2000', 'Under LKR 2,000'],
                  ['2000_5000', 'LKR 2,000 – LKR 5,000'],
                  ['above_5000', 'Above LKR 5,000'],
                ] as const
              ).map(([val, label]) => (
                <label key={val} className="flex items-center gap-2 text-slate-700 cursor-pointer py-1">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === val}
                    onChange={() => setPriceRange(val)}
                    className="accent-[#d9142b]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <p className="font-display font-semibold text-slate-900">
                No matching products found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try resetting your category, price range, or search keyword.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  onSearchChange('');
                  setPriceRange('all');
                }}
                className="mt-4 px-5 py-2 rounded-lg bg-[#d9142b] text-white text-xs font-semibold cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {filtered.slice(0, visibleCount).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onOpenProduct={onOpenProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
              {visibleCount < filtered.length && (
                <div className="mt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="px-8 py-2.5 rounded-full border border-[#d9142b] text-[#d9142b] hover:bg-[#d9142b] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Load More Products
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};
