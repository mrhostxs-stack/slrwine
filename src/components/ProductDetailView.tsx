import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Wine,
} from 'lucide-react';
import {
  ContactSettings,
  PageRoute,
  ProductImageItem,
  SpiritCategory,
  SpiritProduct,
  formatINR,
} from '../data/catalog';
import {
  CartItem,
  PACK_OPTIONS,
  PackOption,
  buildWhatsAppLink,
  getPackPrice,
  makeCartItem,
} from '../lib/cart';
import { fetchProductImages } from '../lib/dataService';
import { BottleArtwork } from './BottleArtwork';

interface ProductDetailViewProps {
  product: SpiritProduct | null;
  allProducts: SpiritProduct[];
  contact: ContactSettings;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: SpiritProduct) => void;
  onNavigate: (page: PageRoute) => void;
  onBrowseCategory: (category: SpiritCategory) => void;
  onSelectBottle: (product: SpiritProduct) => void;
  onAddToCart: (item: CartItem) => void;
  onBookNow: (item: CartItem) => void;
}

export function ProductDetailView({
  product,
  allProducts,
  contact,
  isWishlisted = false,
  onToggleWishlist,
  onNavigate,
  onBrowseCategory,
  onSelectBottle,
  onAddToCart,
  onBookNow,
}: ProductDetailViewProps) {
  const [gallery, setGallery] = useState<ProductImageItem[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedPack, setSelectedPack] = useState<PackOption>(PACK_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);
  const [eventDate, setEventDate] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImg(0);
    setSelectedPack(PACK_OPTIONS[0]);
    setQuantity(1);
    setEventDate('');
    setAddedFeedback(false);

    const fallbackUrl = product.imageUrl || product.primaryImage;
    setGallery(
      fallbackUrl
        ? [{ url: fallbackUrl, alt: product.name, position: 0, isPrimary: true }]
        : []
    );

    let cancelled = false;
    void fetchProductImages(product.id).then((items) => {
      if (!cancelled && items.length > 0) {
        setGallery(items);
        setActiveImg(0);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [product?.id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = allProducts.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = allProducts.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [allProducts, product]);

  if (!product) {
    return (
      <section className="mx-auto flex min-h-[68vh] max-w-4xl flex-col items-center justify-center px-6 py-24 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A25B]/35 bg-[#1A120C] text-[#E3C180]">
          <Wine size={26} />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
          Cellar Archive
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#F5EFE6] sm:text-4xl">
          Bottle Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B8A896]">
          This bottle may have been moved from our current allocation. Explore the full
          cellar collection to discover available vintages and rare single malts.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="slr-btn-gold inline-flex cursor-pointer items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            <ArrowLeft size={14} />
            Browse Collections
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="slr-btn-glass inline-flex cursor-pointer items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            Return Home
          </button>
        </div>
      </section>
    );
  }

  const packUnitPrice = getPackPrice(product.price, selectedPack);
  const singleGross = product.price * selectedPack.multiplier;
  const savingsAmount = Math.max(0, singleGross - packUnitPrice);
  const lineTotal = packUnitPrice * quantity;
  const outOfStock = product.inStock === false;

  const whatsappHref = buildWhatsAppLink(
    contact,
    `Hello SLR Spirits Concierge, I would like to enquire about:\n• ${product.name} (${product.brand})\n• Pack: ${
      selectedPack.id === 'single' ? `1 bottle (${product.volume})` : selectedPack.label
    } × ${quantity}\n• Indicative total: ${formatINR(lineTotal)}${
      eventDate ? `\n• Event date: ${eventDate}` : ''
    }\nPlease share availability & delivery details.`
  );

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(makeCartItem(product, selectedPack, quantity, eventDate || undefined));
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBook = () => {
    if (outOfStock) return;
    onBookNow(makeCartItem(product, selectedPack, quantity, eventDate || undefined));
  };

  return (
    <div className="min-h-dvh bg-[#130D09] pb-28 text-[#F5EFE6] lg:pb-0">
      {/* Top ambient ruby & antique-gold halo */}
      <div className="relative overflow-hidden border-b border-[#C9A25B]/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_at_20%_10%,rgba(110,20,35,0.28),transparent_58%),radial-gradient(ellipse_at_82%_0%,rgba(201,162,91,0.13),transparent_52%)]"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 pb-12 pt-[clamp(5.5rem,7.5vw,8rem)] sm:px-6 lg:px-10 lg:pb-24 xl:px-12 2xl:max-w-[1600px]">
          {/* Breadcrumb & Back Navigation */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8 sm:gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#9C8B79] sm:gap-2 sm:text-[11px] sm:tracking-[0.18em]"
            >
              <a
                href="/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('home');
                  }
                }}
                className="transition-colors hover:text-[#E3C180]"
              >
                Home
              </a>
              <span className="text-[#5C4C3D]">/</span>
              <a
                href="/collections"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('collections');
                  }
                }}
                className="transition-colors hover:text-[#E3C180]"
              >
                Collections
              </a>
              <span className="text-[#5C4C3D]">/</span>
              <button
                type="button"
                onClick={() => onBrowseCategory(product.category)}
                className="cursor-pointer uppercase transition-colors hover:text-[#E3C180]"
              >
                {product.category}
              </button>
              <span className="text-[#5C4C3D]">/</span>
              <span className="max-w-[165px] truncate text-[#E3C180] sm:max-w-none">{product.name}</span>
            </nav>

            <a
              href="/collections"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  onNavigate('collections');
                }
              }}
              className="slr-btn-glass inline-flex items-center gap-1.5 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] sm:gap-2 sm:px-4 sm:text-[11px] sm:tracking-[0.16em]"
            >
              <ArrowLeft size={13} />
              Back to Cellar
            </a>
          </div>

          {/* Primary 2-Column Editorial Product Showcase */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: Sticky Dark-Studio Bottle Gallery */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="lg:sticky lg:top-28">
                <div className="relative overflow-hidden rounded-3xl border border-[#C9A25B]/28 bg-gradient-to-b from-[#1D140E] via-[#130D09] to-[#0E0906] p-4 shadow-[0_30px_70px_rgba(0,0,0,0.68)] sm:p-5">
                  <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#C9A25B]/15 bg-[#120C08]">
                    {gallery.length > 0 ? (
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={gallery[activeImg]?.url || activeImg}
                          src={gallery[activeImg]?.url}
                          alt={gallery[activeImg]?.alt || `${product.name} — ${product.brand}`}
                          referrerPolicy="no-referrer"
                          initial={{ opacity: 0, scale: 1.03 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.99 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                        />
                      </AnimatePresence>
                    ) : (
                      <div className="w-full max-w-[260px] p-6">
                        <BottleArtwork product={product} />
                      </div>
                    )}

                    {/* Top vignette & subtle edition tag */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0805]/85 to-transparent" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {product.limited && (
                        <span className="rounded-full border border-[#D46277]/45 bg-[#6E1423]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FCE9EC] backdrop-blur-md">
                          Allocated Edition
                        </span>
                      )}
                      {outOfStock && (
                        <span className="rounded-full border border-[#C9A25B]/35 bg-[#1A120C]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9B9A3] backdrop-blur-md">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    {onToggleWishlist && (
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.name} from wishlist`
                            : `Save ${product.name} to wishlist`
                        }
                        className={`absolute right-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-all ${
                          isWishlisted
                            ? 'border-[#F0A0B0]/75 bg-[#7F1426]/92 text-[#FFF3F6] shadow-[0_6px_18px_rgba(127,20,38,0.55)]'
                            : 'border-[#C9A25B]/35 bg-[#130D09]/80 text-[#E3C180] hover:border-[#E3C180]'
                        }`}
                      >
                        <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                      </button>
                    )}

                    {gallery.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImg((i) => (i - 1 + gallery.length) % gallery.length)
                          }
                          aria-label="Previous bottle photo"
                          className="slr-btn-glass absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center"
                        >
                          <ChevronLeft size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveImg((i) => (i + 1) % gallery.length)}
                          aria-label="Next bottle photo"
                          className="slr-btn-glass absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </>
                    )}

                    <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em] text-[#D7C4A3]">
                      <span>{product.volume}</span>
                      <span>{product.abv} ABV</span>
                    </div>
                  </div>

                  {/* Thumbnail Strip */}
                  {gallery.length > 1 && (
                    <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                      {gallery.map((img, i) => (
                        <button
                          key={img.id || i}
                          type="button"
                          onClick={() => setActiveImg(i)}
                          aria-label={`View photo ${i + 1}`}
                          className={`h-20 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition-all ${
                            i === activeImg
                              ? 'border-[#E3C180] opacity-100 shadow-[0_0_16px_rgba(227,193,128,0.25)]'
                              : 'border-[#C9A25B]/20 opacity-55 hover:opacity-95'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick origin / vintage strip below image */}
                <div className="mt-4 grid grid-cols-3 divide-x divide-[#C9A25B]/15 rounded-2xl border border-[#C9A25B]/18 bg-[#18110C]/90 px-2 py-3.5 text-center">
                  <div className="px-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9C8B79]">
                      Origin
                    </p>
                    <p className="mt-1 truncate text-xs font-medium text-[#F5EFE6]">
                      {product.origin}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9C8B79]">
                      Maturation
                    </p>
                    <p className="mt-1 truncate text-xs font-medium text-[#F5EFE6]">
                      {product.age || 'Cellar Reserve'}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9C8B79]">
                      Status
                    </p>
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        outOfStock ? 'text-[#E57384]' : 'text-[#5EF097]'
                      }`}
                    >
                      {outOfStock ? 'Waitlist' : 'Available'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Full Product Details, Pack Selector, Cart & Booking */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em]">
                <span className="text-[#E3C180]">{product.brand}</span>
                <span className="text-[#6E5C49]">·</span>
                <span className="text-[#B8A896]">{product.category}</span>
                <span className="text-[#6E5C49]">·</span>
                <span className="text-[#B8A896]">{product.volume}</span>
              </div>

              <h1 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,3.35rem)] font-semibold leading-[1.12] text-[#F5EFE6]">
                {product.name}
              </h1>

              <p className="mt-3 text-sm text-[#B8A896]">
                {product.origin}
                {product.age ? ` · ${product.age}` : ''} · {product.abv} ABV
              </p>

              <p className="mt-5 max-w-2xl text-[15px] leading-[1.78] text-[#D3C4B1]">
                {product.description}
              </p>

              {/* Price Showcase */}
              <div className="mt-7 rounded-2xl border border-[#C9A25B]/22 bg-gradient-to-br from-[#1C140E] to-[#140E0A] p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-display text-3xl font-semibold tabular-nums text-[#E3C180] sm:text-[42px]">
                    {formatINR(packUnitPrice)}
                  </span>
                  {selectedPack.discountPct > 0 && (
                    <>
                      <span className="text-base tabular-nums text-[#7C6B5B] line-through">
                        {formatINR(singleGross)}
                      </span>
                      <span className="rounded-full border border-[#5EF097]/35 bg-[#0E2B1A] px-3 py-1 text-[11px] font-semibold text-[#5EF097]">
                        Save {formatINR(savingsAmount)} ({selectedPack.discountPct}% off)
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9A8977]">
                  Indicative cellar price ({selectedPack.id === 'single' ? `per ${product.volume} bottle` : selectedPack.label}).
                  State excise &amp; delivery charges, if applicable, are confirmed directly on WhatsApp.
                </p>

                {/* Available Pack Sizes */}
                <div className="mt-6 border-t border-[#C9A25B]/15 pt-5">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                    Select Bottle / Case Size
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {PACK_OPTIONS.map((pack) => {
                      const active = selectedPack.id === pack.id;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setSelectedPack(pack)}
                          className={`cursor-pointer rounded-full border px-4 py-2.5 text-xs font-medium transition-all ${
                            active
                              ? 'border-[#E3C180] bg-gradient-to-b from-[#332419] to-[#241910] text-[#F4DDA9] shadow-[0_0_20px_rgba(201,162,91,0.22)]'
                              : 'border-[#C9A25B]/24 bg-[#120C08] text-[#C9B9A3] hover:border-[#C9A25B]/55 hover:text-[#F5EFE6]'
                          }`}
                        >
                          {pack.id === 'single'
                            ? `1 bottle (${product.volume})`
                            : `${pack.label}${pack.discountPct > 0 ? ` · -${pack.discountPct}%` : ''}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Event Date & Quantity */}
                <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#C9A25B]/15 bg-[#110B07]/90 p-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="product-event-date"
                      className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]"
                    >
                      <Calendar size={12} />
                      Event / Delivery Date (Optional)
                    </label>
                    <input
                      id="product-event-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#1A120C] px-3.5 py-2.5 text-xs text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                      Quantity
                    </p>
                    <div className="inline-flex h-[42px] items-center rounded-full border border-[#C9A25B]/35 bg-[#1A120C] px-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#E3C180] transition-colors hover:bg-[#2A1E15]"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#F5EFE6]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(24, q + 1))}
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#E3C180] transition-colors hover:bg-[#2A1E15]"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Glossy Primary CTAs */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={handleAdd}
                    className="slr-btn-ruby inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.17em] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addedFeedback ? (
                      <>
                        <Check size={16} />
                        Added to Bag
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={15} />
                        Add to Cart
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={handleBook}
                    className="slr-btn-gold inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2.5 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.17em] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <MessageCircle size={15} />
                    {outOfStock ? 'Out of Stock' : 'Book Now'}
                  </button>
                </div>

                {/* Direct WhatsApp Enquire & Wishlist Save */}
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="slr-btn-whatsapp inline-flex min-h-[46px] flex-1 items-center justify-center gap-2.5 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    <MessageCircle size={15} />
                    Enquire on WhatsApp Directly
                  </a>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      className={`inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-all sm:shrink-0 ${
                        isWishlisted
                          ? 'border-[#F0A0B0]/70 bg-[#5C1220] text-[#FFF3F6]'
                          : 'slr-btn-glass text-[#E3C180]'
                      }`}
                    >
                      <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
                      {isWishlisted ? 'Saved' : 'Save'}
                    </button>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="mt-6 border-t border-dashed border-[#C9A25B]/25 pt-4">
                  <div className="flex items-center justify-between text-xs text-[#C9B9A3]">
                    <span>
                      {selectedPack.label} × {quantity}
                    </span>
                    <span className="tabular-nums text-[#F5EFE6]">
                      {formatINR(lineTotal)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-[#F5EFE6]">
                      Estimated Total
                    </span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[#E3C180]">
                      {formatINR(lineTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Assurance Pillars */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-start gap-3 rounded-2xl border border-[#C9A25B]/16 bg-[#17100B] p-4">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#E3C180]" />
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE6]">100% Authentic</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#9C8B79]">
                      Duty-paid &amp; sourced directly from licensed importers.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-[#C9A25B]/16 bg-[#17100B] p-4">
                  <Truck size={18} className="mt-0.5 shrink-0 text-[#E3C180]" />
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE6]">Concierge Care</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#9C8B79]">
                      Cash on Delivery confirmed directly on WhatsApp.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-[#C9A25B]/16 bg-[#17100B] p-4">
                  <Sparkles size={18} className="mt-0.5 shrink-0 text-[#E3C180]" />
                  <div>
                    <p className="text-xs font-semibold text-[#F5EFE6]">Event Gifting</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#9C8B79]">
                      Custom hampers &amp; bulk case allocations on request.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Tasting Profile & Cellar Specifications */}
      <section className="border-b border-[#C9A25B]/15 bg-[#0F0A07] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 max-w-2xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
              Sommelier&apos;s Ledger
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5EFE6] sm:text-3xl">
              Tasting Profile &amp; Bottle Specifications
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { label: 'Nose', value: product.tastingNotes.nose },
              { label: 'Palate', value: product.tastingNotes.palate },
              { label: 'Finish', value: product.tastingNotes.finish },
            ].map((note, idx) => (
              <motion.div
                key={note.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.52, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[#C9A25B]/20 bg-gradient-to-b from-[#1A120C] to-[#130D09] p-6 transition-colors duration-300 hover:border-[#C9A25B]/45"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E3C180]">
                  {note.label}
                </p>
                <div className="my-3 h-px w-10 bg-gradient-to-r from-[#C9A25B] to-transparent" />
                <p className="text-sm leading-relaxed text-[#D0C0AC]">{note.value}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 grid grid-cols-1 gap-5 rounded-3xl border border-[#C9A25B]/18 bg-[#150E0A] p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4 lg:p-8"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9C8B79]">
                House / Producer
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5EFE6]">{product.brand}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9C8B79]">
                Origin &amp; Region
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5EFE6]">{product.origin}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9C8B79]">
                Volume &amp; Strength
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#F5EFE6]">
                {product.volume} · {product.abv} ABV
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9C8B79]">
                Gallery Availability
              </p>
              <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-[#F5EFE6]">
                <MapPin size={14} className="mt-0.5 shrink-0 text-[#E3C180]" />
                <span>{product.availableCities.join(', ')}</span>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Related Bottles from the Cellar */}
      {relatedProducts.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
                  Also in the Vault
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5EFE6] sm:text-3xl">
                  Explore Similar Bottles
                </h2>
              </div>
              <a
                href="/collections"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigate('collections');
                  }
                }}
                className="slr-btn-glass inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
              >
                View Full Collection
              </a>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.map((item, idx) => {
                const imgUrl = item.primaryImage || item.imageUrl;
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.48, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3C180]/55"
                  >
                    <a
                      href={`/product/${encodeURIComponent(item.id)}`}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                          e.preventDefault();
                          onSelectBottle(item);
                        }
                      }}
                      className="block aspect-[3/4] overflow-hidden bg-[#130D09]"
                    >
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
                          <BottleArtwork product={item} />
                        </div>
                      )}
                    </a>

                    <div className="flex flex-1 flex-col p-3 sm:p-4">
                      <p className="truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B] sm:text-[10px] sm:tracking-[0.18em]">
                        {item.brand}
                      </p>
                      <a
                        href={`/product/${encodeURIComponent(item.id)}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                            e.preventDefault();
                            onSelectBottle(item);
                          }
                        }}
                        className="mt-1 line-clamp-2 font-display text-[13px] font-semibold leading-snug text-[#F5EFE6] transition-colors hover:text-[#E3C180] sm:text-base"
                      >
                        {item.name}
                      </a>
                      <p className="mt-1.5 font-display text-sm font-semibold tabular-nums text-[#E3C180] sm:mt-2 sm:text-lg">
                        {formatINR(item.price)}
                      </p>

                      <div className="mt-auto grid grid-cols-1 gap-1.5 pt-3 sm:grid-cols-2 sm:gap-2 sm:pt-4">
                        <button
                          type="button"
                          onClick={() => onAddToCart(makeCartItem(item))}
                          className="slr-btn-ruby inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-[10px]"
                        >
                          <ShoppingCart size={11} />
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookNow(makeCartItem(item))}
                          className="slr-btn-gold inline-flex min-h-[34px] cursor-pointer items-center justify-center px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] sm:px-3 sm:py-2 sm:text-[10px]"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Buy Bar (Flipkart / Myntra / Meesho style) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#C9A25B]/28 bg-[#0F0A07]/96 px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md lg:hidden">
        <div className="min-w-0 shrink-0 pr-1.5">
          <p className="font-display text-base font-semibold leading-none tabular-nums text-[#E3C180]">
            {formatINR(lineTotal)}
          </p>
          <p className="mt-1 max-w-[96px] truncate text-[10px] text-[#9C8B79]">
            {selectedPack.id === 'single' ? `1 × ${product.volume}` : selectedPack.label}
          </p>
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          className="slr-btn-ruby inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] disabled:opacity-50 sm:px-3 sm:text-[11px]"
        >
          {addedFeedback ? <Check size={14} className="shrink-0" /> : <ShoppingCart size={14} className="shrink-0" />}
          {addedFeedback ? 'Added' : 'Add'}
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleBook}
          className="slr-btn-gold inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] disabled:opacity-50 sm:px-3 sm:text-[11px]"
        >
          <MessageCircle size={14} className="shrink-0" />
          {outOfStock ? 'Out' : 'Book Now'}
        </button>
      </div>
    </div>
  );
}
