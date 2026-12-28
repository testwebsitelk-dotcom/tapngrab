import React, { useState } from 'react';
import {
  CreditCard,
  Headphones,
  Mail,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import type { PublicSiteSettings } from '../types';

interface StoreFooterProps {
  settings: PublicSiteSettings;
  onNavigate: (path: string) => void;
  onSelectCategory: (catId: string) => void;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  settings,
  onNavigate,
  onSelectCategory,
}) => {
  const [devLogoError, setDevLogoError] = useState(false);

  return (
    <>
      {/* Value Propositions Strip */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#d9142b] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">100+ Verified Vendors</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Wide selection of electronics, tools, and daily home gear.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#d9142b] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">Trusted Warranty</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Quality-checked items with 7-day replacement guarantee.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#d9142b] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">Express Delivery</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Fast islandwide shipping across all 25 districts in Sri Lanka.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#d9142b] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900">Customer Support</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Dedicated local support team via phone and email.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-white border-t border-slate-200 mt-4">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#d9142b] text-white flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" strokeWidth={2} />
              </span>
              <span className="font-display text-xl font-extrabold text-slate-900">
                tapngrab<span className="text-[#d9142b]">.lk</span>
              </span>
            </div>
            <div className="mt-4 space-y-2.5 text-sm text-slate-600">
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
                <span>Hotline: {settings.hotline}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
                <span>{settings.email}</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-3">
              Store Pages
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="hover:text-[#d9142b] cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory('all');
                    onNavigate('/products');
                  }}
                  className="hover:text-[#d9142b] cursor-pointer"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/deals')}
                  className="hover:text-[#d9142b] cursor-pointer"
                >
                  999 Super Deals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/track-order')}
                  className="hover:text-[#d9142b] cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="hover:text-[#d9142b] cursor-pointer"
                >
                  Contact &amp; About Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-3">
              We Accept
            </h4>
            <div className="space-y-2 text-xs text-slate-700">
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <CreditCard className="w-4 h-4 text-[#ea580c] shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="font-semibold text-slate-900">CardCan by HUTCH</p>
                  <p className="text-slate-500">VISA · Mastercard · AMEX · LankaQR · FriMi</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="font-semibold text-slate-900">Cash on Delivery (COD)</p>
                  <p className="text-slate-500">Available Islandwide</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-sm text-slate-900 mb-3">
              Delivery Coverage
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Colombo &amp; Suburbs: 1–2 working days. Outstation districts: 2–4 working days via
              registered islandwide courier.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
          Copyright © {new Date().getFullYear()} {settings.storeName} ({settings.domain}). All Rights Reserved.
        </div>

        {/* Centered Developer Badge on White Background Below Footer */}
        <div className="bg-white border-t border-slate-100 py-5 px-4 flex items-center justify-center">
          {!devLogoError ? (
            <img
              src="https://bizstudio.lk/developer.png"
              alt="Developed by BizStudio"
              referrerPolicy="no-referrer"
              onError={() => setDevLogoError(true)}
              className="h-10 sm:h-12 w-auto object-contain mx-auto"
            />
          ) : (
            <span className="text-xs font-medium text-slate-500">
              Developed by BizStudio
            </span>
          )}
        </div>
      </footer>
    </>
  );
};
