import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  CreditCard,
  Dumbbell,
  QrCode,
  ShieldCheck,
  Smartphone,
  SunMedium,
  Truck,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import type { HeroBanner } from '../types';

interface HeroSectionProps {
  banners: HeroBanner[];
  onSelectTarget: (target: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ banners, onSelectTarget }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const current = banners[index] || banners[0];
  if (!current) return null;

  const renderHeroIcons = (graphicKey: string) => {
    if (graphicKey === 'hero-tech') {
      return (
        <div className="hidden md:flex items-center gap-3 self-center shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center">
            <CookingPot className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center -mt-6">
            <Wrench className="w-10 h-10 text-amber-300" strokeWidth={1.5} />
          </div>
          <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center">
            <SunMedium className="w-10 h-10 text-yellow-300" strokeWidth={1.5} />
          </div>
        </div>
      );
    }
    if (graphicKey === 'hero-value') {
      return (
        <div className="hidden md:flex items-center gap-3 self-center shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center">
            <BadgePercent className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <div className="w-20 h-20 rounded-2xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center -mt-6">
            <Zap className="w-10 h-10 text-amber-200" strokeWidth={1.5} />
          </div>
        </div>
      );
    }
    return (
      <div className="hidden md:flex items-center gap-3 self-center shrink-0">
        <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs flex items-center justify-center">
          <Trophy className="w-10 h-10 text-white" strokeWidth={1.5} />
        </div>
        <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs flex items-center justify-center -mt-6">
          <Dumbbell className="w-10 h-10 text-amber-100" strokeWidth={1.5} />
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-6 pt-4 md:pt-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Main Hero Carousel (9 cols desktop) */}
        <div className="lg:col-span-9 relative rounded-2xl overflow-hidden border border-slate-200/60 min-h-[260px] sm:min-h-[320px] md:min-h-[360px] flex">
          <div
            className={`w-full bg-gradient-to-r ${current.themeGradient} text-white p-6 sm:p-10 md:p-12 flex flex-col justify-between relative`}
          >
            <div className="flex items-start justify-between gap-6 relative z-10">
              <div className="max-w-xl">
                <p className="text-xs sm:text-sm font-medium text-white/90 mb-2">
                  {current.eyebrow}
                </p>
                <h1
                  className="font-display text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {current.title}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-white/90 max-w-lg leading-relaxed">
                  {current.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectTarget(current.targetCategory)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-semibold text-sm transition-colors shadow-sm cursor-pointer"
                  >
                    <span>{current.ctaText}</span>
                    <ArrowRight className="w-4 h-4 text-[#d9142b]" strokeWidth={2} />
                  </button>
                </div>
              </div>

              {renderHeroIcons(current.graphicKey)}
            </div>

            {/* Bottom Payment Trust Bar inside Hero */}
            <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/90 relative z-10">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" strokeWidth={1.75} />
                Cash on Delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
                CardCan · Visa / Mastercard / AMEX
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                Islandwide Warranty
              </span>
            </div>

            {/* Carousel Controls */}
            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/25 hover:bg-black/45 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
                  className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/25 hover:bg-black/45 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={2} />
                </button>
                <div className="flex items-center gap-1.5 absolute bottom-4 right-5 z-10">
                  {banners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => setIndex(i)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        i === index ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Quick-Shop QR & Express Checkout Card (3 cols desktop) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-base">
              <Smartphone className="w-4 h-4 text-[#d9142b]" strokeWidth={1.75} />
              <span>Shop Faster on Mobile</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Scan to browse tapngrab.lk on your phone with instant CardCan checkout.
            </p>
          </div>

          <div className="my-4 flex items-center justify-center">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col items-center">
              <QrCode className="w-24 h-24 text-slate-900" strokeWidth={1.35} />
              <span className="mt-1.5 text-[10px] font-mono font-semibold text-slate-500">
                tapngrab.lk
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onSelectTarget('deals999')}
              className="w-full py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BadgePercent className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Browse 999 Value Deals</span>
            </button>
            <p className="text-[11px] text-center text-slate-500">
              Secured by CardCan (PayPlus IPG) &amp; COD
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
