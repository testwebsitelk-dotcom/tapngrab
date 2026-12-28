import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { Category, HeroBanner, Product, ProductSection } from '../../types';
import { formatLkr } from '../../utils/format';

interface CatalogTabProps {
  products: Product[];
  categories: Category[];
  heroBanners: HeroBanner[];
  onSaveProduct: (product: Partial<Product>, existingId?: string) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onCreateCategory: (name: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onSaveHeroBanners: (banners: HeroBanner[]) => Promise<void>;
}

const SECTION_LABELS: Record<ProductSection, string> = {
  trending: 'Trending',
  deals999: '999 Deals',
  bml: 'BML Solar & Tech',
  just_for_you: 'Just For You',
};

const GRAPHIC_KEYS = [
  'spray-kit',
  'air-fryer',
  'solar-light-400',
  'solar-light-800',
  'thermal-printer',
  'mini-chainsaw',
  'sports-watch',
  'black-watch',
  'leather-wallet',
  'hair-curler',
  'air-sofa',
  'generic-box',
];

export const CatalogTab: React.FC<CatalogTabProps> = ({
  products,
  categories,
  heroBanners,
  onSaveProduct,
  onDeleteProduct,
  onCreateCategory,
  onDeleteCategory,
  onSaveHeroBanners,
}) => {
  const [subTab, setSubTab] = useState<'products' | 'categories' | 'banners'>('products');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [bannersDraft, setBannersDraft] = useState<HeroBanner[]>(heroBanners);
  const [saving, setSaving] = useState(false);

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  const openNewProduct = () => {
    setEditingId(undefined);
    setEditing({
      title: '',
      sku: `TNG-${Date.now().toString().slice(-4)}`,
      categoryId: categories[0]?.id || '',
      price: 1990,
      originalPrice: 2990,
      stock: 25,
      section: 'just_for_you',
      graphicKey: 'generic-box',
      imageUrl: '',
      description: '',
      variants: [],
    });
  };

  const openEditProduct = (prod: Product) => {
    setEditingId(prod.id);
    setEditing({ ...prod });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await onSaveProduct(editing, editingId);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('products')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'products' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'categories' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setBannersDraft(heroBanners);
              setSubTab('banners');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'banners' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Hero Banners
          </button>
        </div>

        {subTab === 'products' && (
          <button
            type="button"
            onClick={openNewProduct}
            className="px-4 py-2 rounded-lg bg-[#d9142b] hover:bg-[#b80f23] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {subTab === 'products' && (
        <>
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products by title, SKU, or category..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-slate-900"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Product</th>
                    <th className="py-3 px-4 font-semibold">Category &amp; Section</th>
                    <th className="py-3 px-4 font-semibold text-right">Price</th>
                    <th className="py-3 px-4 font-semibold text-right">Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{p.title}</p>
                        <p className="font-mono text-[11px] text-slate-400">{p.sku}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        <span className="block font-medium text-slate-800">{p.categoryName}</span>
                        <span className="text-[11px] text-slate-500">{SECTION_LABELS[p.section]}</span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-slate-900">{formatLkr(p.price)}</span>
                        {p.originalPrice > p.price && (
                          <span className="block text-[11px] text-slate-400 line-through">
                            {formatLkr(p.originalPrice)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <span className={p.stock <= 5 ? 'text-rose-600 font-semibold' : 'text-slate-700'}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          aria-label={`Edit ${p.title}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          aria-label={`Delete ${p.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {subTab === 'categories' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newCategoryName.trim()) return;
              await onCreateCategory(newCategoryName.trim());
              setNewCategoryName('');
            }}
            className="flex gap-2 max-w-md"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{cat.name}</p>
                  <p className="text-[11px] font-mono text-slate-400">/{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'banners' && (
        <div className="space-y-4">
          {bannersDraft.map((banner, idx) => (
            <div key={banner.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <p className="text-xs font-mono font-semibold text-slate-500">
                Hero Slide #{idx + 1}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={banner.eyebrow}
                    onChange={(e) => {
                      const next = [...bannersDraft];
                      next[idx] = { ...banner, eyebrow: e.target.value };
                      setBannersDraft(next);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">CTA Text</label>
                  <input
                    type="text"
                    value={banner.ctaText}
                    onChange={(e) => {
                      const next = [...bannersDraft];
                      next[idx] = { ...banner, ctaText: e.target.value };
                      setBannersDraft(next);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Headline</label>
                  <input
                    type="text"
                    value={banner.title}
                    onChange={(e) => {
                      const next = [...bannersDraft];
                      next[idx] = { ...banner, title: e.target.value };
                      setBannersDraft(next);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={banner.subtitle}
                    onChange={(e) => {
                      const next = [...bannersDraft];
                      next[idx] = { ...banner, subtitle: e.target.value };
                      setBannersDraft(next);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onSaveHeroBanners(bannersDraft)}
            className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Save Hero Banners
          </button>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setEditing(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleProductSubmit}
            className="relative z-10 bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">SKU</label>
                <input
                  type="text"
                  value={editing.sku || ''}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={editing.categoryId || ''}
                  onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Selling Price (LKR) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.price ?? 0}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Original Price (LKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editing.originalPrice ?? 0}
                  onChange={(e) =>
                    setEditing({ ...editing, originalPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={editing.stock ?? 0}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Storefront Section
                </label>
                <select
                  value={editing.section || 'just_for_you'}
                  onChange={(e) =>
                    setEditing({ ...editing, section: e.target.value as ProductSection })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {Object.entries(SECTION_LABELS).map(([val, lbl]) => (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Built-in Studio Graphic
                </label>
                <select
                  value={editing.graphicKey || 'generic-box'}
                  onChange={(e) => setEditing({ ...editing, graphicKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {GRAPHIC_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Custom Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={editing.imageUrl || ''}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-[#d9142b] hover:bg-[#b80f23] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
