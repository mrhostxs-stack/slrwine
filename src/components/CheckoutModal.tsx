import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { ContactSettings, StoreLocation, formatINR } from '../data/catalog';
import {
  CartItem,
  buildBookingMessage,
  buildWhatsAppLink,
  formatReadableDate,
  isoOffsetDate,
  isoThisSaturday,
} from '../lib/cart';
import { createReservation } from '../lib/dataService';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  contact: ContactSettings;
  stores: StoreLocation[];
  initialEventDate?: string;
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteClearCart?: () => void;
}

type CheckoutStep = 1 | 2 | 3 | 4; // 4 = confirmed & ready for WhatsApp

export function CheckoutModal({
  open,
  items,
  contact,
  stores,
  initialEventDate,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteClearCart,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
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
    if (open) {
      setStep(1);
      setFormError('');
      setCopied(false);
      if (initialEventDate) setEventDate(initialEventDate);
      else if (!eventDate) setEventDate(isoOffsetDate(0));
    }
  }, [open, initialEventDate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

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
      setFormError('Please keep at least one item in your order.');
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

    // Record booking in Firestore so it also appears inside /admin Hold Requests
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
      });
    } catch {
      // Non-blocking: customer can still complete booking directly on WhatsApp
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

  const handleFinish = () => {
    if (step === 4 && onCompleteClearCart) {
      onCompleteClearCart();
    }
    onClose();
  };

  const stepsMeta = [
    { num: 1, label: 'Review' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Pay & send' },
  ] as const;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Checkout and WhatsApp booking"
        >
          <div
            className="absolute inset-0 bg-[#0A0604]/86 backdrop-blur-sm"
            onClick={handleFinish}
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#C9A25B]/35 bg-[#160F0B] text-[#F5EFE6] shadow-[0_32px_90px_rgba(0,0,0,0.88)]"
          >
            {/* Top Header & Stepper */}
            <div className="border-b border-[#C9A25B]/20 bg-[#120C08] px-5 py-4 sm:px-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      step === 2
                        ? setStep(1)
                        : step === 3
                        ? setStep(2)
                        : handleFinish()
                    }
                    aria-label="Go back"
                    className="slr-btn-glass flex h-9 w-9 cursor-pointer items-center justify-center"
                  >
                    <ArrowLeft size={15} />
                  </button>
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#E3C180]">
                    Checkout
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="hidden items-center gap-1.5 text-xs font-medium text-[#7FD1B2] sm:inline-flex">
                    <ShieldCheck size={14} />
                    Secure
                  </span>
                  <button
                    type="button"
                    onClick={handleFinish}
                    aria-label="Close checkout"
                    className="slr-btn-glass flex h-9 w-9 cursor-pointer items-center justify-center"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {step < 4 && (
                <div className="mx-auto mt-5 flex max-w-lg items-center justify-between gap-2">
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
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              {step === 4 ? (
                /* === STEP 4: BOOKING READY — DIRECT WHATSAPP SEND === */
                <div className="mx-auto max-w-2xl text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#9AF7C0]/55 bg-[#163623] text-[#5EF097] shadow-[0_0_32px_rgba(37,211,102,0.28)]">
                    <Check size={28} strokeWidth={2.4} />
                  </span>
                  <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B]">
                    Booking Ready · Ref {confirmedRef}
                  </p>
                  <h2 className="slr-gold-text mt-2 font-display text-3xl font-semibold sm:text-4xl">
                    Send on WhatsApp to Confirm
                  </h2>
                  <p className="mx-auto mt-2 max-w-lg text-sm text-[#C9B9A3]">
                    Your order summary is saved and pre-formatted. Tap the glossy green button below to open WhatsApp directly with our concierge.
                  </p>

                  <pre className="mt-6 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#C9A25B]/25 bg-[#0F0A07] p-5 text-left font-sans text-xs leading-relaxed text-[#E5D8C5]">
                    {confirmedMsg}
                  </pre>

                  <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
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

                  <button
                    type="button"
                    onClick={handleFinish}
                    className="mt-6 cursor-pointer text-xs font-medium text-[#9E8E7B] underline-offset-4 hover:text-[#E3C180] hover:underline"
                  >
                    Done &amp; return to storefront
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                  {/* Left: Active Step Panel */}
                  <div className="lg:col-span-7">
                    {step === 1 && (
                      <div className="rounded-3xl border border-[#C9A25B]/22 bg-[#1D140E] p-6">
                        <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                          Review your order
                        </h2>
                        <p className="mt-1 text-xs text-[#B8A896]">
                          Check your bottles and quantities before adding delivery details.
                        </p>

                        {items.length === 0 ? (
                          <div className="my-8 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09] p-8 text-center">
                            <p className="text-sm text-[#C9B9A3]">
                              Your order list is empty.
                            </p>
                          </div>
                        ) : (
                          <div className="mt-5 space-y-3.5">
                            {items.map((item) => (
                              <div
                                key={item.key}
                                className="flex flex-col gap-3 rounded-2xl border border-[#C9A25B]/18 bg-[#130D09] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex items-center gap-3.5">
                                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#C9A25B]/20 bg-[#1A120C]">
                                    {item.imageUrl ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.name}
                                        referrerPolicy="no-referrer"
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-full items-center justify-center text-[10px] font-semibold text-[#C9A25B]">
                                        SLR
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <h3 className="font-display text-sm font-medium text-[#F5EFE6]">
                                      {item.name}
                                    </h3>
                                    <p className="mt-0.5 text-[11px] text-[#9E8E7B]">
                                      {item.brand} · {item.packLabel} ({item.volume})
                                    </p>
                                    <p className="mt-1 text-sm font-semibold tabular-nums text-[#E3C180]">
                                      {formatINR(item.unitPrice * item.quantity)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-2.5 sm:justify-end">
                                  <div className="inline-flex items-center rounded-full border border-[#C9A25B]/28 bg-[#1A120C] px-1 py-0.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateQty(item.key, item.quantity - 1)
                                      }
                                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E16]"
                                    >
                                      <Minus size={12} />
                                    </button>
                                    <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateQty(item.key, item.quantity + 1)
                                      }
                                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1E16]"
                                    >
                                      <Plus size={12} />
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => onRemoveItem(item.key)}
                                    className="slr-btn-glass inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 text-[11px] text-[#E5D8C5] hover:text-[#F4B4BF]"
                                  >
                                    <Trash2 size={12} />
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#C9A25B]/16 bg-[#130D09]/80 px-4 py-3 text-xs text-[#C9B9A3]">
                          <Truck size={15} className="shrink-0 text-[#C9A25B]" />
                          <span>
                            Express delivery or boutique pickup confirmed directly on WhatsApp.
                          </span>
                        </div>

                        {formError && (
                          <p className="mt-3 text-xs text-[#F4B4BF]">{formError}</p>
                        )}

                        <button
                          type="button"
                          onClick={handleContinueToDetails}
                          className="slr-btn-gold mt-6 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 px-7 py-3 text-sm font-semibold tracking-[0.06em]"
                        >
                          Continue to details
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="rounded-3xl border border-[#C9A25B]/22 bg-[#1D140E] p-6">
                        <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                          Delivery details
                        </h2>
                        <p className="mt-1 text-xs text-[#B8A896]">
                          Where and when should we deliver your order?
                        </p>

                        <div className="mt-5 space-y-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                                Full Name *
                              </label>
                              <input
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Your name"
                                className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-sm text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                                Mobile Number *
                              </label>
                              <div className="flex overflow-hidden rounded-xl border border-[#C9A25B]/28 bg-[#130D09] focus-within:border-[#E3C180]">
                                <span className="flex items-center border-r border-[#C9A25B]/20 bg-[#1A120C] px-3 text-xs font-semibold text-[#E3C180]">
                                  +91
                                </span>
                                <input
                                  type="tel"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="10 digit mobile number"
                                  className="w-full bg-transparent px-3.5 py-3 text-sm tabular-nums text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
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
                              type="date"
                              value={eventDate}
                              onChange={(e) => setEventDate(e.target.value)}
                              className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-sm text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                              City / Boutique Area
                            </label>
                            <select
                              value={area}
                              onChange={(e) => setArea(e.target.value)}
                              className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-sm text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none"
                            >
                              {areas.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                              Full Address *
                            </label>
                            <textarea
                              rows={3}
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="House / flat no, road / street, area, landmark, PIN code"
                              className="w-full resize-none rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-sm text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                            />
                          </div>
                        </div>

                        {formError && (
                          <p className="mt-3 text-xs text-[#F4B4BF]">{formError}</p>
                        )}

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="slr-btn-glass min-h-[48px] cursor-pointer px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={handleContinueToPayment}
                            className="slr-btn-gold inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 px-7 py-3 text-sm font-semibold tracking-[0.06em]"
                          >
                            Continue to payment
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-4">
                        {/* Payment Options */}
                        <div className="rounded-3xl border border-[#C9A25B]/22 bg-[#1D140E] p-6">
                          <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                            Payment
                          </h2>
                          <p className="mt-1 text-xs text-[#B8A896]">
                            Choose how you want to pay when confirming your order.
                          </p>

                          <div className="mt-4 space-y-3">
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
                                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                    paymentMode === 'cod'
                                      ? 'bg-[#C9A25B] text-[#130D09]'
                                      : 'bg-[#1F1610] text-[#C9A25B]'
                                  }`}
                                >
                                  <Banknote size={19} />
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-[#F5EFE6]">
                                    Cash on delivery
                                  </p>
                                  <p className="text-xs text-[#B8A896]">
                                    Pay when your order arrives
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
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
                                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                    paymentMode === 'upi'
                                      ? 'bg-[#C9A25B] text-[#130D09]'
                                      : 'bg-[#1F1610] text-[#C9A25B]'
                                  }`}
                                >
                                  <Smartphone size={19} />
                                </span>
                                <div>
                                  <p className="text-sm font-semibold text-[#F5EFE6]">
                                    Pay online (UPI)
                                  </p>
                                  <p className="text-xs text-[#B8A896]">
                                    Receive the QR on WhatsApp to scan &amp; pay
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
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
                        </div>

                        {/* Delivering To Recap */}
                        <div className="rounded-3xl border border-[#C9A25B]/22 bg-[#1D140E] p-5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                              Delivering To
                            </p>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#E3C180] hover:text-[#F5EFE6]"
                            >
                              <Pencil size={12} />
                              Edit
                            </button>
                          </div>
                          <p className="mt-2 text-sm font-semibold text-[#F5EFE6]">
                            {customerName} · +91 {phone.replace(/[^\d]/g, '').slice(-10)}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#C9B9A3]">
                            {address}
                          </p>
                          <p className="mt-1.5 text-xs text-[#B8A896]">
                            Event date:{' '}
                            <span className="font-medium text-[#E3C180]">
                              {formatReadableDate(eventDate)}
                            </span>
                          </p>
                        </div>

                        {/* Collapsible Terms */}
                        <div className="rounded-2xl border border-[#C9A25B]/20 bg-[#1D140E]">
                          <button
                            type="button"
                            onClick={() => setTermsOpen((v) => !v)}
                            className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left text-xs font-semibold text-[#E5D8C5]"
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
                            <div className="border-t border-[#C9A25B]/15 px-5 py-3.5 text-xs leading-relaxed text-[#B8A896]">
                              Valid legal drinking age ID is required upon delivery or pickup. State taxes and delivery charges (if applicable) are confirmed on WhatsApp prior to dispatch.
                            </div>
                          )}
                        </div>

                        {/* Action Bar */}
                        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="slr-btn-glass min-h-[50px] cursor-pointer px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em]"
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
                      </div>
                    )}
                  </div>

                  {/* Right: Persistent Order Summary Card */}
                  <div className="lg:col-span-5">
                    <div className="sticky top-0 rounded-3xl border border-[#C9A25B]/25 bg-[#1D140E] p-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                        Order Summary
                      </p>

                      <div className="mt-4 space-y-3 border-b border-[#C9A25B]/16 pb-4">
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
                          Total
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
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
