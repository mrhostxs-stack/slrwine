import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  X,
} from 'lucide-react';
import { ProductImageItem, SpiritProduct, formatINR } from '../data/catalog';
import {
  CartItem,
  PACK_OPTIONS,
  PackOption,
  getPackPrice,
  makeCartItem,
} from '../lib/cart';
import { fetchProductImages } from '../lib/dataService';
import { BottleArtwork } from './BottleArtwork';

interface BottleModalProps {
  product: SpiritProduct | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
  onBookNow: (item: CartItem) => void;
}

export function BottleModal({
  product,
  onClose,
  onAddToCart,
  onBookNow,
}: BottleModalProps) {
  const [gallery, setGallery] = useState<ProductImageItem[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedPack, setSelectedPack] = useState<PackOption>(PACK_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);
  const [eventDate, setEventDate] = useState('');
  const [tastingOpen, setTastingOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImg(0);
    setSelectedPack(PACK_OPTIONS[0]);
    setQuantity(1);
    setEventDate('');
    setTastingOpen(true);
    setDetailsOpen(false);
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
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  const packUnitPrice = product ? getPackPrice(product.price, selectedPack) : 0;
  const lineTotal = packUnitPrice * quantity;

  const handleAdd = () => {
    if (!product || product.inStock === false) return;
    onAddToCart(makeCartItem(product, selectedPack, quantity, eventDate || undefined));
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBook = () => {
    if (!product || product.inStock === false) return;
    const item = makeCartItem(product, selectedPack, quantity, eventDate || undefined);
    onClose();
    onBookNow(item);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
        >
          <div
            className="absolute inset-0 bg-[#0A0604]/86 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 grid max-h-[93vh] w-full max-w-5xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#C9A25B]/35 bg-[#1A120C] text-[#F5EFE6] shadow-[0_32px_90px_rgba(0,0,0,0.88)] lg:grid-cols-12"
          >
            {/* Circular glossy close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="slr-btn-glass absolute right-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center"
            >
              <X size={17} />
            </button>

            {/* Left Column: Multi-Image Dark Studio Bottle Gallery */}
            <div className="flex flex-col justify-between bg-[#130D09] p-6 sm:p-8 lg:col-span-5">
              <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#C9A25B]/18 bg-[#140E0A]">
                {gallery.length > 0 ? (
                  <img
                    src={gallery[activeImg]?.url}
                    alt={gallery[activeImg]?.alt || product.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="p-8">
                    <BottleArtwork product={product} />
                  </div>
                )}

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImg((i) => (i - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous photo"
                      className="slr-btn-glass absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImg((i) => (i + 1) % gallery.length)}
                      aria-label="Next photo"
                      className="slr-btn-glass absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
                  {gallery.map((img, i) => (
                    <button
                      key={img.id || i}
                      type="button"
                      onClick={() => setActiveImg(i)}
                      className={`h-16 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition-all ${
                        i === activeImg
                          ? 'border-[#E3C180] opacity-100'
                          : 'border-[#C9A25B]/20 opacity-55 hover:opacity-90'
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

            {/* Right Column: Sizes, Actions, Price Breakdown & Accordions */}
            <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em]">
                <span className="text-[#C9A25B]">{product.brand}</span>
                <span className="text-[#6E5C49]">·</span>
                <span className="text-[#B8A896]">{product.volume}</span>
                <span className="text-[#6E5C49]">·</span>
                <span className="text-[#B8A896]">{product.category}</span>
                {product.limited && (
                  <>
                    <span className="text-[#6E5C49]">·</span>
                    <span className="text-[#E57384]">Allocated</span>
                  </>
                )}
              </div>

              <h2 className="mt-2.5 pr-10 font-display text-2xl font-semibold leading-tight text-[#F5EFE6] sm:text-3xl">
                {product.name}
              </h2>

              <p className="mt-2 text-xs text-[#B8A896]">
                {product.origin}
                {product.age ? ` · ${product.age}` : ''} · {product.abv} ABV
              </p>

              <p className="mt-3.5 text-sm leading-relaxed text-[#C9B9A3]">
                {product.description}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-display text-3xl font-semibold tabular-nums text-[#E3C180]">
                  {formatINR(packUnitPrice)}
                </span>
                {selectedPack.discountPct > 0 && (
                  <span className="text-xs font-semibold text-[#5EF097]">
                    Save {selectedPack.discountPct}% on {selectedPack.label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-[#8F7E6C]">
                Indicative price. Final amount &amp; delivery confirmed on WhatsApp.
              </p>

              {/* Pack / Size selector */}
              <div className="mt-5">
                <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                  Available Sizes
                </p>
                <div className="flex flex-wrap gap-2">
                  {PACK_OPTIONS.map((pack) => {
                    const active = selectedPack.id === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => setSelectedPack(pack)}
                        className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                          active
                            ? 'border-[#E3C180] bg-[#2C1F15] text-[#F0D7A2] shadow-[0_0_16px_rgba(201,162,91,0.18)]'
                            : 'border-[#C9A25B]/25 bg-[#130D09] text-[#C9B9A3] hover:border-[#C9A25B]/60'
                        }`}
                      >
                        {pack.id === 'single'
                          ? `1 bottle (${product.volume})`
                          : pack.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Event date + Quantity stepper */}
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09]/75 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                    <Calendar size={12} />
                    Event Date (optional)
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#1A120C] px-3 py-2 text-xs text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none"
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                    Quantity
                  </p>
                  <div className="inline-flex h-[34px] items-center rounded-full border border-[#C9A25B]/35 bg-[#1A120C] px-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E15]"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#F5EFE6]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(24, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E15]"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Glossy ADD TO CART & BOOK NOW Buttons */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={product.inStock === false}
                  onClick={handleAdd}
                  className="slr-btn-ruby inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-50"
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
                  disabled={product.inStock === false}
                  onClick={handleBook}
                  className="slr-btn-gold inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <MessageCircle size={15} />
                  {product.inStock === false ? 'Out of Stock' : 'Book Now'}
                </button>
              </div>

              {/* Price Details Summary */}
              <div className="mt-5 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09] p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                  Price Details
                </p>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#C9B9A3]">
                  <span>
                    {selectedPack.label} × {quantity}
                  </span>
                  <span className="tabular-nums text-[#F5EFE6]">
                    {formatINR(lineTotal)}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-[#C9A25B]/25 pt-3">
                  <span className="text-sm font-semibold text-[#F5EFE6]">
                    Total amount
                  </span>
                  <span className="font-display text-xl font-semibold tabular-nums text-[#E3C180]">
                    {formatINR(lineTotal)}
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#8F7E6C]">
                  Delivery charge, if any, is added at booking. Final price is confirmed on WhatsApp.
                </p>
              </div>

              {/* Expandable Accordions: Tasting Notes & Details */}
              <div className="mt-5 divide-y divide-[#C9A25B]/18 border-y border-[#C9A25B]/18">
                <div>
                  <button
                    type="button"
                    onClick={() => setTastingOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-xs font-semibold uppercase tracking-[0.18em] text-[#E3C180]"
                  >
                    <span>Tasting Notes</span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform ${tastingOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {tastingOpen && (
                    <div className="grid grid-cols-1 gap-3 pb-4 text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9A25B]">
                          Nose
                        </p>
                        <p className="mt-1 leading-relaxed text-[#C9B9A3]">
                          {product.tastingNotes.nose}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9A25B]">
                          Palate
                        </p>
                        <p className="mt-1 leading-relaxed text-[#C9B9A3]">
                          {product.tastingNotes.palate}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9A25B]">
                          Finish
                        </p>
                        <p className="mt-1 leading-relaxed text-[#C9B9A3]">
                          {product.tastingNotes.finish}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-xs font-semibold uppercase tracking-[0.18em] text-[#E3C180]"
                  >
                    <span>Details &amp; Availability</span>
                    <ChevronDown
                      size={15}
                      className={`transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {detailsOpen && (
                    <div className="space-y-1.5 pb-4 text-xs text-[#C9B9A3]">
                      <p>Origin: {product.origin}</p>
                      <p>Volume: {product.volume} · ABV: {product.abv}</p>
                      <p>
                        Available across:{' '}
                        {product.availableCities.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
