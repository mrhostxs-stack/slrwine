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
import { GoldEffervescence } from './CellarAtmosphere';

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

const CATEGORY_GALLERY: {
  id: SpiritCategory;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}[] = [
  {
    id: 'WHISKEY',
    title: 'Single Malts',
    subtitle: 'Highland & Rare Casks',
    image: ASSETS.bottleSingleMaltAmber,
    alt: 'Amber aged Highland single malt Scotch whisky bottle',
  },
  {
    id: 'WINE',
    title: 'Grand Cru Wine',
    subtitle: 'Bordeaux & Burgundy',
    image: ASSETS.bottleBordeauxRuby,
    alt: 'Ruby Bordeaux grand cru wine bottle in dark studio light',
  },
  {
    id: 'CHAMPAGNE',
    title: 'Champagne',
    subtitle: 'Vintage Prestige Cuvées',
    image: ASSETS.bottleChampagneGold,
    alt: 'Gold foil vintage Champagne prestige cuvée bottle',
  },
  {
    id: 'GIN',
    title: 'Craft Gin',
    subtitle: 'Small-Batch Botanicals',
    image: ASSETS.bottleCraftGinNoir,
    alt: 'Obsidian glass artisanal craft gin bottle',
  },
  {
    id: 'TEQUILA',
    title: 'Agave',
    subtitle: 'Añejo & Crystal Reserves',
    image: ASSETS.bottleTequilaCrystal,
    alt: 'Sculpted crystal añejo tequila decanter',
  },
  {
    id: 'BRANDY',
    title: 'XO Cognac',
    subtitle: 'Decade-Aged Eaux-de-Vie',
    image: ASSETS.bottleCognacXo,
    alt: 'Teardrop XO cognac decanter in warm amber glow',
  },
];

