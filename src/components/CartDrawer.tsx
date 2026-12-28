import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Product, PublicSiteSettings } from '../types';
import { formatLkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export interface CartEntry {
  product: Product;
  quantity: number;
  variant?: string;
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  settings: PublicSiteSettings;
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string | undefined, qty: number) => void;
  onRemoveItem: (productId: string, variant: string | undefined) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const freeThreshold = settings.freeDeliveryThreshold;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const deliveryFee = subtotal === 0 || remainingForFree === 0 ? 0 : settings.deliveryFee;
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, freeThreshold)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#d9142b]" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
          <p className="text-xs text-slate-700 font-medium">
            {remainingForFree === 0 && subtotal > 0
              ? 'You unlocked Free Islandwide Delivery!'
              : `Add ${formatLkr(remainingForFree)} more for Free Delivery`}
          </p>
          <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#d9142b] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-display font-semibold text-slate-900">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500 max-w-xs">
                Browse trending products and 999 deals to add items to your bag.
              </p>
            </div>
          ) : (
            items.map((entry) => (
              <div
                key={`${entry.product.id}-${entry.variant || 'default'}`}
                className="flex gap-3.5 pb-4 border-b border-slate-100"
              >
                <ProductVisual
                  graphicKey={entry.product.graphicKey}
                  imageUrl={entry.product.imageUrl}
                  title={entry.product.title}
                  className="w-20 h-20 rounded-lg border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
                    {entry.product.title}
                  </h3>
                  {entry.variant && (
                    <p className="text-xs text-slate-500 mt-0.5">{entry.variant}</p>
                  )}
                  <p className="text-sm font-bold text-[#d9142b] mt-1 tabular-nums">
                    {formatLkr(entry.product.price)}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-200 rounded-md">
                      <button
                        type="button"
                        aria-label="Decrease item quantity"
                        onClick={() =>
                          onUpdateQty(entry.product.id, entry.variant, entry.quantity - 1)
                        }
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase item quantity"
                        onClick={() =>
                          onUpdateQty(entry.product.id, entry.variant, entry.quantity + 1)
                        }
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => onRemoveItem(entry.product.id, entry.variant)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {formatLkr(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="tabular-nums font-medium text-slate-900">
                  {deliveryFee === 0 ? 'Free' : formatLkr(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total</span>
                <span className="tabular-nums text-[#d9142b]">
                  {formatLkr(subtotal + deliveryFee)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3 px-4 rounded-xl bg-[#d9142b] hover:bg-[#b80f23] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
