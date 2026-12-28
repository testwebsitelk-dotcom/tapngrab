import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminPortal } from './components/admin/AdminPortal';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ProductModal } from './components/ProductModal';
import { StoreFooter } from './components/StoreFooter';
import { StoreHeader } from './components/StoreHeader';
import { UatGatewayPortal } from './components/UatGatewayPortal';
import { ContactAboutPage } from './pages/ContactAboutPage';
import { DealsPage } from './pages/DealsPage';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import type { Product, StorefrontPayload } from './types';

function normalizePath(rawPath: string): string {
  const [pathname] = rawPath.split('?');
  return pathname.replace(/\/+$/, '') || '/';
}

function getQueryParam(fullUrl: string, key: string): string {
  const qIndex = fullUrl.indexOf('?');
  if (qIndex === -1) return '';
  const params = new URLSearchParams(fullUrl.slice(qIndex + 1));
  return params.get(key) || '';
}

export default function App() {
  const [route, setRoute] = useState<string>(
    () => window.location.pathname + window.location.search
  );
  const [storefront, setStorefront] = useState<StorefrontPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    getQueryParam(window.location.pathname + window.location.search, 'category') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartToast, setCartToast] = useState('');

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setRoute(nextPath);
    const cat = getQueryParam(nextPath, 'category');
    if (cat) setSelectedCategory(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const full = window.location.pathname + window.location.search;
      setRoute(full);
      const cat = getQueryParam(full, 'category');
      if (cat) setSelectedCategory(cat);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const loadStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (res.ok) {
        const data = (await res.json()) as StorefrontPayload;
        setStorefront(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront]);

  const handleAddToCart = (product: Product, quantity = 1, variant?: string) => {
    const chosenVariant = variant ?? product.variants?.[0];
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.variant === chosenVariant
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(product.stock, next[idx].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, quantity, variant: chosenVariant }];
    });
    setCartToast(`Added "${product.title}" to cart`);
    setTimeout(() => setCartToast(''), 2400);
  };

  const handleBuyNow = (product: Product, quantity = 1, variant?: string) => {
    handleAddToCart(product, quantity, variant);
    setActiveProduct(null);
    setCartOpen(false);
    navigate('/checkout');
  };

  const handleUpdateQty = (productId: string, variant: string | undefined, qty: number) => {
    if (qty <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.product.id === productId && i.variant === variant))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.variant === variant
          ? { ...i, quantity: Math.min(i.product.stock, qty) }
          : i
      )
    );
  };

  const handleRemoveItem = (productId: string, variant: string | undefined) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.variant === variant))
    );
  };

  const handleSelectCategoryAndGo = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      navigate('/products');
    } else {
      navigate(`/products?category=${encodeURIComponent(catId)}`);
    }
  };

  const pathname = normalizePath(route);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  if (loading || !storefront) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#d9142b] mx-auto animate-pulse" />
          <p className="text-sm font-medium text-slate-600">Loading tapngrab.lk...</p>
        </div>
      </div>
    );
  }

  // Strictly isolated /admin route (only accessible via tapngrab.lk/admin)
  if (pathname === '/admin') {
    return (
      <AdminPortal
        products={storefront.products}
        categories={storefront.categories}
        heroBanners={storefront.heroBanners}
        onRefreshStorefront={loadStorefront}
        onNavigate={navigate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <StoreHeader
        currentPath={pathname}
        settings={storefront.settings}
        categories={storefront.categories}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        cartCount={cartCount}
        onSearchChange={setSearchQuery}
        onSelectCategory={setSelectedCategory}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={navigate}
      />

      {cartToast && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{cartToast}</span>
        </div>
      )}

      <div className="flex-1">
        {pathname === '/' && (
          <HomePage
            heroBanners={storefront.heroBanners}
            promoBanners={storefront.promoBanners}
            categories={storefront.categories}
            products={storefront.products}
            onOpenProduct={setActiveProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onNavigate={navigate}
            onSelectCategoryAndGo={handleSelectCategoryAndGo}
          />
        )}

        {pathname === '/products' && (
          <ProductsPage
            products={storefront.products}
            categories={storefront.categories}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onSelectCategory={(catId) => {
              setSelectedCategory(catId);
              navigate(
                catId === 'all' ? '/products' : `/products?category=${encodeURIComponent(catId)}`
              );
            }}
            onSearchChange={setSearchQuery}
            onOpenProduct={setActiveProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onNavigate={navigate}
          />
        )}

        {pathname === '/deals' && (
          <DealsPage
            products={storefront.products}
            onOpenProduct={setActiveProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onNavigate={navigate}
          />
        )}

        {(pathname === '/track-order' || pathname === '/order-confirmation') && (
          <OrderTrackingView
            initialOrderId={getQueryParam(route, 'orderId')}
            isConfirmation={pathname === '/order-confirmation'}
            onNavigate={navigate}
          />
        )}

        {(pathname === '/contact' || pathname === '/about') && (
          <ContactAboutPage settings={storefront.settings} onNavigate={navigate} />
        )}

        {pathname === '/checkout' && (
          <CheckoutView
            items={cart}
            settings={storefront.settings}
            onBackToShop={() => navigate('/products')}
            onClearCart={() => setCart([])}
            onNavigate={navigate}
          />
        )}

        {pathname === '/uat-gateway' && (
          <UatGatewayPortal
            orderNumber={getQueryParam(route, 'orderId')}
            onNavigate={navigate}
          />
        )}

        {![
          '/',
          '/products',
          '/deals',
          '/track-order',
          '/order-confirmation',
          '/contact',
          '/about',
          '/checkout',
          '/uat-gateway',
        ].includes(pathname) && (
          <HomePage
            heroBanners={storefront.heroBanners}
            promoBanners={storefront.promoBanners}
            categories={storefront.categories}
            products={storefront.products}
            onOpenProduct={setActiveProduct}
            onAddToCart={(prod) => handleAddToCart(prod, 1)}
            onNavigate={navigate}
            onSelectCategoryAndGo={handleSelectCategoryAndGo}
          />
        )}
      </div>

      <StoreFooter
        settings={storefront.settings}
        onNavigate={navigate}
        onSelectCategory={setSelectedCategory}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={storefront.settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          navigate('/checkout');
        }}
      />
    </div>
  );
}
