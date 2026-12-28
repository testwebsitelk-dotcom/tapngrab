import React, { useState } from 'react';
import {
  AirVent,
  Armchair,
  Baby,
  BadgePercent,
  BatteryCharging,
  Car,
  CookingPot,
  Cpu,
  Dumbbell,
  Flame,
  Hammer,
  Lamp,
  Lightbulb,
  Luggage,
  Megaphone,
  Package,
  Printer,
  Scissors,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  SprayCan,
  SunMedium,
  Trophy,
  Utensils,
  Wallet,
  Watch,
  Wrench,
} from 'lucide-react';
import { isSafeUrl } from '../utils/format';

interface ProductVisualProps {
  graphicKey: string;
  imageUrl?: string;
  title: string;
  className?: string;
}

interface StudioStyle {
  bg: string;
  ring: string;
  iconBg: string;
  accent: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  SecondaryIcon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  dark?: boolean;
}

const STUDIO_STYLES: Record<string, StudioStyle> = {
  'spray-kit': {
    bg: 'from-emerald-50 via-teal-50 to-teal-100/80',
    ring: 'border-emerald-200/70',
    iconBg: 'bg-white text-teal-700',
    accent: '#0f766e',
    label: 'HOME CARE',
    Icon: SprayCan,
    SecondaryIcon: Sparkles,
  },
  'door-seal': {
    bg: 'from-amber-50 via-orange-50 to-amber-100/80',
    ring: 'border-amber-200/70',
    iconBg: 'bg-white text-amber-700',
    accent: '#b45309',
    label: 'WEATHER SEAL',
    Icon: ShieldCheck,
    SecondaryIcon: Hammer,
  },
  vcomb: {
    bg: 'from-sky-50 via-blue-50 to-sky-100/80',
    ring: 'border-sky-200/70',
    iconBg: 'bg-white text-sky-700',
    accent: '#0369a1',
    label: 'PERSONAL CARE',
    Icon: Sparkles,
    SecondaryIcon: ShieldCheck,
  },
  'arm-sleeves': {
    bg: 'from-slate-100 via-zinc-100 to-slate-200/80',
    ring: 'border-slate-300/70',
    iconBg: 'bg-white text-slate-800',
    accent: '#1e293b',
    label: 'UPF 50+ SPORT',
    Icon: Dumbbell,
    SecondaryIcon: Trophy,
  },
  'repellent-balls': {
    bg: 'from-lime-50 via-emerald-50 to-green-100/80',
    ring: 'border-lime-200/70',
    iconBg: 'bg-white text-emerald-700',
    accent: '#15803d',
    label: 'NATURAL CARE',
    Icon: Package,
    SecondaryIcon: Sparkles,
  },
  'car-mat': {
    bg: 'from-zinc-100 via-slate-100 to-zinc-200/80',
    ring: 'border-zinc-300/70',
    iconBg: 'bg-white text-zinc-800',
    accent: '#27272a',
    label: 'AUTO GRIP',
    Icon: Car,
    SecondaryIcon: Wrench,
  },
  'sports-watch': {
    bg: 'from-teal-50 via-cyan-50 to-teal-100/80',
    ring: 'border-teal-200/70',
    iconBg: 'bg-white text-teal-700',
    accent: '#0f766e',
    label: 'LED WATERPROOF',
    Icon: Watch,
    SecondaryIcon: Dumbbell,
  },
  figurines: {
    bg: 'from-orange-50 via-amber-50 to-orange-100/80',
    ring: 'border-orange-200/70',
    iconBg: 'bg-white text-orange-600',
    accent: '#ea580c',
    label: 'COLLECTIBLE',
    Icon: Flame,
    SecondaryIcon: Sparkles,
  },
  'dish-rack': {
    bg: 'from-stone-100 via-neutral-100 to-stone-200/80',
    ring: 'border-stone-300/70',
    iconBg: 'bg-white text-stone-700',
    accent: '#57534e',
    label: 'KITCHEN RACK',
    Icon: Utensils,
    SecondaryIcon: CookingPot,
  },
  'spiral-cutter': {
    bg: 'from-green-50 via-lime-50 to-green-100/80',
    ring: 'border-green-200/70',
    iconBg: 'bg-white text-green-700',
    accent: '#15803d',
    label: 'KITCHEN TOOL',
    Icon: Scissors,
    SecondaryIcon: Utensils,
  },
  'solar-light-400': {
    bg: 'from-slate-900 via-slate-800 to-slate-900',
    ring: 'border-slate-700',
    iconBg: 'bg-slate-800 text-amber-400',
    accent: '#fbbf24',
    label: '400W SOLAR',
    Icon: SunMedium,
    SecondaryIcon: Lightbulb,
    dark: true,
  },
  'solar-light-800': {
    bg: 'from-zinc-900 via-neutral-800 to-zinc-900',
    ring: 'border-zinc-700',
    iconBg: 'bg-zinc-800 text-amber-300',
    accent: '#fcd34d',
    label: '800W PRO',
    Icon: SunMedium,
    SecondaryIcon: BatteryCharging,
    dark: true,
  },
  'solar-light-300': {
    bg: 'from-slate-800 via-slate-900 to-zinc-900',
    ring: 'border-slate-700',
    iconBg: 'bg-slate-800 text-yellow-300',
    accent: '#fde047',
    label: '300W IP67',
    Icon: Lightbulb,
    SecondaryIcon: SunMedium,
    dark: true,
  },
  megaphone: {
    bg: 'from-slate-100 via-blue-50 to-blue-100/80',
    ring: 'border-blue-200/70',
    iconBg: 'bg-white text-blue-700',
    accent: '#1d4ed8',
    label: 'SOLAR AUDIO',
    Icon: Megaphone,
    SecondaryIcon: BatteryCharging,
  },
  'thermal-printer': {
    bg: 'from-cyan-50 via-sky-50 to-slate-200/70',
    ring: 'border-sky-200/70',
    iconBg: 'bg-white text-sky-800',
    accent: '#0369a1',
    label: '80MM POS',
    Icon: Printer,
    SecondaryIcon: Cpu,
  },
  'air-fryer': {
    bg: 'from-neutral-100 via-stone-100 to-stone-200/80',
    ring: 'border-stone-300/70',
    iconBg: 'bg-white text-slate-900',
    accent: '#18181b',
    label: '6L 1800W',
    Icon: CookingPot,
    SecondaryIcon: Flame,
  },
  'play-mat': {
    bg: 'from-emerald-50 via-sky-50 to-sky-100/80',
    ring: 'border-emerald-200/70',
    iconBg: 'bg-white text-emerald-700',
    accent: '#059669',
    label: 'KIDS RUG',
    Icon: Baby,
    SecondaryIcon: Car,
  },
  'herb-grinder': {
    bg: 'from-lime-50 via-green-50 to-emerald-100/80',
    ring: 'border-green-200/70',
    iconBg: 'bg-white text-green-700',
    accent: '#16a34a',
    label: 'CHEF MILL',
    Icon: Utensils,
    SecondaryIcon: Scissors,
  },
  'black-watch': {
    bg: 'from-neutral-900 via-stone-900 to-zinc-800',
    ring: 'border-neutral-700',
    iconBg: 'bg-neutral-800 text-rose-400',
    accent: '#fb7185',
    label: 'CHRONOGRAPH',
    Icon: Watch,
    SecondaryIcon: ShieldCheck,
    dark: true,
  },
  'mini-chainsaw': {
    bg: 'from-amber-50 via-rose-50 to-red-100/80',
    ring: 'border-rose-200/70',
    iconBg: 'bg-white text-[#d9142b]',
    accent: '#d9142b',
    label: '48V CORDLESS',
    Icon: Wrench,
    SecondaryIcon: BatteryCharging,
  },
  'hair-curler': {
    bg: 'from-rose-50 via-pink-50 to-pink-100/80',
    ring: 'border-pink-200/70',
    iconBg: 'bg-white text-pink-600',
    accent: '#db2777',
    label: 'CERAMIC PRO',
    Icon: AirVent,
    SecondaryIcon: Sparkles,
  },
  'leather-wallet': {
    bg: 'from-stone-100 via-amber-50 to-amber-100/80',
    ring: 'border-amber-200/70',
    iconBg: 'bg-white text-stone-800',
    accent: '#44403c',
    label: 'RFID LEATHER',
    Icon: Wallet,
    SecondaryIcon: ShieldCheck,
  },
  'motion-holder': {
    bg: 'from-sky-50 via-indigo-50 to-indigo-100/80',
    ring: 'border-indigo-200/70',
    iconBg: 'bg-white text-indigo-700',
    accent: '#4f46e5',
    label: 'PIR SENSOR',
    Icon: Lightbulb,
    SecondaryIcon: Cpu,
  },
  'air-sofa': {
    bg: 'from-slate-100 via-indigo-50 to-indigo-100/80',
    ring: 'border-indigo-200/70',
    iconBg: 'bg-white text-slate-800',
    accent: '#334155',
    label: 'AIR LOUNGE',
    Icon: Armchair,
    SecondaryIcon: Sparkles,
  },
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  graphicKey,
  imageUrl,
  title,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const style = STUDIO_STYLES[graphicKey] || {
    bg: 'from-slate-100 to-slate-200',
    ring: 'border-slate-200',
    iconBg: 'bg-white text-[#d9142b]',
    accent: '#d9142b',
    label: 'TAPNGRAB PICK',
    Icon: ShoppingBag,
  };

  if (imageUrl && isSafeUrl(imageUrl) && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const { Icon, SecondaryIcon } = style;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.bg} flex flex-col items-center justify-center select-none ${className}`}
    >
      {/* Subtle Studio Backdrop Circle */}
      <div
        className={`relative w-20 h-20 rounded-2xl border ${style.ring} ${style.iconBg} shadow-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-105`}
      >
        <Icon className="w-10 h-10" strokeWidth={1.5} />
        {SecondaryIcon && (
          <span
            className={`absolute -bottom-2 -right-2 w-7 h-7 rounded-lg border ${style.ring} ${
              style.dark ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-600'
            } shadow-xs flex items-center justify-center`}
          >
            <SecondaryIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
          </span>
        )}
      </div>
      <span
        className={`mt-3 text-[10px] font-semibold tracking-wider uppercase ${
          style.dark ? 'text-slate-300' : 'text-slate-600'
        }`}
      >
        {style.label}
      </span>
    </div>
  );
};

export const CategoryIconBadge: React.FC<{
  iconKey: string;
  accentColor: string;
}> = ({ iconKey, accentColor }) => {
  const map: Record<
    string,
    React.ComponentType<{ className?: string; strokeWidth?: number }>
  > = {
    blender: CookingPot,
    wrench: Wrench,
    briefcase: Luggage,
    cpu: Cpu,
    shirt: Shirt,
    sparkles: Sparkles,
    trophy: Dumbbell,
    watch: Watch,
    'shopping-basket': ShoppingBasket,
    baby: Baby,
    lamp: Armchair,
    sun: SunMedium,
    tag: BadgePercent,
    battery: BatteryCharging,
    spray: SprayCan,
    printer: Printer,
    decor: Lamp,
  };
  const Icon = map[iconKey] || Package;
  return (
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 border border-black/5"
      style={{
        backgroundColor: `${accentColor}14`,
        color: accentColor,
      }}
    >
      <Icon className="w-6 h-6" strokeWidth={1.75} />
    </div>
  );
};
