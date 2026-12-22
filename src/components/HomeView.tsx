import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check, MapPin, ShoppingCart } from 'lucide-react';
import {
  ASSETS,
  HeroSettings,
  PageRoute,
  SpiritCategory,
  SpiritProduct,
  StoreLocation,
  formatINR,
} from '../data/catalog';
import { CartItem, makeCartItem } from '../lib/cart';
import { BottleArtwork } from './BottleArtwork';

interface HomeViewProps {
  hero: HeroSettings;
  products: SpiritProduct[];
  stores: StoreLocation[];
  onNavigate: (page: PageRoute) => void;
  onBrowseCategory: (category: SpiritCategory) => void;
  onSelectBottle: (product: SpiritProduct) => void;
  onLocateStore: (storeId: string) => void;
  onAddToCart: (item: CartItem) => void;
  onBookNow: (item: CartItem) => void;
}

const FEATURED_CATEGORIES: { id: SpiritCategory; label: string }[] = [
  { id: 'WHISKEY', label: 'Single Malts' },
  { id: 'WINE', label: 'Grand Cru Wine' },
  { id: 'CHAMPAGNE', label: 'Champagne' },
  { id: 'GIN', label: 'Craft Gin' },
  { id: 'TEQUILA', label: 'Agave' },
  { id: 'BRANDY', label: 'XO Cognac' },
];

