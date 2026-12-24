import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ASSETS, ContactSettings, PageRoute } from '../data/catalog';
import { buildWhatsAppLink } from '../lib/cart';
import { BrandCrest } from './BrandCrest';
import { GoldEffervescence } from './CellarAtmosphere';

interface FooterProps {
  contact: ContactSettings;
  onNavigate: (page: PageRoute) => void;
  onOpenCookiePreferences: () => void;
}

const HOUSE_LINKS: [PageRoute, string, string][] = [
  ['home', '/', 'Home'],
  ['collections', '/collections', 'Collections'],
  ['locations', '/locations', 'Store Locator'],
  ['portfolio', '/portfolio', 'Portfolio'],
  ['blog', '/blog', 'Blog'],
  ['about', '/about', 'About Us'],
  ['account', '/account', 'My Account'],
  ['contact', '/contact', 'Concierge'],
];

const POLICY_LINKS: [PageRoute, string, string][] = [
  ['privacy-policy', '/privacy-policy', 'Privacy Policy'],
  ['cookie-policy', '/cookie-policy', 'Cookie Policy'],
  ['terms', '/terms', 'Terms & Conditions'],
  ['disclaimer', '/disclaimer', 'Disclaimer'],
  ['responsible-drinking', '/responsible-drinking', 'Responsible Drinking'],
];

