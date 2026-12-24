import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Calendar,
  Check,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Wine,
} from 'lucide-react';
import {
  ASSETS,
  ContactSettings,
  PRIVATE_EVENTS,
  PageRoute,
  SpiritProduct,
  formatINR,
} from '../data/catalog';
import { BottleArtwork } from './BottleArtwork';

/* === PORTFOLIO & PRIVATE TASTINGS === */
interface PortfolioViewProps {
  products: SpiritProduct[];
  onSelectBottle: (product: SpiritProduct) => void;
  onNavigate: (page: PageRoute) => void;
}

const RSVP_STORAGE_KEY = 'slr_spirits_event_rsvps';

export function PortfolioView({
  products,
  onSelectBottle,
  onNavigate,
}: PortfolioViewProps) {
  const [rsvps, setRsvps] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RSVP_STORAGE_KEY);
      if (saved) setRsvps(JSON.parse(saved));
    } catch {
      // ignore storage error
    }
  }, []);

  const toggleRsvp = (eventId: string) => {
    setRsvps((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      try {
        localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage error
      }
      return next;
    });
  };

  const collectorBottles = products.filter((p) => p.limited).slice(0, 6);
  const displayList =
    collectorBottles.length > 0 ? collectorBottles : products.slice(0, 6);

  return (
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,8rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C9A25B]">
            Rare Allocations &amp; Private Salons
          </p>
          <h1 className="slr-gold-text mt-3 font-display text-[clamp(1.9rem,4vw,3.85rem)] font-semibold uppercase tracking-[0.05em]">
            Our Portfolio
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C9B9A3]">
            Collector decanters, library Bordeaux vintages, and invitation-only cellar tastings hosted across our flagship salons.
          </p>
        </motion.div>

        {/* Highlighted Vault Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-16 sm:gap-7 md:grid-cols-2 lg:grid-cols-3">
          {displayList.map((product, idx) => {
            const photo = product.imageUrl || product.primaryImage;
            return (
              <motion.button
                key={product.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.3), ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                onClick={() => onSelectBottle(product)}
                className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/22 bg-[#1A120C] text-left transition-colors hover:border-[#C9A25B]/65"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#140E0A]">
                  {photo ? (
                    <img
                      src={photo}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6">
                      <BottleArtwork product={product} />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A120C] via-transparent to-transparent opacity-55" />
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                    {product.brand}
                  </p>
                  <h2 className="mt-2 font-display text-xl font-medium text-[#F5EFE6] group-hover:text-[#E3C180]">
                    {product.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#B8A896]">
                    {product.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#C9A25B]/15 pt-3 text-xs tabular-nums">
                    <span className="text-[#8F7E6C]">{product.origin}</span>
                    <span className="font-semibold text-[#E3C180]">
                      {formatINR(product.price)}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Private Tasting Events Calendar */}
        <section className="mt-16 border-t border-[#C9A25B]/20 pt-14 sm:mt-24 sm:pt-20">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#B83B4E]">
                Private Calendar
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold uppercase tracking-[0.04em] text-[#F5EFE6] sm:text-4xl">
                Upcoming Cellar Evenings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="cursor-pointer border-b border-[#C9A25B] pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#E3C180] hover:text-[#F5EFE6]"
            >
              Inquire for Private Events
            </button>
          </div>

          <div className="mt-10 divide-y divide-[#C9A25B]/18 border-y border-[#C9A25B]/22">
            {PRIVATE_EVENTS.map((ev, idx) => {
              const booked = rsvps.includes(ev.id);
              return (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.48, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col justify-between gap-5 py-6 sm:gap-6 sm:py-8 md:flex-row md:items-center"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em]">
                      <span className="inline-flex items-center gap-1.5 text-[#E3C180]">
                        <Calendar size={12} />
                        {ev.date}
                      </span>
                      <span className="text-[#6E5C49]">·</span>
                      <span className="text-[#C9A25B]">{ev.category}</span>
                      <span className="text-[#6E5C49]">·</span>
                      <span className="text-[#B8A896]">{ev.city}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-medium text-[#F5EFE6]">
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C9B9A3]">
                      {ev.summary}
                    </p>
                    <p className="mt-2 text-xs text-[#8F7E6C]">
                      Venue: {ev.venue} ·{' '}
                      <span className="tabular-nums text-[#E3C180]">
                        {ev.seatsLeft} seats remaining
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRsvp(ev.id)}
                    className={`inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] sm:w-auto ${
                      booked ? 'slr-btn-glass text-[#E3C180]' : 'slr-btn-gold'
                    }`}
                  >
                    {booked ? (
                      <>
                        <Check size={14} />
                        Seat Requested
                      </>
                    ) : (
                      'Request Invite'
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

/* === ABOUT VIEW === */
interface AboutViewProps {
  storeCount: number;
  productCount: number;
  onNavigate: (page: PageRoute) => void;
}

export function AboutView({
  storeCount,
  productCount,
  onNavigate,
}: AboutViewProps) {
  const pillars = [
    {
      icon: <ShieldCheck size={20} />,
      title: 'Verified Provenance',
      body: 'Every grand cru vintage and allocated malt is sourced through authorized importers with temperature-tracked chain of custody.',
    },
    {
      icon: <Wine size={20} />,
      title: 'Sommelier Curation',
      body: 'Our cellar specialists taste hundreds of releases annually to champion timeless classics beside rare independent bottlings.',
    },
    {
      icon: <Sparkles size={20} />,
      title: 'Architectural Galleries',
      body: 'Walnut vaults, brass lighting, and private tasting lounges transform bottle discovery into a calm, sensory occasion.',
    },
    {
      icon: <Award size={20} />,
      title: 'Private Gifting & Events',
      body: 'Bespoke presentation cases, wedding cellar planning, and corporate allocations guided end to end by our concierge desk.',
    },
  ];

  return (
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,8rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#B83B4E]">
              Heritage &amp; Philosophy
            </p>
            <h1 className="slr-gold-text mt-3 font-display text-[clamp(1.9rem,4vw,3.85rem)] font-semibold uppercase leading-[1.12] tracking-[0.04em]">
              The House of SLR Spirits
            </h1>
            <p className="mt-6 text-sm leading-relaxed text-[#C9B9A3] sm:text-base">
              Built for collectors, hosts, and curious palates, SLR Spirits elevates retail wine and spirits into a dark-wood gallery experience. Across our flagship destinations in Delhi NCR and Mumbai, every shelf is curated with restraint, authenticity, and deep respect for craft.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('collections')}
                className="slr-btn-gold min-h-[46px] cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={() => onNavigate('locations')}
                className="slr-btn-glass min-h-[46px] cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Visit a Cellar
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-3xl border border-[#C9A25B]/28 bg-[#0F0A07] lg:col-span-6"
          >
            <img
              src={ASSETS.flagshipStorefront}
              alt="SLR Spirits illuminated luxury storefront at twilight"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover transition-transform duration-1000 ease-out hover:scale-105"
            />
          </motion.div>
        </div>

        {/* Proof Strip */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-y border-[#C9A25B]/22 py-9 text-center sm:mt-20 sm:gap-8 sm:py-12 md:grid-cols-4">
          {[
            [String(productCount) + '+', 'Curated Labels'],
            [String(storeCount), 'Flagship Cellars'],
            ['100%', 'Verified Provenance'],
            ['12°C', 'Climate Vaults'],
          ].map(([value, label], idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="slr-gold-text font-display text-3xl font-semibold tabular-nums sm:text-5xl">
                {value}
              </p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B8A896] sm:text-[11px] sm:tracking-[0.22em]">
                {label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* 4 Pillars */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:mt-20 sm:gap-7 md:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.52, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A25B]/50 sm:p-7"
            >
              <div className="text-[#C9A25B]">{item.icon}</div>
              <h2 className="mt-5 font-display text-xl font-medium text-[#F5EFE6]">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B8A896]">
                {item.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* === CONTACT VIEW === */
interface ContactViewProps {
  contact: ContactSettings;
}

export function ContactView({ contact }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,8rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 xl:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C9A25B]">
            Private Concierge
          </p>
          <h1 className="slr-gold-text mt-3 font-display text-[clamp(1.9rem,4vw,3.85rem)] font-semibold uppercase tracking-[0.05em]">
            Contact Us
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#C9B9A3]">
            Speak with our sommelier desk for rare bottle sourcing, corporate gifting, or private cellar reservations.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Contact Card */}
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.58, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 rounded-2xl border border-[#C9A25B]/25 bg-[#1A120C] p-5 sm:p-8 lg:col-span-5"
          >
            <h2 className="font-display text-2xl font-medium text-[#E3C180]">
              Direct Desk
            </h2>

            <div className="space-y-5 text-sm text-[#E5D8C5]">
              <div className="flex items-start gap-3.5">
                <Phone size={16} className="mt-1 shrink-0 text-[#C9A25B]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F7E6C]">
                    Telephone
                  </p>
                  <p className="mt-1 tabular-nums">{contact.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail size={16} className="mt-1 shrink-0 text-[#C9A25B]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F7E6C]">
                    Email
                  </p>
                  <p className="mt-1">{contact.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin size={16} className="mt-1 shrink-0 text-[#C9A25B]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F7E6C]">
                    Flagship Headquarters
                  </p>
                  <p className="mt-1 leading-relaxed text-[#C9B9A3]">
                    {contact.headquarters}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#C9A25B]/18 pt-5 text-xs uppercase tracking-[0.18em] text-[#C9A25B]">
              {contact.hours}
            </div>
          </motion.div>

          {/* Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.58, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[#C9A25B]/25 bg-[#1A120C] p-5 sm:p-8 lg:col-span-7"
          >
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center border border-[#C9A25B] text-[#E3C180]">
                  <Check size={22} />
                </div>
                <h2 className="mt-5 font-display text-2xl font-medium text-[#F5EFE6]">
                  Inquiry Received
                </h2>
                <p className="mt-2 max-w-md text-sm text-[#C9B9A3]">
                  Thank you, {name}. Our concierge desk will reach out shortly via {phone || email || 'your contact details'}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setPhone('');
                    setMessage('');
                  }}
                  className="mt-6 cursor-pointer border-b border-[#C9A25B] pb-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E3C180]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                  Send a Message
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base tabular-nums text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                    How may we assist? *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Rare vintage requests, gifting quantities, private tasting dates..."
                    className="w-full resize-none rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] placeholder:text-[#8F7E6C] focus:border-[#E3C180] focus:outline-none sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="slr-btn-gold min-h-[50px] w-full cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em]"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