export function HomeView({
  hero,
  products,
  stores,
  onNavigate,
  onBrowseCategory,
  onSelectBottle,
  onLocateStore,
  onAddToCart,
  onBookNow,
}: HomeViewProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '14%']);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.08]);

  const columnRef = useRef<HTMLElement>(null);
  const { scrollYProgress: colScroll } = useScroll({
    target: columnRef,
    offset: ['start end', 'end start'],
  });
  const columnY = useTransform(colScroll, [0, 1], ['5%', '-5%']);

  const vaultRef = useRef<HTMLElement>(null);
  const { scrollYProgress: vaultScroll } = useScroll({
    target: vaultRef,
    offset: ['start end', 'end start'],
  });
  const vaultScale = useTransform(vaultScroll, [0, 0.6, 1], [1.06, 1.0, 1.03]);

  const vaultBottle =
    products.find((p) => p.id === 'slr-aurelia-65') ||
    products.find((p) => p.limited && p.price >= 100000) ||
    products.find((p) => p.limited) ||
    products[0];

  const photographed = products.filter((p) => Boolean(p.imageUrl || p.primaryImage));
  const marqueeSource = photographed.length >= 4 ? photographed : products.slice(0, 8);
  const marqueeItems = [...marqueeSource, ...marqueeSource];

  const featuredStores = stores.filter((s) => s.flagship).slice(0, 4);
  const visibleStores = featuredStores.length > 0 ? featuredStores : stores.slice(0, 4);

  const handleQuickAdd = (product: SpiritProduct) => {
    if (product.inStock === false) return;
    onAddToCart(makeCartItem(product));
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  return (
    <div className="bg-[#130D09] text-[#F5EFE6]">
      {/* === HERO: Full-Bleed Dark Bottle Table === */}
      <section
        ref={heroRef}
        className="relative flex min-h-[88svh] flex-col justify-between overflow-hidden bg-[#130D09] pt-[clamp(5.25rem,7.5vw,8rem)] sm:min-h-[96svh]"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-12 h-[clamp(300px,38vw,520px)] opacity-60 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 52% 48% at 50% 42%, rgba(201,162,91,0.18) 0%, rgba(110,20,35,0.22) 48%, transparent 78%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8 xl:max-w-5xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(0.625rem,0.85vw,0.75rem)] font-semibold uppercase tracking-[0.34em] text-[#C9A25B]"
          >
            {hero.eyebrow}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="slr-gold-text mt-3 font-display text-[clamp(2.15rem,5.2vw,5.75rem)] font-semibold uppercase leading-[1.06] tracking-[0.05em] sm:mt-4"
          >
            {hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-4 max-w-2xl text-[clamp(0.875rem,1.05vw,1.05rem)] leading-relaxed text-[#E5D8C5]/90 sm:mt-5"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:mt-8 sm:flex-row sm:gap-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-gold min-h-[50px] w-full cursor-pointer px-10 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] sm:w-auto"
            >
              {hero.primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('locations')}
              className="slr-btn-glass min-h-[50px] w-full cursor-pointer px-10 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] sm:w-auto"
            >
              {hero.secondaryCtaLabel}
            </button>
          </motion.div>
        </div>

        <motion.div
          style={{ y: heroImageY, scale: heroImageScale }}
          className="relative -mt-3 w-full flex-1 overflow-hidden sm:-mt-6"
        >
          <div className="relative mx-auto w-full max-w-[2000px]">
            <img
              src={hero.heroImageUrl || ASSETS.heroTableBottles}
              alt="SLR Spirits curated collection of fine wines and champagne arranged on a dark walnut pedestal table"
              referrerPolicy="no-referrer"
              className="mx-auto block h-[clamp(260px,40vw,740px)] w-full object-cover object-center"
            />
            <div className="slr-photo-vignette pointer-events-none absolute inset-0" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #130D09 0%, transparent 10%, transparent 90%, #130D09 100%)',
              }}
            />
          </div>
        </motion.div>
      </section>

      {/* === CHAPTER 1: Fluted Walnut Column Vintage Story === */}
      <section
        ref={columnRef}
        className="relative overflow-hidden border-t border-[#C9A25B]/15 bg-[#18110C] py-16 sm:py-32"
      >
        <div
          className="pointer-events-none absolute -right-32 top-24 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6E1423 0%, transparent 70%)' }}
        />

        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B83B4E]">
                Curated Cellar Reserve
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.75rem,3.4vw,3.15rem)] font-semibold uppercase leading-[1.16] tracking-[0.04em] text-[#F5EFE6]">
                Crafted for Those Who Appreciate the Extraordinary.
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-[#C9B9A3] sm:text-base">
                More than a destination for distinguished labels, SLR Spirits is a house of discovery, provenance, and unhurried ritual. Every vintage wine, Highland malt, and crystal decanter is cellared under optimal conditions and selected directly from storied estates.
              </p>

              <div className="mt-9 border-t border-[#C9A25B]/25 pt-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F7E6C]">
                  Browse by House Category
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {FEATURED_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onBrowseCategory(cat.id)}
                      className="slr-btn-glass cursor-pointer px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em]"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div style={{ y: columnY }} className="relative lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl">
                <img
                  src={ASSETS.curatedColumnBottles}
                  alt="Vintage Bordeaux and Burgundy wine bottles flanking a carved fluted walnut column"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, #18110C 0%, transparent 18%, transparent 82%, #18110C 100%), linear-gradient(90deg, #18110C 0%, transparent 14%, transparent 86%, #18110C 100%)',
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* === CHAPTER 2: Rare Decanter Vault Spotlight === */}
      <section
        ref={vaultRef}
        className="relative overflow-hidden border-t border-[#C9A25B]/15 bg-[#0F0A07] pt-16 sm:pt-32"
      >
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[520px] opacity-65 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 50% 55% at 50% 65%, rgba(201,162,91,0.16) 0%, rgba(110,20,35,0.22) 48%, transparent 78%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto max-w-3xl px-6 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C9A25B]">
            Private Allocation Vault
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold uppercase leading-[1.15] tracking-[0.06em] text-[#F5EFE6] sm:text-5xl">
            A Collection Curated to Indulge
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C9B9A3] sm:text-base">
            Discover sculpted crystal decanters, six-decade single malts, and rare numbered vintages held exclusively inside our flagship tasting vaults.
          </p>
          <button
            type="button"
            onClick={() =>
              vaultBottle ? onSelectBottle(vaultBottle) : onNavigate('collections')
            }
            className="slr-btn-gold mt-8 inline-flex min-h-[50px] cursor-pointer items-center gap-2 px-10 py-3.5 text-xs font-semibold uppercase tracking-[0.2em]"
          >
            Inspect Rare Release
            <ArrowRight size={15} />
          </button>
        </motion.div>

        <div className="relative mt-10 w-full overflow-hidden">
          <div className="relative mx-auto w-full max-w-[2000px]">
            <motion.img
              style={{ scale: vaultScale }}
              src={ASSETS.rareDecanterSpotlight}
              alt="Sculpted walnut cradle housing a rare teardrop crystal aged whisky decanter"
              referrerPolicy="no-referrer"
              className="mx-auto block h-[clamp(280px,38vw,720px)] w-full object-cover object-center"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #0F0A07 0%, transparent 20%, transparent 80%, #130D09 100%), linear-gradient(90deg, #0F0A07 0%, transparent 10%, transparent 90%, #0F0A07 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* === CHAPTER 3: Dark-Studio Bottle Showcase Marquee with Add & Book Now === */}
      <section className="overflow-hidden border-t border-[#C9A25B]/15 bg-[#130D09] py-16 sm:py-28">
        <div className="mx-auto mb-10 flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 sm:mb-14 sm:flex-row sm:items-end sm:gap-5 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
              Signature Cellar Bottles
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.6rem,3.3vw,3.1rem)] font-semibold uppercase tracking-[0.04em] text-[#F5EFE6] sm:mt-3 sm:tracking-[0.05em]">
              The Most Prestigious Labels
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="slr-btn-glass inline-flex cursor-pointer items-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] whitespace-nowrap"
          >
            View All Bottles
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="slr-marquee-wrapper relative w-full overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#130D09] to-transparent sm:w-28" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#130D09] to-transparent sm:w-28" />

          <div className="slr-marquee-track gap-4 px-3 sm:gap-6">
            {marqueeItems.map((product, idx) => {
              const photo = product.imageUrl || product.primaryImage;
              const isAdded = recentlyAddedId === product.id;
              return (
                <div
                  key={`${product.id}-${idx}`}
                  className="group flex w-[225px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A25B]/70 hover:shadow-[0_24px_48px_rgba(0,0,0,0.65)] sm:w-[305px]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBottle(product)}
                    className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#140E0A]"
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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C] via-transparent to-transparent opacity-55" />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <button
                      type="button"
                      onClick={() => onSelectBottle(product)}
                      className="cursor-pointer text-left"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                        {product.brand}
                      </p>
                      <h3 className="mt-1.5 line-clamp-2 font-display text-base font-medium leading-snug text-[#F5EFE6] group-hover:text-[#E3C180]">
                        {product.name}
                      </h3>
                    </button>

                    <div className="mt-4">
                      <div className="flex items-center justify-between border-t border-[#C9A25B]/15 pt-3 text-xs tabular-nums">
                        <span className="text-[#B8A896]">{product.volume}</span>
                        <span className="font-semibold text-[#E3C180]">
                          {formatINR(product.price)}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className="slr-btn-ruby inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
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
                          onClick={() => onBookNow(makeCartItem(product))}
                          className="slr-btn-gold inline-flex min-h-[36px] cursor-pointer items-center justify-center px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* === CHAPTER 4: Illuminated Flagship Galleries === */}
      <section className="border-t border-[#C9A25B]/15 bg-[#18110C] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B83B4E]">
                Flagship Cellars
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.75rem,3.3vw,3.1rem)] font-semibold uppercase tracking-[0.05em] text-[#F5EFE6]">
                Available Across India
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('locations')}
              className="slr-btn-gold min-h-[48px] cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] whitespace-nowrap"
            >
              View All Locations
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7 }}
              className="relative overflow-hidden rounded-3xl border border-[#C9A25B]/25 bg-[#0F0A07] lg:col-span-6"
            >
              <img
                src={ASSETS.flagshipStorefront}
                alt="Illuminated SLR Spirits luxury boutique facade at night"
                referrerPolicy="no-referrer"
                className="h-full min-h-[340px] w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0A07]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E3C180]">
                  Architectural Hospitality
                </p>
                <p className="mt-1.5 font-display text-2xl font-medium text-[#F5EFE6]">
                  Private Tasting Vaults &amp; Sommelier Desks
                </p>
              </div>
            </motion.div>

            <div className="flex flex-col justify-between divide-y divide-[#C9A25B]/18 border-y border-[#C9A25B]/22 lg:col-span-6">
              {visibleStores.map((store) => (
                <div
                  key={store.id}
                  className="group flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                      {store.city}, {store.state}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-medium text-[#F5EFE6] transition-colors group-hover:text-[#E3C180]">
                      {store.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#B8A896]">
                      {store.address}
                    </p>
                    <p className="mt-1.5 text-[11px] tabular-nums text-[#8F7E6C]">
                      {store.hours}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLocateStore(store.id)}
                    className="slr-btn-glass inline-flex cursor-pointer items-center justify-center gap-1.5 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
                  >
                    <MapPin size={13} />
                    Directions
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