const PROVENANCE_PILLARS = [
  { label: 'Authenticated Provenance', detail: 'Direct estate sourcing' },
  { label: 'Rare Allocations', detail: 'Single malts & Grand Cru' },
  { label: 'Flagship Cellars', detail: 'Curated across India' },
  { label: 'Personal Concierge', detail: 'WhatsApp & cellar holds' },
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
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.07]);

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
        className="relative flex flex-col justify-between overflow-hidden bg-[#130D09] pt-24 sm:min-h-[96svh] sm:pt-[clamp(5.25rem,6.5vw,6.75rem)]"
      >
        {/* Layered warm amber-gold & ruby atmospheric glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-6 h-[280px] opacity-75 blur-3xl sm:h-[clamp(320px,42vw,580px)]"
          style={{
            background:
              'radial-gradient(ellipse 56% 50% at 50% 42%, rgba(227,193,128,0.22) 0%, rgba(158,36,56,0.20) 45%, transparent 78%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 80%, rgba(201,162,91,0.16) 0%, rgba(110,20,35,0.18) 52%, transparent 80%)',
          }}
        />
        <GoldEffervescence count={8} />

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8 xl:max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex max-w-full items-center gap-2.5 sm:gap-4"
          >
            <span className="h-px w-6 shrink-0 bg-gradient-to-r from-transparent to-[#C9A25B]/75 sm:w-14" />
            <span className="h-1 w-1 shrink-0 rotate-45 bg-[#E3C180]/80" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D8B46E] sm:text-[clamp(0.625rem,0.82vw,0.75rem)] sm:tracking-[0.34em]">
              {hero.eyebrow}
            </p>
            <span className="h-1 w-1 shrink-0 rotate-45 bg-[#E3C180]/80" />
            <span className="h-px w-6 shrink-0 bg-gradient-to-l from-transparent to-[#C9A25B]/75 sm:w-14" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="slr-gold-text mx-auto mt-3 font-display text-[clamp(2rem,9.2vw,2.75rem)] font-semibold uppercase leading-[1.06] tracking-[0.04em] [text-wrap:balance] drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)] sm:mt-3.5 sm:text-[clamp(2.8rem,5.4vw,5.75rem)] sm:leading-[1.04] sm:tracking-[0.05em]"
          >
            {hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-[#E5D8C5]/90 sm:mt-4 sm:max-w-2xl sm:text-[clamp(0.875rem,1.02vw,1.02rem)]"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 flex max-w-sm flex-col items-stretch justify-center gap-3 sm:mt-7 sm:max-w-none sm:flex-row sm:items-center sm:gap-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-gold min-h-[48px] w-full cursor-pointer px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] sm:w-auto sm:px-10 sm:text-xs sm:tracking-[0.2em]"
            >
              {hero.primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('locations')}
              className="slr-btn-glass min-h-[48px] w-full cursor-pointer px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] sm:w-auto sm:px-10 sm:text-xs sm:tracking-[0.2em]"
            >
              {hero.secondaryCtaLabel}
            </button>
          </motion.div>
        </div>

        <motion.div
          style={{ y: heroImageY, scale: heroImageScale }}
          className="relative mt-5 w-full flex-1 overflow-hidden sm:-mt-10"
        >
          <div className="relative mx-auto w-full max-w-[2000px]">
            <img
              src={hero.heroImageUrl || ASSETS.heroTableBottles}
              alt="SLR Spirits curated collection of fine wines and champagne arranged on a dark walnut pedestal table"
              referrerPolicy="no-referrer"
              className="mx-auto block h-[270px] w-full object-cover object-[center_26%] sm:h-[clamp(360px,42vw,740px)] sm:object-[center_28%]"
            />
            <div className="slr-photo-vignette pointer-events-none absolute inset-0" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #130D09 0%, transparent 9%, transparent 91%, #130D09 100%)',
              }}
            />
          </div>
        </motion.div>

        {/* Subtle vertical pulsing gold scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
        >
          <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#C9A25B]/80">
            Scroll
          </span>
          <motion.span
            animate={{ scaleY: [0.45, 1, 0.45], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="block h-8 w-px origin-top bg-gradient-to-b from-[#E3C180] to-transparent"
          />
        </motion.div>
      </section>

      {/* === PROVENANCE RIBBON === */}
      <section className="relative z-10 border-y border-[#C9A25B]/18 bg-[#0F0A07]">
        <div className="mx-auto max-w-[1440px] sm:px-6 sm:py-7 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <div className="grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-[#C9A25B]/18">
            {PROVENANCE_PILLARS.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.52, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`px-4 py-5 text-center md:px-6 md:py-0 ${
                  idx % 2 === 0 ? 'border-r border-[#C9A25B]/14 md:border-r-0' : ''
                } ${
                  idx < 2 ? 'border-b border-[#C9A25B]/14 md:border-b-0' : ''
                }`}
              >
                <p className="font-display text-[11px] font-semibold uppercase leading-snug tracking-[0.12em] text-[#E3C180] sm:text-[13px] sm:tracking-[0.16em]">
                  {item.label}
                </p>
                <p className="mt-1 text-[10.5px] tracking-wide text-[#9E8E7B] sm:text-xs">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* === SIGNATURE CATEGORY GALLERY (6 Dark-Studio Bottle Portraits) === */}
      <section className="relative overflow-hidden bg-[#130D09] py-12 sm:py-24">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-80 w-[70%] -translate-x-1/2 opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(201,162,91,0.22) 0%, transparent 72%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="mb-7 flex flex-col items-start justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B] sm:text-[11px] sm:tracking-[0.28em]">
                Explore by Spirit
              </p>
              <h2 className="mt-1.5 font-display text-[clamp(1.5rem,3.1vw,2.85rem)] font-semibold uppercase tracking-[0.05em] text-[#F5EFE6] sm:mt-2">
                The House Cellar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-glass inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] sm:px-6 sm:py-2.5 sm:text-xs sm:tracking-[0.16em]"
            >
              Browse Full Catalog
              <ArrowRight size={14} />
            </button>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
            {CATEGORY_GALLERY.map((cat, idx) => (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onBrowseCategory(cat.id)}
                className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] text-left transition-all duration-300 active:scale-[0.98] hover:-translate-y-1.5 hover:border-[#E3C180]/65 hover:shadow-[0_22px_46px_rgba(0,0,0,0.68),0_0_24px_rgba(201,162,91,0.12)]"
              >
                <span className="pointer-events-none absolute inset-x-4 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E3C180]/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#140E0A]">
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C] via-[#1A120C]/20 to-transparent" />
                </div>
                <div className="relative -mt-6 px-3 pb-3.5 pt-2 sm:-mt-8 sm:px-4 sm:pb-4">
                  <p className="font-display text-[13px] font-semibold uppercase tracking-[0.05em] text-[#F5EFE6] transition-colors group-hover:text-[#E3C180] sm:text-[15px] sm:tracking-[0.06em]">
                    {cat.title}
                  </p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#9E8E7B] sm:mt-1 sm:text-[11px]">
                    {cat.subtitle}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* === CHAPTER 1: Fluted Walnut Column Vintage Story === */}
      <section
        ref={columnRef}
        className="relative overflow-hidden border-t border-[#C9A25B]/15 bg-[#18110C] py-16 sm:py-28"
      >
        <div
          className="pointer-events-none absolute -right-32 top-24 h-96 w-96 rounded-full opacity-35 blur-3xl"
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
        className="relative overflow-hidden border-t border-[#C9A25B]/15 bg-[#0F0A07] pt-16 sm:pt-28"
      >
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[520px] opacity-70 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 52% 56% at 50% 65%, rgba(201,162,91,0.18) 0%, rgba(110,20,35,0.22) 48%, transparent 78%)',
          }}
        />
        <GoldEffervescence count={7} />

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
          {/* Unboxed museum-plaque allocation specs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 border-y border-[#C9A25B]/20 py-3 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#E3C180] sm:gap-x-3 sm:text-[11px] sm:tracking-[0.2em]">
            <span>65 Years Aged</span>
            <span className="h-1 w-1 rotate-45 bg-[#C9A25B]/65" aria-hidden="true" />
            <span>Crystal Decanter</span>
            <span className="h-1 w-1 rotate-45 bg-[#C9A25B]/65" aria-hidden="true" />
            <span>Numbered Allocation</span>
          </div>
          <button
            type="button"
            onClick={() =>
              vaultBottle ? onSelectBottle(vaultBottle) : onNavigate('collections')
            }
            className="slr-btn-gold mt-7 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] sm:mt-8 sm:min-h-[50px] sm:w-auto sm:px-10 sm:py-3.5 sm:tracking-[0.2em]"
          >
            Inspect Rare Release
            <ArrowRight size={15} />
          </button>
        </motion.div>

        <div className="relative mt-8 w-full overflow-hidden sm:mt-10">
          <div className="relative mx-auto w-full max-w-[2000px]">
            <motion.img
              style={{ scale: vaultScale }}
              src={ASSETS.rareDecanterSpotlight}
              alt="Sculpted walnut cradle housing a rare teardrop crystal aged whisky decanter"
              referrerPolicy="no-referrer"
              className="mx-auto block h-[240px] w-full object-cover object-center sm:h-[clamp(320px,38vw,720px)]"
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
      <section className="overflow-hidden border-t border-[#C9A25B]/15 bg-[#130D09] py-14 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-8 flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 sm:mb-14 sm:flex-row sm:items-end sm:gap-5 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B] sm:text-[11px] sm:tracking-[0.28em]">
              Signature Cellar Bottles
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(1.5rem,3.3vw,3.1rem)] font-semibold uppercase tracking-[0.04em] text-[#F5EFE6] sm:mt-3 sm:tracking-[0.05em]">
              The Most Prestigious Labels
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="slr-btn-glass inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] sm:px-6 sm:py-2.5 sm:text-xs sm:tracking-[0.16em]"
          >
            View All Bottles
            <ArrowRight size={14} />
          </button>
        </motion.div>

        <div className="slr-marquee-wrapper relative w-full overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-[#130D09] to-transparent sm:w-28" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-[#130D09] to-transparent sm:w-28" />

          <div className="slr-marquee-track gap-3.5 px-3 sm:gap-6">
            {marqueeItems.map((product, idx) => {
              const photo = product.imageUrl || product.primaryImage;
              const isAdded = recentlyAddedId === product.id;
              return (
                <div
                  key={`${product.id}-${idx}`}
                  className="group relative flex w-[212px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C9A25B]/70 hover:shadow-[0_24px_48px_rgba(0,0,0,0.65)] sm:w-[305px]"
                >
                  <span className="pointer-events-none absolute inset-x-5 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E3C180]/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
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
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                          {product.brand}
                        </p>
                        {product.limited && (
                          <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#E57384]">
                            Rare
                          </span>
                        )}
                      </div>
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
      <section className="border-t border-[#C9A25B]/15 bg-[#18110C] py-14 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-6"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#B83B4E] sm:text-[11px] sm:tracking-[0.28em]">
                Flagship Cellars
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.55rem,3.3vw,3.1rem)] font-semibold uppercase tracking-[0.05em] text-[#F5EFE6] sm:mt-3">
                Available Across India
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('locations')}
              className="slr-btn-gold min-h-[44px] cursor-pointer whitespace-nowrap px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] sm:min-h-[48px] sm:px-8 sm:py-3 sm:text-xs sm:tracking-[0.18em]"
            >
              View All Locations
            </button>
          </motion.div>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-7 sm:mt-12 sm:gap-10 lg:grid-cols-12">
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
                className="h-full min-h-[240px] w-full object-cover object-center sm:min-h-[340px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0A07]/92 via-[#0F0A07]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E3C180] sm:tracking-[0.26em]">
                  Architectural Hospitality
                </p>
                <p className="mt-1 font-display text-lg font-medium text-[#F5EFE6] sm:mt-1.5 sm:text-2xl">
                  Private Tasting Vaults &amp; Sommelier Desks
                </p>
              </div>
            </motion.div>

            <div className="flex flex-col justify-between divide-y divide-[#C9A25B]/18 border-y border-[#C9A25B]/22 lg:col-span-6">
              {visibleStores.map((store, idx) => (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col justify-between gap-3.5 py-5 sm:flex-row sm:items-center sm:gap-4 sm:py-6"
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                      {store.city}, {store.state}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#F5EFE6] transition-colors group-hover:text-[#E3C180] sm:text-xl">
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
                    className="slr-btn-glass inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] sm:min-h-0 sm:py-2.5"
                  >
                    <MapPin size={13} />
                    Directions
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* === CHAPTER 5: Private Concierge & Event Gifting Banner === */}
      <section className="relative overflow-hidden border-t border-[#C9A25B]/18 bg-[#0F0A07] py-14 sm:py-28">
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full opacity-35 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(201,162,91,0.3) 0%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="group relative overflow-hidden rounded-3xl border border-[#C9A25B]/28 bg-[#160F0A]"
          >
            <img
              src={ASSETS.premiumWhiskyCollection}
              alt="Curated obsidian whisky bottles and crystal glasses arranged for private events"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50 transition-transform duration-1000 ease-out group-hover:scale-105 sm:opacity-55"
            />
            {/* Stronger vertical contrast scrim on mobile; editorial horizontal scrim on desktop */}
            <div
              className="pointer-events-none absolute inset-0 sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(15,10,7,0.88) 0%, rgba(15,10,7,0.78) 55%, rgba(15,10,7,0.94) 100%)',
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 hidden sm:block"
              style={{
                background:
                  'linear-gradient(95deg, #0F0A07 0%, rgba(15,10,7,0.92) 44%, rgba(15,10,7,0.45) 100%)',
              }}
            />
            <GoldEffervescence count={5} />
            <div className="relative z-10 max-w-2xl px-6 py-11 sm:px-12 sm:py-20">
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A25B]/75" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D8B46E] sm:text-[11px] sm:tracking-[0.3em]">
                  Private Concierge
                </p>
              </div>
              <h2 className="slr-gold-text mt-3.5 font-display text-[clamp(1.6rem,3.3vw,3rem)] font-semibold uppercase leading-[1.14] tracking-[0.04em] [text-wrap:balance] sm:mt-4 sm:leading-[1.12]">
                Bespoke Gifting &amp; Private Cellar Events
              </h2>
              <p className="mt-3.5 max-w-lg text-[13.5px] leading-relaxed text-[#E5D8C5]/88 sm:mt-4 sm:text-base">
                From milestone wedding allocations and executive gift hampers to hosted single-malt tastings, our sommeliers curate every bottle with white-glove precision.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="slr-btn-gold inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] sm:w-auto sm:px-9 sm:tracking-[0.2em]"
                >
                  Contact Concierge
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('collections')}
                  className="slr-btn-glass inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] sm:w-auto sm:px-9 sm:tracking-[0.2em]"
                >
                  Explore Collection
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
