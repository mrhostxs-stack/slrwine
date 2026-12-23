import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import {
  ContactSettings,
  PageRoute,
  StoreLocation,
  UserProfile,
  formatINR,
} from '../data/catalog';
import {
  CartItem,
  buildBookingMessage,
  buildWhatsAppLink,
  formatReadableDate,
  isoOffsetDate,
  isoThisSaturday,
} from '../lib/cart';
import { createReservation } from '../lib/dataService';
import { BrandCrest } from './BrandCrest';

interface CheckoutViewProps {
  items: CartItem[];
  contact: ContactSettings;
  stores: StoreLocation[];
  initialEventDate?: string;
  currentUser?: User | null;
  userProfile?: UserProfile | null;
  onGoogleSignIn?: () => Promise<void>;
  onBack: () => void;
  onNavigate: (page: PageRoute) => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteClearCart?: () => void;
}

type CheckoutStep = 1 | 2 | 3 | 4; // 4 = confirmed & ready for WhatsApp

export function CheckoutView({
  items,
  contact,
  stores,
  initialEventDate,
  currentUser,
  userProfile,
  onGoogleSignIn,
  onBack,
  onNavigate,
  onUpdateQty,
  onRemoveItem,
  onCompleteClearCart,
}: CheckoutViewProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
  const autoFilledRef = useRef(false);
  const [bannerSigningIn, setBannerSigningIn] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState(initialEventDate || isoOffsetDate(0));
  const [area, setArea] = useState(stores[0]?.city || 'Gurugram');
  const [address, setAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState<'cod' | 'upi'>('cod');
  const [termsOpen, setTermsOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [confirmedRef, setConfirmedRef] = useState('');
  const [confirmedMsg, setConfirmedMsg] = useState('');
  const [confirmedWaLink, setConfirmedWaLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialEventDate) setEventDate(initialEventDate);
  }, [initialEventDate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // Auto-fill checkout fields once from saved Google client profile without overwriting user edits
  useEffect(() => {
    if (autoFilledRef.current) return;
    if (!userProfile && !currentUser) return;
    if (userProfile) {
      if (!customerName && userProfile.displayName) setCustomerName(userProfile.displayName);
      if (!phone && userProfile.phone) setPhone(userProfile.phone);
      if (userProfile.city) setArea(userProfile.city);
      if (!address && userProfile.address) setAddress(userProfile.address);
      if (userProfile.paymentMode) setPaymentMode(userProfile.paymentMode);
      autoFilledRef.current = true;
    } else if (currentUser?.displayName && !customerName) {
      setCustomerName(currentUser.displayName);
    }
  }, [userProfile, currentUser, customerName, phone, address]);

  const areas = useMemo(() => {
    const set = new Set(stores.map((s) => s.city).filter(Boolean));
    if (set.size === 0) set.add('Gurugram');
    return [...Array.from(set), 'Other Location'];
  }, [stores]);

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const totalUnits = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const handleContinueToDetails = () => {
    if (items.length === 0) {
      setFormError('Please keep at least one bottle in your order.');
      return;
    }
    setFormError('');
    setStep(2);
  };

  const handleContinueToPayment = () => {
    const digits = phone.replace(/[^\d]/g, '');
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!eventDate) {
      setFormError('Please select a delivery or event date.');
      return;
    }
    if (address.trim().length < 8) {
      setFormError('Please enter your full delivery address including area & PIN code.');
      return;
    }
    setFormError('');
    setStep(3);
  };

  const handleSendWhatsApp = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    setFormError('');

    const reference = `SLR-${Math.floor(100000 + Math.random() * 899999)}`;
    const fullAddress =
      address.toLowerCase().includes(area.toLowerCase()) || area === 'Other Location'
        ? address.trim()
        : `${area}, ${address.trim()}`;

    const message = buildBookingMessage({
      reference,
      customerName: customerName.trim(),
      phone: phone.replace(/[^\d]/g, '').slice(-10) || phone.trim(),
      eventDate,
      address: fullAddress,
      items,
      paymentMode,
    });

    const waLink = buildWhatsAppLink(contact, message);
    const matchingStore =
      stores.find((s) => s.city.toLowerCase() === area.toLowerCase()) || stores[0];

    try {
      const summaryProduct =
        items.length === 1
          ? `${items[0].brand} ${items[0].name} (${items[0].packLabel})`
          : `${items[0].name} + ${items.length - 1} more item${items.length > 2 ? 's' : ''}`;
      await createReservation({
        reference,
        productId: items[0].productId,
        productName: summaryProduct,
        storeName: matchingStore?.name || area,
        customerName: customerName.trim(),
        phone: phone.trim(),
        quantity: Math.min(24, totalUnits),
        userId: currentUser?.uid,
      });
    } catch {
      console.warn('Could not mirror WhatsApp booking to cloud database.');
    }

    setConfirmedRef(reference);
    setConfirmedMsg(message);
    setConfirmedWaLink(waLink);
    setStep(4);
    setSubmitting(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(confirmedMsg);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleFinish = (destination: PageRoute = 'home') => {
    if (step === 4 && onCompleteClearCart) {
      onCompleteClearCart();
    }
    onNavigate(destination);
  };

  const handleHeaderBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) handleFinish('collections');
    else onBack();
  };

  const stepsMeta = [
    { num: 1, label: 'Review' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Pay & send' },
  ] as const;

  return (
    <div className="flex min-h-dvh flex-col bg-[#130D09] text-[#F5EFE6]">
      {/* Dedicated Full-Page Checkout Top Bar (Flipkart / Myntra style) */}
      <header className="sticky top-0 z-40 border-b border-[#C9A25B]/20 bg-[#0F0A07]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8 xl:max-w-[1400px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleHeaderBack}
              aria-label="Go back"
              className="slr-btn-glass flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center"
            >
              <ArrowLeft size={16} />
            </button>

            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  handleFinish('home');
                }
              }}
              className="flex items-center gap-2.5"
            >
              <span className="inline-flex drop-shadow-[0_4px_12px_rgba(201,162,91,0.28)]">
                <BrandCrest size={36} />
              </span>
              <div className="hidden sm:block">
                <p className="font-display text-sm font-semibold tracking-[0.14em] text-[#F5EFE6]">
                  SLR Spirits
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B]">
                  Checkout
                </p>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E3C180] sm:hidden">
                Checkout
              </span>
            </a>
          </div>

          {/* Desktop Centered Stepper */}
          {step < 4 && (
            <div className="hidden max-w-md flex-1 items-center justify-between gap-2 md:flex">
              {stepsMeta.map((s, idx) => {
                const done = step > s.num;
                const active = step === s.num;
                return (
                  <div key={s.num} className="flex flex-1 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (s.num < step) setStep(s.num as CheckoutStep);
                      }}
                      className={`flex items-center gap-2 whitespace-nowrap ${
                        s.num < step ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-all ${
                          done
                            ? 'bg-[#C9A25B] text-[#130D09]'
                            : active
                            ? 'border border-[#E3C180] bg-[#7F192B] text-[#F5EFE6] ring-4 ring-[#9E2438]/25'
                            : 'border border-[#C9A25B]/25 bg-[#1D140E] text-[#8F7E6C]'
                        }`}
                      >
                        {done ? <Check size={13} strokeWidth={2.6} /> : s.num}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          active
                            ? 'text-[#F5EFE6]'
                            : done
                            ? 'text-[#E3C180]'
                            : 'text-[#8F7E6C]'
                        }`}
                      >
                        {s.label}
                      </span>
                    </button>
                    {idx < stepsMeta.length - 1 && (
                      <div
                        className={`h-[1.5px] flex-1 rounded-full ${
                          step > s.num ? 'bg-[#C9A25B]' : 'bg-[#C9A25B]/18'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5EF097]/25 bg-[#0E2618] px-3 py-1.5 text-[11px] font-medium text-[#7FD1B2]">
              <ShieldCheck size={13} />
              <span className="hidden sm:inline">100% Secure</span>
              <span className="sm:hidden">Secure</span>
            </span>
          </div>
        </div>

        {/* Mobile Stepper Strip */}
        {step < 4 && (
          <div className="border-t border-[#C9A25B]/14 px-4 py-3 md:hidden">
            <div className="mx-auto flex max-w-md items-center justify-between gap-2">
              {stepsMeta.map((s, idx) => {
                const done = step > s.num;
                const active = step === s.num;
                return (
                  <div key={s.num} className="flex flex-1 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (s.num < step) setStep(s.num as CheckoutStep);
                      }}
                      className="flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                          done
                            ? 'bg-[#C9A25B] text-[#130D09]'
                            : active
                            ? 'border border-[#E3C180] bg-[#7F192B] text-[#F5EFE6]'
                            : 'border border-[#C9A25B]/25 bg-[#1D140E] text-[#8F7E6C]'
                        }`}
                      >
                        {done ? <Check size={11} strokeWidth={2.6} /> : s.num}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          active
                            ? 'text-[#F5EFE6]'
                            : done
                            ? 'text-[#E3C180]'
                            : 'text-[#8F7E6C]'
                        }`}
                      >
                        {s.label}
                      </span>
                    </button>
                    {idx < stepsMeta.length - 1 && (
                      <div
                        className={`h-[1.5px] flex-1 rounded-full ${
                          step > s.num ? 'bg-[#C9A25B]' : 'bg-[#C9A25B]/18'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Full-Page Checkout Content */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-28 pt-7 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 xl:max-w-[1400px]">
        {step === 4 ? (
          /* === STEP 4: CONFIRMED & READY FOR WHATSAPP === */
          <div className="mx-auto max-w-2xl rounded-3xl border border-[#C9A25B]/28 bg-gradient-to-b from-[#1D140E] to-[#150E0A] p-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-10">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#9AF7C0]/55 bg-[#163623] text-[#5EF097] shadow-[0_0_32px_rgba(37,211,102,0.28)]">
              <Check size={28} strokeWidth={2.4} />
            </span>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B]">
              Booking Ready · Ref {confirmedRef}
            </p>
            <h1 className="slr-gold-text mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Send on WhatsApp to Confirm
            </h1>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#C9B9A3]">
              Your full booking summary is saved and pre-formatted. Tap the green button below to open WhatsApp directly with our concierge desk.
            </p>

            <pre className="mt-6 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#C9A25B]/25 bg-[#0F0A07] p-5 text-left font-sans text-xs leading-relaxed text-[#E5D8C5]">
              {confirmedMsg}
            </pre>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={confirmedWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="slr-btn-whatsapp inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 px-9 py-3.5 text-sm font-semibold tracking-[0.06em] sm:w-auto"
              >
                <MessageCircle size={19} />
                Open WhatsApp Now
                <ExternalLink size={14} />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="slr-btn-glass inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] sm:w-auto"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy Details'}
              </button>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => handleFinish('collections')}
                className="cursor-pointer font-medium text-[#E3C180] underline-offset-4 hover:underline"
              >
                Continue browsing cellar
              </button>
              <span className="text-[#5A4B3D]">·</span>
              <button
                type="button"
                onClick={() => handleFinish('home')}
                className="cursor-pointer font-medium text-[#9E8E7B] underline-offset-4 hover:text-[#E3C180] hover:underline"
              >
                Return to Home
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State */
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-[#C9A25B]/22 bg-[#1A120C] px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A25B]/30 bg-[#130D09] text-[#E3C180]">
              <ShoppingBag size={26} />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold text-[#F5EFE6]">
              Your checkout bag is empty
            </h1>
            <p className="mt-2 text-sm text-[#B8A896]">
              Add one or more fine wines or single malts to proceed with your booking.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-gold mt-7 inline-flex cursor-pointer items-center gap-2 px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Browse Collections
              <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          /* Full-Page 2-Column Checkout Layout (Flipkart / Meesho / Myntra) */
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8">
            {/* Left Column: Active Step */}
            <div className="lg:col-span-8">
              {/* Compact Flipkart-style Completed Step Summary Bars */}
              {step > 1 && (
                <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-[#C9A25B]/20 bg-[#18110C] px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A25B] text-[#130D09]">
                      <Check size={13} strokeWidth={2.6} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A25B]">
                        1. Order Review
                      </p>
                      <p className="text-xs text-[#E5D8C5]">
                        {totalUnits} {totalUnits === 1 ? 'item' : 'items'} · {formatINR(totalAmount)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="slr-btn-glass cursor-pointer px-3.5 py-1.5 text-[11px] font-semibold text-[#E3C180]"
                  >
                    Change
                  </button>
                </div>
              )}

              {step === 1 && (
                <section className="rounded-3xl border border-[#C9A25B]/24 bg-[#1A120C] p-5 sm:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C9A25B]/16 pb-4">
                    <div>
                      <h1 className="font-display text-2xl font-semibold text-[#F5EFE6] sm:text-[28px]">
                        Review your order
                      </h1>
                      <p className="mt-1 text-xs text-[#B8A896]">
                        Check your bottles and quantities before adding delivery details.
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#E3C180]">
                      {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    {items.map((item) => (
                      <div
                        key={item.key}
                        className="flex flex-col gap-4 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-4">
                          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-[#C9A25B]/22 bg-[#1A120C]">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs font-semibold text-[#C9A25B]">
                                SLR
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                              {item.brand}
                            </p>
                            <h2 className="mt-0.5 font-display text-base font-medium leading-snug text-[#F5EFE6] sm:text-lg">
                              {item.name}
                            </h2>
                            <p className="mt-1 text-xs text-[#9E8E7B]">
                              {item.packLabel} · {item.volume}
                              {item.eventDate ? ` · Date: ${item.eventDate}` : ''}
                            </p>
                            <p className="mt-2 font-display text-lg font-semibold tabular-nums text-[#E3C180]">
                              {formatINR(item.unitPrice * item.quantity)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-[#C9A25B]/12 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                          <div className="inline-flex items-center rounded-full border border-[#C9A25B]/30 bg-[#1A120C] px-1.5 py-1">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E16]"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E16]"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#B8A896] transition-colors hover:text-[#F4B4BF]"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09]/90 px-4 py-3.5 text-xs text-[#C9B9A3]">
                    <Truck size={16} className="shrink-0 text-[#C9A25B]" />
                    <span>
                      Express cellar delivery or boutique pickup is confirmed directly on WhatsApp.
                    </span>
                  </div>

                  {formError && (
                    <p className="mt-3 text-xs text-[#F4B4BF]">{formError}</p>
                  )}

                  <div className="mt-6 hidden sm:block">
                    <button
                      type="button"
                      onClick={handleContinueToDetails}
                      className="slr-btn-gold inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold tracking-[0.06em]"
                    >
                      Continue to details
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="rounded-3xl border border-[#C9A25B]/24 bg-[#1A120C] p-5 sm:p-7">
                  <div className="border-b border-[#C9A25B]/16 pb-4">
                    <h1 className="font-display text-2xl font-semibold text-[#F5EFE6] sm:text-[28px]">
                      Delivery details
                    </h1>
                    <p className="mt-1 text-xs text-[#B8A896]">
                      {currentUser
                        ? 'Your saved account details are pre-filled below. You can edit them for this order.'
                        : 'Check out instantly as a guest, or sign in with Google to auto-fill & track orders.'}
                    </p>
                  </div>

                  {!currentUser && onGoogleSignIn && (
                    <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3.5 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3 text-xs text-[#D3C4B1]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C9A25B]/35 bg-[#1E150F] text-[#E3C180]">
                          <UserIcon size={14} />
                        </span>
                        <span>
                          Optional: <strong className="text-[#F5EFE6]">Sign in with Google</strong> to auto-fill your saved address &amp; view order history.
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={bannerSigningIn}
                        onClick={async () => {
                          setBannerSigningIn(true);
                          try {
                            await onGoogleSignIn();
                          } catch {
                            // Keep guest checkout flowing smoothly if popup closed
                          } finally {
                            setBannerSigningIn(false);
                          }
                        }}
                        className="shrink-0 cursor-pointer rounded-full border border-[#E3C180] bg-[#FAF5EE] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#130D09] hover:bg-white disabled:opacity-60"
                      >
                        {bannerSigningIn ? 'Connecting...' : 'Continue with Google'}
                      </button>
                    </div>
                  )}

                  <div className="mt-6 space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="co-name"
                          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="co-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="co-phone"
                          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]"
                        >
                          Mobile Number *
                        </label>
                        <div className="flex overflow-hidden rounded-xl border border-[#C9A25B]/28 bg-[#130D09] focus-within:border-[#E3C180]">
                          <span className="flex items-center border-r border-[#C9A25B]/20 bg-[#1E150F] px-3.5 text-xs font-semibold text-[#E3C180]">
                            +91
                          </span>
                          <input
                            id="co-phone"
                            type="tel"
                            inputMode="numeric"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="10 digit mobile number"
                            className="w-full bg-transparent px-3.5 py-3 text-base tabular-nums text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:outline-none sm:text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="co-date"
                        className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]"
                      >
                        Event / Delivery Date *
                      </label>
                      <div className="mb-2.5 flex flex-wrap gap-2">
                        {[
                          { label: 'Today', val: isoOffsetDate(0) },
                          { label: 'Tomorrow', val: isoOffsetDate(1) },
                          { label: 'This Saturday', val: isoThisSaturday() },
                        ].map((chip) => {
                          const selected = eventDate === chip.val;
                          return (
                            <button
                              key={chip.label}
                              type="button"
                              onClick={() => setEventDate(chip.val)}
                              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-all ${
                                selected
                                  ? 'border-[#E3C180] bg-[#C9A25B] text-[#130D09]'
                                  : 'border-[#C9A25B]/30 bg-[#130D09] text-[#E5D8C5] hover:border-[#E3C180]'
                              }`}
                            >
                              {chip.label}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        id="co-date"
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="co-area"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]"
                      >
                        City / Boutique Area
                      </label>
                      <select
                        id="co-area"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                      >
                        {areas.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="co-address"
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]"
                      >
                        Full Delivery Address *
                      </label>
                      <textarea
                        id="co-address"
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / flat no, road / street, area, landmark, PIN code"
                        className="w-full resize-none rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p className="mt-4 text-xs text-[#F4B4BF]">{formError}</p>
                  )}

                  <div className="mt-7 hidden flex-col gap-3 sm:flex sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="slr-btn-glass min-h-[50px] cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueToPayment}
                      className="slr-btn-gold inline-flex min-h-[50px] flex-1 cursor-pointer items-center justify-center gap-2 px-8 py-3 text-sm font-semibold tracking-[0.06em]"
                    >
                      Continue to payment
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </section>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  {/* Completed Address Recap */}
                  <div className="rounded-2xl border border-[#C9A25B]/22 bg-[#1A120C] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A25B] text-[#130D09]">
                          <Check size={13} strokeWidth={2.6} />
                        </span>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                          2. Delivering To
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C9A25B]/30 px-3 py-1 text-xs font-medium text-[#E3C180] hover:border-[#E3C180]"
                      >
                        <Pencil size={12} />
                        Edit
                      </button>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#F5EFE6]">
                      {customerName} · +91 {phone.replace(/[^\d]/g, '').slice(-10)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#C9B9A3]">
                      {address}
                    </p>
                    <p className="mt-2 text-xs text-[#B8A896]">
                      Event / delivery date:{' '}
                      <span className="font-medium text-[#E3C180]">
                        {formatReadableDate(eventDate)}
                      </span>
                    </p>
                  </div>

                  {/* Payment Options */}
                  <section className="rounded-3xl border border-[#C9A25B]/24 bg-[#1A120C] p-5 sm:p-7">
                    <h1 className="font-display text-2xl font-semibold text-[#F5EFE6] sm:text-[28px]">
                      Payment mode
                    </h1>
                    <p className="mt-1 text-xs text-[#B8A896]">
                      Choose how you would like to pay when confirming your booking on WhatsApp.
                    </p>

                    <div className="mt-5 space-y-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('cod')}
                        className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                          paymentMode === 'cod'
                            ? 'border-[#E3C180] bg-[#281C13]'
                            : 'border-[#C9A25B]/22 bg-[#130D09] hover:border-[#C9A25B]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              paymentMode === 'cod'
                                ? 'bg-[#C9A25B] text-[#130D09]'
                                : 'bg-[#1F1610] text-[#C9A25B]'
                            }`}
                          >
                            <Banknote size={20} />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#F5EFE6]">
                              Cash on delivery
                            </p>
                            <p className="text-xs text-[#B8A896]">
                              Pay {formatINR(totalAmount)} when your order arrives
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            paymentMode === 'cod'
                              ? 'border-[#E3C180]'
                              : 'border-[#8F7E6C]'
                          }`}
                        >
                          {paymentMode === 'cod' && (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#E3C180]" />
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMode('upi')}
                        className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                          paymentMode === 'upi'
                            ? 'border-[#E3C180] bg-[#281C13]'
                            : 'border-[#C9A25B]/22 bg-[#130D09] hover:border-[#C9A25B]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              paymentMode === 'upi'
                                ? 'bg-[#C9A25B] text-[#130D09]'
                                : 'bg-[#1F1610] text-[#C9A25B]'
                            }`}
                          >
                            <Smartphone size={20} />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#F5EFE6]">
                              Pay online (UPI)
                            </p>
                            <p className="text-xs text-[#B8A896]">
                              Receive the UPI QR on WhatsApp to scan &amp; pay
                            </p>
                          </div>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            paymentMode === 'upi'
                              ? 'border-[#E3C180]'
                              : 'border-[#8F7E6C]'
                          }`}
                        >
                          {paymentMode === 'upi' && (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#E3C180]" />
                          )}
                        </span>
                      </button>
                    </div>

                    {/* Collapsible Terms */}
                    <div className="mt-5 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09]">
                      <button
                        type="button"
                        onClick={() => setTermsOpen((v) => !v)}
                        className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left text-xs font-semibold text-[#E5D8C5]"
                      >
                        <span>Terms &amp; Conditions (tap to read)</span>
                        <ChevronDown
                          size={15}
                          className={`text-[#C9A25B] transition-transform ${
                            termsOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {termsOpen && (
                        <div className="border-t border-[#C9A25B]/14 px-4 py-3.5 text-xs leading-relaxed text-[#B8A896]">
                          Valid legal drinking age ID is required upon delivery or pickup. State excise taxes and delivery charges (if applicable) are confirmed directly on WhatsApp prior to dispatch.
                        </div>
                      )}
                    </div>

                    <div className="mt-6 hidden flex-col gap-3 sm:flex sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="slr-btn-glass min-h-[52px] cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleSendWhatsApp()}
                        className="slr-btn-whatsapp inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2.5 px-8 py-3.5 text-sm font-semibold tracking-[0.04em] disabled:opacity-60"
                      >
                        <MessageCircle size={19} />
                        {submitting ? 'Preparing Booking...' : 'Send on WhatsApp'}
                      </button>
                    </div>
                  </section>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Price Details / Order Summary (Flipkart / Myntra style) */}
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-[#C9A25B]/25 bg-[#1A120C] p-5 sm:p-6 lg:sticky lg:top-24">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                  Order Summary
                </p>

                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto border-b border-[#C9A25B]/16 pb-4 pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#C9A25B]/20 bg-[#130D09]">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#F5EFE6]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#9E8E7B]">
                            {item.packLabel} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-[#E3C180]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between text-[#C9B9A3]">
                    <span>
                      Price ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})
                    </span>
                    <span className="tabular-nums text-[#F5EFE6]">
                      {formatINR(totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#C9B9A3]">Delivery</span>
                    <span className="font-semibold text-[#5EF097]">
                      Confirmed on WhatsApp
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-[#C9A25B]/28 pt-4">
                  <span className="text-sm font-semibold text-[#F5EFE6]">
                    Total Amount
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums text-[#E3C180]">
                    {formatINR(totalAmount)}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    { icon: <ShieldCheck size={15} />, top: 'Secure', sub: 'Booking' },
                    { icon: <Truck size={15} />, top: 'Express', sub: 'Delivery' },
                    { icon: <RotateCcw size={15} />, top: 'Free', sub: 'Pickup' },
                  ].map((perk) => (
                    <div
                      key={perk.top}
                      className="flex flex-col items-center rounded-2xl border border-[#C9A25B]/16 bg-[#130D09] px-2 py-3 text-center"
                    >
                      <span className="text-[#C9A25B]">{perk.icon}</span>
                      <p className="mt-1.5 text-[11px] font-semibold text-[#F5EFE6]">
                        {perk.top}
                      </p>
                      <p className="text-[10px] text-[#8F7E6C]">{perk.sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Action Bar (Flipkart / Meesho / Myntra style) */}
      {step < 4 && items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-[#C9A25B]/28 bg-[#0F0A07]/96 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:hidden">
          <div>
            <p className="font-display text-lg font-semibold leading-none tabular-nums text-[#E3C180]">
              {formatINR(totalAmount)}
            </p>
            <p className="mt-1 text-[10px] text-[#9E8E7B]">
              {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
            </p>
          </div>
          {step === 1 && (
            <button
              type="button"
              onClick={handleContinueToDetails}
              className="slr-btn-gold inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 px-5 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Continue
              <ArrowRight size={14} />
            </button>
          )}
          {step === 2 && (
            <button
              type="button"
              onClick={handleContinueToPayment}
              className="slr-btn-gold inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 px-5 text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Payment
              <ArrowRight size={14} />
            </button>
          )}
          {step === 3 && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSendWhatsApp()}
              className="slr-btn-whatsapp inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 px-5 text-xs font-semibold tracking-[0.04em] disabled:opacity-60"
            >
              <MessageCircle size={16} />
              {submitting ? 'Preparing...' : 'Send WhatsApp'}
            </button>
          )}
        </div>
      )}

      {/* Minimal Checkout Footer */}
      <footer className="hidden border-t border-[#C9A25B]/14 bg-[#0F0A07] py-5 text-center text-[11px] text-[#8F7E6C] sm:block">
        © {new Date().getFullYear()} SLR Spirits · Valid legal drinking age ID required on delivery or pickup · Safe &amp; verified concierge checkout
      </footer>
    </div>
  );
}
