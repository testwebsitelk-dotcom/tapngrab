import React, { useState } from 'react';
import {
  BadgePercent,
  ChevronDown,
  Globe,
  Headset,
  Home,
  Info,
  LayoutGrid,
  Menu,
  MessageSquareText,
  PackageSearch,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  X,
} from 'lucide-react';
import type { Category, PublicSiteSettings } from '../types';

interface StoreHeaderProps {
  currentPath: string;
  settings: PublicSiteSettings;
  categories: Category[];
  selectedCategory: string;
  searchQuery: string;
  cartCount: number;
  onSearchChange: (q: string) => void;
  onSelectCategory: (catId: string) => void;
  onOpenCart: () => void;
  onNavigate: (path: string) => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  currentPath,
  settings,
  categories,
  selectedCategory,
  searchQuery,
  cartCount,
  onSearchChange,
  onSelectCategory,
  onOpenCart,
  onNavigate,
}) => {
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryPick = (catId: string) => {
    onSelectCategory(catId);
    setCatMenuOpen(false);
    setMobileMenuOpen(false);
    onNavigate('/products');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('/products');
  };

  const navLinks = [
    { path: '/', label: 'Home', Icon: Home },
    { path: '/products', label: 'Products', Icon: ShoppingBag },
    { path: '/deals', label: '999 Deals', Icon: BadgePercent },
    { path: '/track-order', label: 'Track Order', Icon: PackageSearch },
    { path: '/contact', label: 'Contact Us', Icon: MessageSquareText },
  ];

  const isNavActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    if (path === '/contact') return currentPath === '/contact' || currentPath === '/about';
    return currentPath === path;
  };

  return (
    <>
      {/* Desktop Top Utility Strip */}
      <div className="hidden md:block bg-[#d9142b] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="inline-flex items-center gap-1.5 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>About Us</span>
            </button>
            <span className="text-white/40" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-1.5 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Refund &amp; Returns Policy</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white/95 truncate max-w-xs">{settings.announcementText}</span>
            <span className="text-white/40" aria-hidden="true">
              |
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0">
              <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Sri Lanka · LKR</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-14 md:h-18 flex items-center justify-between gap-4 lg:gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden w-10 h-10 -ml-2 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
                onNavigate('/');
              }}
              className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer group"
            >
              <span className="w-8 h-8 rounded-lg bg-[#d9142b] text-white flex items-center justify-center shadow-xs group-hover:bg-[#b80f23] transition-colors">
                <ShoppingBag className="w-4 h-4" strokeWidth={2} />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                tapngrab<span className="text-[#d9142b]">.lk</span>
              </span>
            </button>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-xl items-center bg-slate-50 border border-slate-300 focus-within:border-[#d9142b] focus-within:bg-white rounded-full pl-4 pr-1.5 py-1 transition-colors"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search for electronics, solar lights, tools, home essentials..."
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="w-9 h-9 rounded-full bg-[#d9142b] hover:bg-[#b80f23] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" strokeWidth={2} />
            </button>
          </form>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/track-order')}
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-[#d9142b] border border-slate-200 hover:border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PackageSearch className="w-4 h-4" strokeWidth={1.75} />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Cart</span>
              <span className="tabular-nums font-mono text-xs bg-[#d9142b] text-white px-1.5 py-0.5 rounded-md min-w-[22px] text-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop 5-Page Navigation Strip */}
        <div className="hidden md:block border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 h-12 flex items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#d9142b] hover:bg-[#b80f23] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4" strokeWidth={1.75} />
                  <span>All Categories</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${catMenuOpen ? 'rotate-180' : ''}`}
                    strokeWidth={1.75}
                  />
                </button>
                {catMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setCatMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute left-0 top-full mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl z-40 py-2">
                      <button
                        type="button"
                        onClick={() => handleCategoryPick('all')}
                        className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                          selectedCategory === 'all' && currentPath === '/products'
                            ? 'bg-rose-50 text-[#d9142b]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        All Products
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryPick(cat.id)}
                          className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                            selectedCategory === cat.id && currentPath === '/products'
                              ? 'bg-rose-50 text-[#d9142b] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <nav className="flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-700">
                {navLinks.map((link) => {
                  const active = isNavActive(link.path);
                  const Icon = link.Icon;
                  return (
                    <button
                      key={link.path}
                      type="button"
                      onClick={() => {
                        if (link.path === '/products') {
                          onSelectCategory('all');
                        }
                        onNavigate(link.path);
                      }}
                      className={`h-12 inline-flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#d9142b] text-[#d9142b] font-semibold'
                          : 'border-transparent hover:text-[#d9142b]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-700 whitespace-nowrap shrink-0">
              <Headset className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
              <span className="text-xs text-slate-500">Hotline</span>
              <span className="font-semibold text-slate-900 tabular-nums">{settings.hotline}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Non-sticky Mobile Search Row */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2.5">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center bg-slate-50 border border-slate-300 focus-within:border-[#d9142b] rounded-full pl-3.5 pr-1 py-1"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products on tapngrab.lk..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search"
            className="w-8 h-8 rounded-full bg-[#d9142b] text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" strokeWidth={2} />
          </button>
        </form>
      </div>

      {/* Mobile Slide-Over Navigation & Categories Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
            <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between bg-[#d9142b] text-white">
              <span className="font-display font-bold text-lg flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
                <span>tapngrab.lk</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="p-4 space-y-1 border-b border-slate-200">
              {navLinks.map((link) => {
                const active = isNavActive(link.path);
                const Icon = link.Icon;
                return (
                  <button
                    key={link.path}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (link.path === '/products') onSelectCategory('all');
                      onNavigate(link.path);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 cursor-pointer ${
                      active
                        ? 'bg-rose-50 text-[#d9142b] font-semibold'
                        : 'text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                    <span>{link.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('/checkout');
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-900 hover:bg-slate-100 flex items-center gap-2.5 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" strokeWidth={1.75} />
                <span>Checkout</span>
              </button>
            </div>
            <div className="p-4 flex-1">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-3">
                Shop Categories
              </h3>
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => handleCategoryPick('all')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                    selectedCategory === 'all' && currentPath === '/products'
                      ? 'bg-rose-50 text-[#d9142b] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryPick(cat.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                      selectedCategory === cat.id && currentPath === '/products'
                        ? 'bg-rose-50 text-[#d9142b] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Headset className="w-3.5 h-3.5 text-[#d9142b]" />
                <span>Customer Hotline</span>
              </p>
              <p className="mt-0.5 tabular-nums">{settings.hotline}</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
