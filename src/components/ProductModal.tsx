import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShieldCheck, ShoppingCart, Truck, X } from 'lucide-react';
import type { Product } from '../types';
import { formatLkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, variant?: string) => void;
  onBuyNow: (product: Product, quantity: number, variant?: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [qty, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product?.variants?.[0]
  );

  if (!product) return null;

  const activeVariant = selectedVariant ?? product.variants?.[0];
  const outOfStock = product.stock <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 bg-white w-full sm:max-w-3xl sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <span className="text-xs font-medium text-slate-500">
            {product.categoryName} · SKU {product.sku}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <ProductVisual
              graphicKey={product.graphicKey}
              imageUrl={product.imageUrl}
              title={product.title}
              className="w-full aspect-square rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {product.title}
              </h2>

              <div className="mt-3 flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-extrabold text-[#d9142b]">
                  {formatLkr(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      {formatLkr(product.originalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      Save {product.discountPercent}%
                    </span>
                  </>
                )}
              </div>

              <div className="mt-2 text-xs text-slate-600 flex items-center gap-1.5">
                <CheckCircle2
                  className={`w-4 h-4 ${outOfStock ? 'text-rose-500' : 'text-emerald-600'}`}
                />
                <span>
                  {outOfStock
                    ? 'Currently out of stock'
                    : `In Stock (${product.stock} available)`}
                </span>
              </div>

              <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {product.variants && product.variants.length > 0 && (
                <div className="mt-5">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Select Option
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          activeVariant === v
                            ? 'border-[#d9142b] bg-rose-50 text-[#d9142b]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Quantity
                </label>
                <div className="inline-flex items-center border border-slate-200 rounded-lg">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddToCart(product, qty, activeVariant);
                    onClose();
                  }}
                  className="py-2.5 px-4 rounded-lg border border-slate-900 text-slate-900 hover:bg-slate-50 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onBuyNow(product, qty, activeVariant);
                    onClose();
                  }}
                  className="py-2.5 px-4 rounded-lg bg-[#d9142b] hover:bg-[#b80f23] text-white font-semibold text-sm transition-colors disabled:opacity-40 cursor-pointer"
                >
                  Buy Now
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-slate-400" />
                  1–3 Days Islandwide Delivery
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                  PayPlus &amp; COD Eligible
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