export function Footer({
  contact,
  onNavigate,
  onOpenCookiePreferences,
}: FooterProps) {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    route: PageRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(route);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappHref = buildWhatsAppLink(
    contact,
    'Hello SLR Spirits! I would like to connect with your concierge desk.'
  );

  return (
    <footer className="relative overflow-hidden bg-[#0B0805] text-[#E5D8C5]">
      {/* Delicate gold specular hairline along the top edge */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A25B]/55 to-transparent" />

      {/* Warm cellar ambient glow behind the upper navigation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 62% 52% at 50% 0%, rgba(201,162,91,0.16) 0%, rgba(110,20,35,0.14) 50%, transparent 78%)',
        }}
      />

      {/* Centered Ornamental House Divider */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-12 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <div className="flex items-center justify-center gap-4 sm:gap-5">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A25B]/25 to-[#C9A25B]/60" />
          <span className="hidden h-1.5 w-1.5 rotate-45 border border-[#C9A25B]/65 sm:block" aria-hidden="true" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.38em] text-[#D8B46E]">
            House of SLR Spirits
          </span>
          <span className="hidden h-1.5 w-1.5 rotate-45 border border-[#C9A25B]/65 sm:block" aria-hidden="true" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A25B]/25 to-[#C9A25B]/60" />
        </div>
      </div>

      {/* Private Concierge Header Band */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-[1440px] px-5 pt-10 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]"
      >
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#C9A25B]/16 pb-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-display text-2xl font-medium tracking-[0.04em] text-[#F5EFE6] sm:text-3xl">
              Speak With Our Sommelier Desk
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#B8A896]">
              Request private allocations, wedding &amp; executive gifting, or arrange a bottle hold at our nearest flagship cellar.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="slr-btn-whatsapp inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap px-7 py-2.5 text-xs font-semibold tracking-[0.04em]"
            >
              <MessageCircle size={15} />
              WhatsApp Concierge
            </a>
            <a
              href="/collections"
              onClick={(e) => handleLinkClick(e, 'collections')}
              className="slr-btn-glass inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
            >
              Explore Collection
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </motion.div>

      {/* Main Architectural Columns */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-[1440px] px-5 pb-4 pt-12 sm:px-6 sm:pb-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]"
      >
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-0 lg:divide-x lg:divide-[#C9A25B]/14">
          {/* Column 1: House Identity & Brand Crest Logo */}
          <div className="lg:col-span-4 lg:pr-10">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="group inline-flex items-center gap-4 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E3C180]"
            >
              <span className="inline-flex shrink-0 drop-shadow-[0_8px_22px_rgba(201,162,91,0.38)] transition-transform duration-200 group-hover:scale-105">
                <BrandCrest size={54} />
              </span>
              <div className="flex flex-col leading-none">
                <p className="slr-gold-text font-display text-xl font-semibold tracking-[0.12em] sm:text-2xl sm:tracking-[0.14em]">
                  SLR Spirits
                </p>
                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#C9A25B]">
                  Fine Cellar
                </p>
                <p className="mt-1 text-[10px] tracking-[0.18em] text-[#9E8E7B]">
                  {contact.domain}
                </p>
              </div>
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#C9B9A3]/90">
              India’s curated destination for rare single malts, grand cru Bordeaux wines, vintage Champagnes, and artisanal spirits presented across flagship cellars.
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9E8E7B]">
              <span>Fine Wines</span>
              <span aria-hidden="true" className="text-[#C9A25B]/60">·</span>
              <span>Single Malts</span>
              <span aria-hidden="true" className="text-[#C9A25B]/60">·</span>
              <span>Rare Allocations</span>
            </p>
          </div>

          {/* Column 2: The House Navigation */}
          <nav aria-label="Footer navigation" className="lg:col-span-2 lg:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D8B46E]">
              The House
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C9B9A3]">
              {HOUSE_LINKS.map(([route, href, label]) => (
                <li key={route}>
                  <a
                    href={href}
                    onClick={(e) => handleLinkClick(e, route)}
                    className="group relative inline-flex items-center whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
                  >
                    <span className="h-px w-0 bg-[#E3C180] transition-all duration-200 group-hover:mr-2 group-hover:w-3" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Policies & Care */}
          <nav aria-label="Policies and legal" className="lg:col-span-3 lg:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D8B46E]">
              Policies &amp; Care
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#C9B9A3]">
              {POLICY_LINKS.map(([route, href, label]) => (
                <li key={route}>
                  <a
                    href={href}
                    onClick={(e) => handleLinkClick(e, route)}
                    className="group relative inline-flex items-center whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
                  >
                    <span className="h-px w-0 bg-[#E3C180] transition-all duration-200 group-hover:mr-2 group-hover:w-3" />
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="cursor-pointer whitespace-nowrap text-[#E3C180] underline decoration-[#C9A25B]/45 underline-offset-4 transition-colors duration-200 hover:text-[#F5EFE6] hover:decoration-[#F5EFE6]"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </nav>

          {/* Column 4: Concierge Desk Details */}
          <div className="lg:col-span-3 lg:pl-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D8B46E]">
              Concierge Desk
            </p>
            <div className="mt-5 space-y-3.5 text-sm text-[#C9B9A3]">
              <a
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="flex items-start gap-2.5 transition-colors duration-200 hover:text-[#F0D7A2]"
              >
                <Phone size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span className="tabular-nums">{contact.phone}</span>
              </a>
              <a
                href={`mailto:${contact.email}`}
                className="flex min-w-0 items-start gap-2.5 transition-colors duration-200 hover:text-[#F0D7A2]"
              >
                <Mail size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span className="break-all">{contact.email}</span>
              </a>
              <p className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span className="leading-relaxed">{contact.headquarters}</span>
              </p>
              <div className="border-t border-[#C9A25B]/14 pt-3.5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#9E8E7B]">
                  {contact.hours}
                </p>
                <a
                  href="/locations"
                  onClick={(e) => handleLinkClick(e, 'locations')}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#E3C180] transition-colors duration-200 hover:text-[#F5EFE6]"
                >
                  Find a Flagship Cellar
                  <ArrowRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* === Seamless Panoramic Jewel-Tone Glass Bottle Lineup === */}
      <div className="relative -mt-6 w-full overflow-hidden bg-[#0B0805] sm:-mt-14 lg:-mt-20">
        {/* Warm champagne & ruby gallery glow radiating through the bottles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 opacity-75 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 80%, rgba(227,193,128,0.28) 0%, rgba(140,28,47,0.24) 48%, transparent 82%)',
          }}
        />
        <GoldEffervescence count={6} />

        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-[1720px] px-2 sm:px-6"
        >
          <img
            src={ASSETS.footerBottleLineup}
            alt="Full lineup of nine luxury bottles at SLR Spirits: dry gin, Bordeaux red wine, vintage Champagne, rosé wine, 18 year single malt Scotch, blanc de blancs, XO Cognac, Vintage Port, and absinthe on a dark glass shelf"
            referrerPolicy="no-referrer"
            className="mx-auto block h-auto w-full max-w-[1560px] object-contain object-bottom"
          />
          {/* Seamless top & side fade blending the studio backdrop into #0B0805 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #0B0805 0%, rgba(11,8,5,0.65) 14%, transparent 32%, transparent 94%, #0B0805 100%), linear-gradient(90deg, #0B0805 0%, transparent 7%, transparent 93%, #0B0805 100%)',
            }}
          />
        </motion.div>

        {/* Illuminated antique-gold shelf rail directly beneath the bottle reflections */}
        <div className="relative h-[2px] w-full bg-gradient-to-r from-transparent via-[#F0D7A2]/85 to-transparent shadow-[0_0_26px_rgba(240,215,162,0.58)]" />
      </div>

      {/* === Deep Obsidian Legal Bar (Zero Admin Link Exposed) === */}
      <div className="relative z-10 border-t border-[#C9A25B]/20 bg-[#080604] text-[#B8A896]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3.5 px-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-5 text-center text-xs sm:flex-row sm:items-center sm:px-6 sm:pb-5 sm:text-left lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <p className="leading-relaxed text-[#9E8E7B]">
            <span className="text-[#E5D8C5]">© {new Date().getFullYear()} SLR Spirits</span>
            <span aria-hidden="true" className="mx-2 text-[#C9A25B]/50">·</span>
            <span>{contact.domain}</span>
            <span aria-hidden="true" className="mx-2 text-[#C9A25B]/50">·</span>
            <span>21+ Only · Enjoy Responsibly</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-end">
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, 'terms')}
              className="whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
            >
              Terms
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => handleLinkClick(e, 'privacy-policy')}
              className="whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
            >
              Privacy
            </a>
            <a
              href="/cookie-policy"
              onClick={(e) => handleLinkClick(e, 'cookie-policy')}
              className="whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
            >
              Cookies
            </a>
            <a
              href="/disclaimer"
              onClick={(e) => handleLinkClick(e, 'disclaimer')}
              className="whitespace-nowrap transition-colors duration-200 hover:text-[#F0D7A2]"
            >
              Disclaimer
            </a>
            <span aria-hidden="true" className="hidden h-3 w-px bg-[#C9A25B]/25 sm:inline-block" />
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Scroll back to top"
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-medium text-[#E3C180] transition-colors duration-200 hover:text-[#F5EFE6]"
            >
              Back to Top
              <ArrowUp size={13} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
