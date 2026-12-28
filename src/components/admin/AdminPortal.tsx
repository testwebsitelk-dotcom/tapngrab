import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  Lock,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react';
import type {
  AdminGatewaySettings,
  AdminReportSummary,
  Category,
  HeroBanner,
  Order,
  OrderStatus,
  PayPlusTransactionLog,
  Product,
} from '../../types';
import { CatalogTab } from './CatalogTab';
import { OrdersTab } from './OrdersTab';
import { ReportsTab } from './ReportsTab';
import { SettingsTab } from './SettingsTab';

interface AdminPortalProps {
  products: Product[];
  categories: Category[];
  heroBanners: HeroBanner[];
  onRefreshStorefront: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'reports' | 'orders' | 'catalog' | 'settings';

export const AdminPortal: React.FC<AdminPortalProps> = ({
  products,
  categories,
  heroBanners,
  onRefreshStorefront,
  onNavigate,
}) => {
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    configured: boolean;
    envLocked: boolean;
  }>({ loaded: false, configured: true, envLocked: false });

  // Token strictly held in React memory (never persisted in localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('reports');
  const [report, setReport] = useState<AdminReportSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payplusLogs, setPayplusLogs] = useState<PayPlusTransactionLog[]>([]);
  const [siteSettings, setSiteSettings] = useState<{
    storeName: string;
    domain: string;
    hotline: string;
    email: string;
    announcementText: string;
    deliveryFee: number;
    freeDeliveryThreshold: number;
  } | null>(null);
  const [gatewaySettings, setGatewaySettings] = useState<AdminGatewaySettings | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((d: { configured?: boolean; envLocked?: boolean }) => {
        setAuthStatus({
          loaded: true,
          configured: Boolean(d.configured),
          envLocked: Boolean(d.envLocked),
        });
      })
      .catch(() => {
        setAuthStatus({ loaded: true, configured: true, envLocked: false });
      });
  }, []);

  const authHeaders = useCallback(
    (extra?: Record<string, string>) => ({
      ...(extra || {}),
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    try {
      const [repRes, ordRes, setRes] = await Promise.all([
        fetch('/api/admin/reports', { headers: authHeaders() }),
        fetch('/api/admin/orders', { headers: authHeaders() }),
        fetch('/api/admin/settings', { headers: authHeaders() }),
      ]);

      if (repRes.status === 401 || ordRes.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }

      const repData = (await repRes.json()) as {
        report?: AdminReportSummary;
        payplusLogs?: PayPlusTransactionLog[];
      };
      const ordData = (await ordRes.json()) as {
        orders?: Order[];
        payplusLogs?: PayPlusTransactionLog[];
      };
      const setData = (await setRes.json()) as {
        site?: typeof siteSettings;
        gateway?: AdminGatewaySettings;
      };

      if (repData.report) setReport(repData.report);
      if (ordData.orders) setOrders(ordData.orders);
      if (ordData.payplusLogs) setPayplusLogs(ordData.payplusLogs);
      if (setData.site) setSiteSettings(setData.site);
      if (setData.gateway) setGatewaySettings(setData.gateway);
    } catch {
      showToast('Failed to load admin workspace data.');
    } finally {
      setDataLoading(false);
    }
  }, [token, authHeaders]);

  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token, loadAdminData]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) throw new Error(data.error || 'Setup failed.');
      setToken(data.token);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus({ loaded: true, configured: true, envLocked: false });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to complete admin setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) throw new Error(data.error || 'Invalid credentials.');
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/reports/export', { headers: authHeaders() });
      if (!res.ok) throw new Error('Export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tapngrab-report-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast('Unable to download CSV report.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      showToast(`Order status updated to ${orderStatus}`);
      await loadAdminData();
    }
  };

  const handleCheckPayPlus = async (orderNumber: string) => {
    const res = await fetch(
      `/api/admin/orders/${encodeURIComponent(orderNumber)}/check-payplus`,
      {
        method: 'POST',
        headers: authHeaders(),
      }
    );
    const data = (await res.json()) as { message?: string };
    showToast(data.message || 'PayPlus check completed.');
    await loadAdminData();
  };

  const handleSaveProduct = async (prod: Partial<Product>, existingId?: string) => {
    const url = existingId
      ? `/api/admin/products/${encodeURIComponent(existingId)}`
      : '/api/admin/products';
    const method = existingId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(prod),
    });
    if (!res.ok) {
      showToast('Failed to save product.');
      return;
    }
    showToast(existingId ? 'Product updated.' : 'New product added.');
    await onRefreshStorefront();
    await loadAdminData();
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      showToast('Product deleted.');
      await onRefreshStorefront();
      await loadAdminData();
    }
  };

  const handleCreateCategory = async (name: string) => {
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      showToast('Category added.');
      await onRefreshStorefront();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      showToast('Category deleted.');
      await onRefreshStorefront();
    }
  };

  const handleSaveHeroBanners = async (banners: HeroBanner[]) => {
    const res = await fetch('/api/admin/banners', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ heroBanners: banners }),
    });
    if (res.ok) {
      showToast('Hero banners updated.');
      await onRefreshStorefront();
    }
  };

  const handleSaveSettings = async (payload: {
    site: NonNullable<typeof siteSettings>;
    gateway: {
      payplusEnv: 'sandbox' | 'live';
      merchantId: string;
      applicationKey: string;
      secretKey?: string;
      domain: string;
    };
  }) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await onRefreshStorefront();
      await loadAdminData();
    }
  };

  // Auth Gate Screen
  if (!token) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#d9142b] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </span>
              <div>
                <h1 className="font-display font-bold text-base">tapngrab.lk/admin</h1>
                <p className="text-[11px] text-slate-400">Restricted Store Management Portal</p>
              </div>
            </div>
            <Lock className="w-4 h-4 text-slate-400" />
          </div>

          {!authStatus.loaded ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Checking admin authorization...
            </div>
          ) : !authStatus.configured ? (
            <form onSubmit={handleBootstrap} className="p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">
                  Claim Admin Access
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Set your initial admin password to protect <code>tapngrab.lk/admin</code> and
                  unlock store management &amp; financial reports.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Admin Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#d9142b] hover:bg-[#b80f23] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Initializing...' : 'Create Admin Access & Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-slate-900">
                  Admin Sign In
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Enter your administrator password to access TapNGrab reports and controls.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'Signing in...' : 'Sign In to /admin'}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Return to tapngrab.lk storefront
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'orders', label: 'Orders & PayPlus', icon: ShoppingCart },
    { id: 'catalog', label: 'Catalog & Banners', icon: Package },
    { id: 'settings', label: 'PayPlus & Site Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-950 text-white flex-col shrink-0">
        <div className="px-5 py-5 border-b border-slate-800 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#d9142b] flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-white" />
          </span>
          <div>
            <p className="font-display font-bold text-sm">tapngrab.lk</p>
            <p className="text-[11px] text-slate-400 font-mono">/admin console</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#d9142b] text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-900 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Live Storefront</span>
          </button>
          <button
            type="button"
            onClick={() => setToken(null)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs text-rose-400 hover:bg-slate-900 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="font-mono text-slate-400">tapngrab.lk</span>
            <span className="text-slate-300">/</span>
            <span className="font-display font-bold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="lg:hidden px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Store
            </button>
            <button
              type="button"
              onClick={() => setToken(null)}
              className="lg:hidden px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {toast && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium">
              {toast}
            </div>
          )}

          {activeTab === 'reports' && (
            <ReportsTab
              report={report}
              payplusLogs={payplusLogs}
              loading={dataLoading}
              onRefresh={loadAdminData}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersTab
              orders={orders}
              payplusLogs={payplusLogs}
              onUpdateStatus={handleUpdateOrderStatus}
              onCheckPayPlus={handleCheckPayPlus}
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogTab
              products={products}
              categories={categories}
              heroBanners={heroBanners}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onCreateCategory={handleCreateCategory}
              onDeleteCategory={handleDeleteCategory}
              onSaveHeroBanners={handleSaveHeroBanners}
            />
          )}

          {activeTab === 'settings' && siteSettings && gatewaySettings && (
            <SettingsTab
              site={siteSettings}
              gateway={gatewaySettings}
              onSave={handleSaveSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
};
