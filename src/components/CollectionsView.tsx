import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Heart, Images, Search, ShoppingCart } from 'lucide-react';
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
  wishlistIds?: Set<string>;
  onToggleWishlist?: (product: SpiritProduct) => void;
  onSelectBottle: (product: SpiritProduct) => void;
  onAddToCart: (item: CartItem) => void;
  onBookNow: (item: CartItem) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function CollectionsView({
  products,
  initialCategory = 'ALL',
  wishlistIds,
  onToggleWishlist,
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
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,8rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B] sm:text-[11px] sm:tracking-[0.32em]">
            The Private Cellar
          </p>
          <h1 className="slr-gold-text mt-2.5 font-display text-[clamp(1.85rem,4vw,3.85rem)] font-semibold uppercase tracking-[0.04em] sm:mt-3 sm:tracking-[0.05em]">
            Spirits &amp; Wine Collection
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#C9B9A3] sm:mt-4 sm:text-sm">
            Tap any bottle to open its full page, add multiple bottles to your bag, or tap Book Now for instant checkout.
          </p>
        </motion.div>

        {/* Category Navigation Tabs with sliding gold underline */}
        <div className="slr-no-scrollbar -mx-4 mt-7 overflow-x-auto border-b border-[#C9A25B]/22 px-4 sm:mx-0 sm:mt-12 sm:px-0">
          <div className="flex min-w-max items-center justify-start gap-5 px-1 sm:gap-7 md:justify-center">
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
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col items-stretch justify-between gap-5 sm:flex-row sm:items-center"
        >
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
              className="w-full border-b border-[#C9A25B]/30 bg-transparent py-2.5 pl-7 pr-3 text-base text-[#F5EFE6] placeholder:text-[#8F7E6C] focus:border-[#E3C180] focus:outline-none sm:text-sm"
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
              className="min-h-[40px] max-w-[65%] cursor-pointer rounded-full border border-[#C9A25B]/30 bg-[#1A120C] px-4 py-2 text-xs font-medium text-[#E3C180] focus:border-[#E3C180] focus:outline-none sm:max-w-none"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </motion.div>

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
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-6 lg:grid-cols-4 lg:gap-7">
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
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A25B]/65 hover:shadow-[0_22px_48px_rgba(0,0,0,0.65)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E3C180]/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  {/* Clickable bottle portrait opens full product page */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#140E0A]">
                    <button
                      type="button"
                      onClick={() => onSelectBottle(product)}
                      className="block h-full w-full cursor-pointer text-left"
                    >
                      {photo ? (
                        <img
                          src={photo}
                          alt={`${product.brand} ${product.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
                          <BottleArtwork product={product} />
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C] via-transparent to-transparent opacity-50" />
                    </button>

                    {imgCount > 1 && (
                      <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#130D09]/85 px-2 py-0.5 text-[9px] font-medium tabular-nums text-[#E3C180] backdrop-blur-xs sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
                        <Images size={10} />
                        {imgCount}
                      </span>
                    )}

                    {onToggleWishlist && (
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product)}
                        aria-label={
                          wishlistIds?.has(product.id)
                            ? `Remove ${product.name} from wishlist`
                            : `Save ${product.name} to wishlist`
                        }
                        className={`absolute right-2 top-2 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-95 sm:right-3 sm:top-3 ${
                          wishlistIds?.has(product.id)
                            ? 'border-[#F0A0B0]/75 bg-[#7F1426]/92 text-[#FFF3F6] shadow-[0_6px_18px_rgba(127,20,38,0.55)]'
                            : 'border-[#C9A25B]/35 bg-[#130D09]/78 text-[#E3C180] hover:border-[#E3C180] hover:bg-[#1E150F]'
                        }`}
                      >
                        <Heart
                          size={14}
                          fill={wishlistIds?.has(product.id) ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}
                  </div>

                  {/* Metadata + Glossy Add to Cart & Book Now pills */}
                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
                    <button
                      type="button"
                      onClick={() => onSelectBottle(product)}
                      className="cursor-pointer text-left"
                    >
                      <div className="flex items-center justify-between gap-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] sm:gap-2 sm:text-[10px] sm:tracking-[0.2em]">
                        <span className="truncate text-[#C9A25B]">{product.brand}</span>
                        {outOfStock ? (
                          <span className="hidden shrink-0 text-[#E57384] sm:inline">Out</span>
                        ) : product.limited ? (
                          <span className="shrink-0 text-[#E3C180]">Rare</span>
                        ) : null}
                      </div>

                      <h3 className="mt-1.5 line-clamp-2 font-display text-[13px] font-medium leading-snug text-[#F5EFE6] transition-colors group-hover:text-[#E3C180] sm:mt-2 sm:text-[17px]">
                        {product.name}
                      </h3>

                      <p className="mt-0.5 hidden text-[11px] text-[#9E8E7B] sm:mt-1 sm:block">
                        {product.origin}
                        {product.age ? ` · ${product.age}` : ''}
                      </p>
                    </button>

                    <div className="mt-3 sm:mt-4">
                      <div className="flex items-center justify-between border-t border-[#C9A25B]/16 pt-2.5 text-[11px] tabular-nums sm:pt-3 sm:text-xs">
                        <span className="text-[#B8A896]">{product.volume}</span>
                        <span className="text-xs font-semibold text-[#E3C180] sm:text-sm">
                          {formatINR(product.price)}
                        </span>
                      </div>

                      {/* Dual Glossy Actions */}
                      <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:mt-3.5 sm:grid-cols-2 sm:gap-2">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() => handleQuickAdd(product)}
                          className="slr-btn-ruby inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
                        >
                          {isAdded ? (
                            <>
                              <Check size={12} />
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
                          className="slr-btn-gold inline-flex min-h-[38px] cursor-pointer items-center justify-center px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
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
