import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Images, Search, ShoppingCart } from 'lucide-react';
import {
  CATEGORIES,
  SpiritCategory,
  SpiritProduct,
  formatINR,
} from '../data/catalog';
import { CartItem, makeCartItem } from '../lib/cart';
import { BottleArtwork } from './BottleArtwork';

interface CollectionsViewProps {
  products: SpiritProduct[];
  initialCategory?: SpiritCategory;
  onSelectBottle: (product: SpiritProduct) => void;
  onAddToCart: (item: CartItem) => void;
  onBookNow: (item: CartItem) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function CollectionsView({
  products,
  initialCategory = 'ALL',
  onSelectBottle,
  onAddToCart,
  onBookNow,
}: CollectionsViewProps) {
  const [category, setCategory] = useState<SpiritCategory>(initialCategory);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('featured');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk = category === 'ALL' || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.origin.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, query, sort]);

  const handleQuickAdd = (product: SpiritProduct) => {
    if (product.inStock === false) return;
    onAddToCart(makeCartItem(product));
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#130D09] pb-24 pt-32 text-[#F5EFE6]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C9A25B]">
            The Private Cellar
          </p>
          <h1 className="slr-gold-text mt-3 font-display text-4xl font-semibold uppercase tracking-[0.05em] sm:text-6xl">
            Spirits &amp; Wine Collection
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C9B9A3]">
            Select multiple bottles to add to your bag, or tap Book Now on any bottle for an instant WhatsApp order.
          </p>
        </div>

        {/* Category Navigation Tabs with sliding gold underline */}
        <div className="mt-12 overflow-x-auto border-b border-[#C9A25B]/22">
          <div className="flex min-w-max items-center justify-start gap-7 md:justify-center">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`relative cursor-pointer pb-4 text-xs font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition-colors ${
                    active ? 'text-[#E3C180]' : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                  }`}
                >
                  {cat.label}
                  {active && (
                    <motion.span
                      layoutId="slr-cat-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A25B]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimalist Search & Sort Row */}
        <div className="mt-8 flex flex-col items-stretch justify-between gap-5 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              size={15}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[#C9A25B]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bottles, vintages, regions..."
              className="w-full border-b border-[#C9A25B]/30 bg-transparent py-2.5 pl-7 pr-3 text-sm text-[#F5EFE6] placeholder:text-[#8F7E6C] focus:border-[#E3C180] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-5 text-xs sm:justify-end">
            <span className="tabular-nums text-[#8F7E6C]">
              {filtered.length} {filtered.length === 1 ? 'label' : 'labels'}
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              aria-label="Sort products"
              className="cursor-pointer rounded-full border border-[#C9A25B]/30 bg-[#1A120C] px-4 py-2 text-xs font-medium text-[#E3C180] focus:border-[#E3C180] focus:outline-none"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* 4-Column Dark Studio Bottle Grid */}
        {filtered.length === 0 ? (
          <div className="mt-20 rounded-3xl border border-[#C9A25B]/20 bg-[#1A120C] px-8 py-16 text-center">
            <p className="font-display text-2xl text-[#E3C180]">
              No matching bottles found
            </p>
            <p className="mt-2 text-sm text-[#B8A896]">
              Try adjusting your search or exploring all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setQuery('');
              }}
              className="slr-btn-gold mt-6 cursor-pointer px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product, index) => {
              const photo = product.imageUrl || product.primaryImage;
              const imgCount = product.imageCount || (photo ? 1 : 0);
              const outOfStock = product.inStock === false;
              const isAdded = recentlyAddedId === product.id;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(index * 0.04, 0.32),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A25B]/65 hover:shadow-[0_22px_48px_rgba(0,0,0,0.65)]"
                >
                  {/* Clickable bottle portrait opens details */}
                  <button
                    type="button"
                    onClick={() => onSelectBottle(product)}
                    className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#140E0A] text-left"
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={`${product.brand} ${product.name}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-6">
                        <BottleArtwork product={product} />
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C] via-transparent to-transparent opacity-50" />

                    {imgCount > 1 && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#130D09]/85 px-2.5 py-1 text-[10px] font-medium tabular-nums text-[#E3C180] backdrop-blur-xs">
                        <Images size={11} />
                        {imgCount}
                      </span>
                    )}
                  </button>

                  {/* Metadata + Glossy Add to Cart & Book Now pills */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <button
                      type="button"
                      onClick={() => onSelectBottle(product)}
                      className="cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                        <span className="truncate text-[#C9A25B]">{product.brand}</span>
                        {outOfStock ? (
                          <span className="shrink-0 text-[#E57384]">Out of Stock</span>
                        ) : product.limited ? (
                          <span className="shrink-0 text-[#E3C180]">Rare</span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-display text-[17px] font-medium leading-snug text-[#F5EFE6] transition-colors group-hover:text-[#E3C180]">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-[11px] text-[#9E8E7B]">
                        {product.origin}
                        {product.age ? ` · ${product.age}` : ''}
                      </p>
                    </button>

                    <div className="mt-4">
                      <div className="flex items-center justify-between border-t border-[#C9A25B]/16 pt-3 text-xs tabular-nums">
                        <span className="text-[#B8A896]">{product.volume}</span>
                        <span className="text-sm font-semibold text-[#E3C180]">
                          {formatINR(product.price)}
                        </span>
                      </div>

                      {/* Dual Glossy Actions */}
                      <div className="mt-3.5 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleQuickAdd(product)}
                          className="slr-btn-ruby inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {isAdded ? (
                            <>
                              <Check size={13} />
                              Added
                            </>
                          ) : (
                            <>
                              <ShoppingCart size={12} />
                              Add
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => onBookNow(makeCartItem(product))}
                          className="slr-btn-gold inline-flex min-h-[38px] cursor-pointer items-center justify-center px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
