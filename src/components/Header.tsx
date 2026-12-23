import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { PageRoute } from '../data/catalog';
import { BrandCrest } from './BrandCrest';

interface HeaderProps {
  currentPage: PageRoute;
  cartCount: number;
  userName?: string | null;
  userEmail?: string | null;
  userPhoto?: string | null;
  onOpenCart: () => void;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { id: PageRoute; href: string; label: string }[] = [
  { id: 'home', href: '/', label: 'Home' },
  { id: 'collections', href: '/collections', label: 'Collections' },
  { id: 'locations', href: '/locations', label: 'Store Locator' },
  { id: 'portfolio', href: '/portfolio', label: 'Portfolio' },
  { id: 'about', href: '/about', label: 'About' },
];

export function Header({
  currentPage,
  cartCount,
  userName,
  userEmail,
  userPhoto,
  onOpenCart,
  onNavigate,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PageRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#C9A25B]/25 bg-[#130D09]/92 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          : 'border-b border-transparent bg-gradient-to-b from-[#130D09]/90 via-[#130D09]/55 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        {/* Zone 1: Bespoke heritage crest & wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left focus:outline-none sm:gap-3"
        >
          <span className="inline-flex drop-shadow-[0_4px_12px_rgba(201,162,91,0.28)] sm:hidden">
            <BrandCrest size={36} />
          </span>
          <span className="hidden drop-shadow-[0_4px_14px_rgba(201,162,91,0.28)] sm:inline-flex">
            <BrandCrest size={46} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-base font-semibold tracking-[0.12em] text-[#F5EFE6] sm:text-[18px] sm:tracking-[0.14em]">
              SLR Spirits
            </span>
            <span className="mt-1 text-[8px] font-medium uppercase tracking-[0.28em] text-[#C9A25B] sm:text-[9px] sm:tracking-[0.32em]">
              Fine Cellar
            </span>
          </div>
        </a>

        {/* Zone 2: Crawlable primary navigation links */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#E3C180]' : 'text-[#E5D8C5]/85 hover:text-[#F5EFE6]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="slr-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#C9A25B]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Circular glossy Account button + Bag button (unclipped badge) + Contact pill + mobile trigger */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          <a
            href="/account"
            onClick={(e) => handleLinkClick(e, 'account')}
            aria-label={userEmail ? 'Open my account' : 'Sign in or manage account'}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full transition-all ${
              currentPage === 'account'
                ? 'slr-btn-gold'
                : 'slr-btn-glass'
            }`}
          >
            {userPhoto ? (
              <img
                src={userPhoto}
                alt={userName || 'Account'}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover"
              />
            ) : userName ? (
              <span className="text-[11px] font-bold uppercase tracking-wide">
                {userName.trim().slice(0, 1)}
              </span>
            ) : (
              <UserIcon size={16} />
            )}
          </a>

          <div className="relative inline-flex shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cellar bag (${cartCount} items)`}
              className="slr-btn-glass flex h-10 w-10 cursor-pointer items-center justify-center shrink-0"
            >
              <ShoppingBag size={16} />
            </button>
            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#F0D7A2]/80 bg-gradient-to-b from-[#C72D46] to-[#7F1426] px-1 text-[10px] font-bold leading-none tabular-nums text-[#FFF9F2] shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </div>

          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className={`hidden px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap shrink-0 lg:inline-flex ${
              currentPage === 'contact' ? 'slr-btn-gold' : 'slr-btn-glass'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="slr-btn-glass inline-flex h-10 w-10 cursor-pointer items-center justify-center lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[#C9A25B]/25 bg-[#130D09]/98 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-5">
              {NAV_ITEMS.map((item) => {
                const active = currentPage === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    className={`border-b border-[#C9A25B]/12 py-3 text-left text-xs font-medium uppercase tracking-[0.18em] ${
                      active ? 'text-[#E3C180]' : 'text-[#E5D8C5]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="/account"
                onClick={(e) => handleLinkClick(e, 'account')}
                className={`border-b border-[#C9A25B]/12 py-3 text-left text-xs font-medium uppercase tracking-[0.18em] ${
                  currentPage === 'account' ? 'text-[#E3C180]' : 'text-[#E5D8C5]'
                }`}
              >
                {userEmail ? 'My Account' : 'Sign In / Account'}
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, 'contact')}
                className="slr-btn-gold mt-4 px-5 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Contact Concierge
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
