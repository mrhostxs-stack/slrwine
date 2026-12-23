import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ASSETS, ContactSettings, PageRoute } from '../data/catalog';
import { buildWhatsAppLink } from '../lib/cart';
import { BrandCrest } from './BrandCrest';

interface FooterProps {
  contact: ContactSettings;
  onNavigate: (page: PageRoute) => void;
  onOpenCookiePreferences: () => void;
}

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

  const whatsappHref = buildWhatsAppLink(
    contact,
    'Hello SLR Spirits! I would like to connect with your concierge desk.'
  );

  return (
    <footer className="relative overflow-hidden border-t border-[#C9A25B]/25 bg-[#0F0A07] text-[#E5D8C5]">
      {/* Ornamental antique gold crest divider */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-4 px-5 pt-12 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C9A25B]/40" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C9A25B]">
          House of SLR Spirits
        </span>
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C9A25B]/40" />
      </div>

      {/* Main Footer Columns */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pb-8 pt-12 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* House identity */}
          <div className="md:col-span-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="inline-flex items-center gap-3.5 text-left"
            >
              <span className="inline-flex drop-shadow-[0_6px_18px_rgba(201,162,91,0.3)]">
                <BrandCrest size={56} />
              </span>
              <div>
                <p className="font-display text-xl font-semibold tracking-[0.14em] text-[#F5EFE6]">
                  SLR Spirits
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.28em] text-[#C9A25B]">
                  {contact.domain}
                </p>
              </div>
            </a>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#B8A896]">
              India’s curated destination for rare single malts, grand cru Bordeaux wines, vintage Champagnes, and artisanal spirits presented across flagship cellars.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="slr-btn-whatsapp mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-[0.04em]"
            >
              <MessageCircle size={15} />
              WhatsApp Concierge
            </a>
          </div>

          {/* House Navigation (crawlable <a> links) */}
          <nav aria-label="Footer navigation" className="md:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
              The House
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C9B9A3]">
              {(
                [
                  ['home', '/', 'Home'],
                  ['collections', '/collections', 'Collections'],
                  ['locations', '/locations', 'Store Locator'],
                  ['portfolio', '/portfolio', 'Portfolio'],
                  ['about', '/about', 'About Us'],
                  ['account', '/account', 'My Account'],
                  ['contact', '/contact', 'Concierge'],
                ] as [PageRoute, string, string][]
              ).map(([route, href, label]) => (
                <li key={route}>
                  <a
                    href={href}
                    onClick={(e) => handleLinkClick(e, route)}
                    className="transition-colors hover:text-[#E3C180]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Policies & Compliance (crawlable <a> links) */}
          <nav aria-label="Policies and legal" className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
              Policies &amp; Care
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C9B9A3]">
              {(
                [
                  ['privacy-policy', '/privacy-policy', 'Privacy Policy'],
                  ['cookie-policy', '/cookie-policy', 'Cookie Policy'],
                  ['terms', '/terms', 'Terms & Conditions'],
                  ['disclaimer', '/disclaimer', 'Disclaimer'],
                  ['responsible-drinking', '/responsible-drinking', 'Responsible Drinking'],
                ] as [PageRoute, string, string][]
              ).map(([route, href, label]) => (
                <li key={route}>
                  <a
                    href={href}
                    onClick={(e) => handleLinkClick(e, route)}
                    className="transition-colors hover:text-[#E3C180]"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenCookiePreferences}
                  className="cursor-pointer text-[#E3C180] underline underline-offset-4 transition-colors hover:text-[#F5EFE6]"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </nav>

          {/* Live Contact Details */}
          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
              Concierge Desk
            </p>
            <div className="mt-4 space-y-3 text-sm text-[#C9B9A3]">
              <a
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="flex items-start gap-2.5 transition-colors hover:text-[#E3C180]"
              >
                <Phone size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span className="tabular-nums">{contact.phone}</span>
              </a>
              <a
                href={`mailto:${contact.email}`}
                className="flex min-w-0 items-start gap-2.5 transition-colors hover:text-[#E3C180]"
              >
                <Mail size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span className="break-all">{contact.email}</span>
              </a>
              <p className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-[#C9A25B]" />
                <span>{contact.headquarters}</span>
              </p>
              <p className="pt-1 text-xs uppercase tracking-[0.14em] text-[#8F7E6C]">
                {contact.hours}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* === Full Uncropped Panoramic Jewel-Tone Glass Bottle Lineup === */}
      <div className="relative w-full overflow-hidden bg-[#0F0A07] pt-2">
        {/* Subtle champagne & ruby backlighting radiating through the glass */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-60 opacity-60 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 82%, rgba(201,162,91,0.26) 0%, rgba(126,20,39,0.22) 52%, transparent 82%)',
          }}
        />

        <div className="relative mx-auto w-full max-w-[1720px] px-2 sm:px-6">
          <img
            src={ASSETS.footerBottleLineup}
            alt="Full lineup of nine luxury bottles at SLR Spirits: dry gin, Bordeaux red wine, vintage Champagne, rosé wine, 18 year single malt Scotch, blanc de blancs, XO Cognac, Vintage Port, and absinthe on a dark glass shelf"
            referrerPolicy="no-referrer"
            className="mx-auto block h-auto w-full max-w-[1560px] object-contain object-bottom"
          />
          {/* Gentle side & top vignette melting the black studio edge cleanly into #0F0A07 */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #0F0A07 0%, transparent 18%, transparent 94%, #0F0A07 100%), linear-gradient(90deg, #0F0A07 0%, transparent 8%, transparent 92%, #0F0A07 100%)',
            }}
          />
        </div>

        {/* Glossy illuminated glass shelf bar directly beneath bottle reflections */}
        <div className="relative h-[2px] w-full bg-gradient-to-r from-transparent via-[#F0D7A2]/80 to-transparent shadow-[0_0_22px_rgba(240,215,162,0.55)]" />
      </div>

      {/* === Warm Frosted Ivory Legal Bar (Zero Admin Link Exposed) === */}
      <div className="relative z-10 border-t border-[#C9A25B]/30 bg-gradient-to-b from-[#FAF5EE] to-[#EDE2D0] text-[#1F1713]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-4 pb-20 pt-4 text-xs sm:flex-row sm:items-center sm:px-6 sm:pb-4 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
          <p className="font-medium text-[#3B2E26]">
            © {new Date().getFullYear()} SLR Spirits ({contact.domain}). All rights reserved. Enjoy responsibly · 21+ only.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium text-[#3B2E26]">
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, 'terms')}
              className="transition-colors hover:text-[#7F192B]"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => handleLinkClick(e, 'privacy-policy')}
              className="transition-colors hover:text-[#7F192B]"
            >
              Privacy Policy
            </a>
            <a
              href="/cookie-policy"
              onClick={(e) => handleLinkClick(e, 'cookie-policy')}
              className="transition-colors hover:text-[#7F192B]"
            >
              Cookies
            </a>
            <a
              href="/disclaimer"
              onClick={(e) => handleLinkClick(e, 'disclaimer')}
              className="transition-colors hover:text-[#7F192B]"
            >
              Disclaimer
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
