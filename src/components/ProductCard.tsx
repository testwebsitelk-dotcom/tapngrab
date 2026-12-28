import React from 'react';
import { ShoppingCart } from 'lucide-react';
import type { Product } from '../types';
import { formatLkr } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenProduct,
  onAddToCart,
}) => {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpenProduct(product)}
        className="text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9142b]"
      >
        <ProductVisual
          graphicKey={product.graphicKey}
          imageUrl={product.imageUrl}
          title={product.title}
          className="w-full aspect-[4/3]"
        />
      </button>

      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-500 truncate">
            {product.categoryName}
          </p>
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            className="mt-1 text-left w-full cursor-pointer"
          >
            <h3 className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-[#d9142b] transition-colors">
              {product.title}
            </h3>
          </button>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-bold text-[#d9142b] tabular-nums">
              {formatLkr(product.price)}
            </span>
          </div>
          {product.originalPrice > product.price && (
            <div className="mt-0.5 flex items-center gap-2 text-xs tabular-nums">
              <span className="text-slate-400 line-through">
                {formatLkr(product.originalPrice)}
              </span>
              <span className="font-semibold text-slate-700">
                -{product.discountPercent}%
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            className={`mt-3 w-full py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              outOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-slate-900 hover:bg-[#d9142b] text-white'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
