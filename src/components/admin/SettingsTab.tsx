import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Save } from 'lucide-react';
import type { AdminGatewaySettings } from '../../types';

interface SiteSettingsForm {
  storeName: string;
  domain: string;
  hotline: string;
  email: string;
  announcementText: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

interface SettingsTabProps {
  site: SiteSettingsForm;
  gateway: AdminGatewaySettings;
  onSave: (payload: {
    site: SiteSettingsForm;
    gateway: {
      payplusEnv: 'sandbox' | 'live';
      merchantId: string;
      applicationKey: string;
      secretKey?: string;
      domain: string;
    };
  }) => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ site, gateway, onSave }) => {
  const [siteForm, setSiteForm] = useState<SiteSettingsForm>(site);
  const [payplusEnv, setPayplusEnv] = useState<'sandbox' | 'live'>(gateway.payplusEnv);
  const [merchantId, setMerchantId] = useState(gateway.merchantId);
  const [applicationKey, setApplicationKey] = useState(gateway.applicationKey);
  const [domain, setDomain] = useState(gateway.domain || 'tapngrab.lk');
  const [secretKey, setSecretKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://tapngrab.lk';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSave({
        site: siteForm,
        gateway: {
          payplusEnv,
          merchantId,
          applicationKey,
          domain,
          ...(secretKey.trim() ? { secretKey: secretKey.trim() } : {}),
        },
      });
      setSecretKey('');
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Storefront &amp; PayPlus UAT settings updated successfully.</span>
        </div>
      )}

      {/* PayPlus UAT v1.5 Gateway Config */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#ea580c]" />
              <span>CardCan by HUTCH — PayPlus UAT API (Version 1.5)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Powered by DirectPay &amp; Digi Ceylon. HMAC-SHA256 signed session creation and Base64 notifyUrl verification.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-700">
            {gateway.hasSecretKey ? 'Secret Key Configured' : 'UAT Simulator Mode'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Environment</label>
            <select
              value={payplusEnv}
              onChange={(e) => setPayplusEnv(e.target.value === 'live' ? 'live' : 'sandbox')}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="sandbox">Sandbox (gateway-sandbox-api-uat.payplus.lk)</option>
              <option value="live">Live (gateway-live-api-uat.payplus.lk)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Registered Domain</label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="tapngrab.lk"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Merchant ID</label>
            <input
              type="text"
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              placeholder="Enter PayPlus Merchant ID"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Application Key</label>
            <input
              type="text"
              value={applicationKey}
              onChange={(e) => setApplicationKey(e.target.value)}
              placeholder="Enter PayPlus Application Key"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              HMAC Secret Key {gateway.hasSecretKey ? '(Leave blank to keep existing key)' : ''}
            </label>
            <input
              type="password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder={gateway.hasSecretKey ? '••••••••••••••••••••••••' : 'Enter PayPlus Secret Key'}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] font-mono text-slate-600">
          <p>
            <strong className="text-slate-800">notifyUrl (POST):</strong>{' '}
            {originUrl}/api/payments/payplus/notify
          </p>
          <p>
            <strong className="text-slate-800">redirectUrl (GET):</strong>{' '}
            {originUrl}/order-confirmation?orderId=&#123;orderId&#125;
          </p>
        </div>
      </section>

      {/* General Site Settings */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display font-bold text-base text-slate-900 pb-3 border-b border-slate-100">
          Storefront &amp; Delivery Settings
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Store Name</label>
            <input
              type="text"
              value={siteForm.storeName}
              onChange={(e) => setSiteForm({ ...siteForm, storeName: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Hotline</label>
            <input
              type="text"
              value={siteForm.hotline}
              onChange={(e) => setSiteForm({ ...siteForm, hotline: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Support Email</label>
            <input
              type="email"
              value={siteForm.email}
              onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Primary Domain</label>
            <input
              type="text"
              value={siteForm.domain}
              onChange={(e) => setSiteForm({ ...siteForm, domain: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Standard Delivery Fee (LKR)
            </label>
            <input
              type="number"
              min={0}
              value={siteForm.deliveryFee}
              onChange={(e) =>
                setSiteForm({ ...siteForm, deliveryFee: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Free Delivery Above (LKR)
            </label>
            <input
              type="number"
              min={0}
              value={siteForm.freeDeliveryThreshold}
              onChange={(e) =>
                setSiteForm({ ...siteForm, freeDeliveryThreshold: Number(e.target.value) })
              }
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Top Announcement Banner
            </label>
            <input
              type="text"
              value={siteForm.announcementText}
              onChange={(e) => setSiteForm({ ...siteForm, announcementText: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 rounded-xl bg-[#d9142b] hover:bg-[#b80f23] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Saving Settings...' : 'Save All Settings'}</span>
      </button>
    </form>
  );
};
