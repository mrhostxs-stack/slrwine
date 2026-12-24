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
  { id: 'blog', href: '/blog', label: 'Blog' },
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
        scrolled || mobileOpen
          ? 'border-b border-[#C9A25B]/25 bg-[#130D09]/95 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          : 'border-b border-transparent bg-gradient-to-b from-[#130D09]/92 via-[#130D09]/60 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3.5 sm:h-20 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        {/* Zone 1: Bespoke heritage crest & wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap text-left focus:outline-none sm:gap-3"
        >
          <span className="inline-flex shrink-0 drop-shadow-[0_4px_12px_rgba(201,162,91,0.28)] sm:hidden">
            <BrandCrest size={34} />
          </span>
          <span className="hidden shrink-0 drop-shadow-[0_4px_14px_rgba(201,162,91,0.28)] sm:inline-flex">
            <BrandCrest size={46} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-semibold tracking-[0.09em] text-[#F5EFE6] sm:text-[18px] sm:tracking-[0.14em]">
              SLR Spirits
            </span>
            <span className="mt-0.5 text-[7.5px] font-medium uppercase tracking-[0.24em] text-[#C9A25B] sm:mt-1 sm:text-[9px] sm:tracking-[0.32em]">
              Fine Cellar
            </span>
          </div>
        </a>

        {/* Zone 2: Crawlable primary navigation links */}
        <nav className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.id || (item.id === 'blog' && currentPage === 'blog-post');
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
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <a
            href="/account"
            onClick={(e) => handleLinkClick(e, 'account')}
            aria-label={userEmail ? 'Open my account' : 'Sign in or manage account'}
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full transition-all sm:h-10 sm:w-10 ${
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
              <UserIcon size={15} className="sm:h-4 sm:w-4" />
            )}
          </a>

          <div className="relative inline-flex shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cellar bag (${cartCount} items)`}
              className="slr-btn-glass flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center sm:h-10 sm:w-10"
            >
              <ShoppingBag size={15} className="sm:h-4 sm:w-4" />
            </button>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.55, opacity: 0.7 }}
                animate={{ scale: [1.22, 0.96, 1], opacity: 1 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden="true"
                className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-[#F0D7A2]/80 bg-gradient-to-b from-[#C72D46] to-[#7F1426] px-1 text-[9px] font-bold leading-none tabular-nums text-[#FFF9F2] shadow-[0_3px_10px_rgba(0,0,0,0.65)] sm:h-5 sm:min-w-[20px] sm:text-[10px]"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </motion.span>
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
            className="slr-btn-glass inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center sm:h-10 sm:w-10 lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down glass drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[#C9A25B]/25 bg-[#0F0A07]/98 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9E8E7B]">
                Navigate
              </p>
              {NAV_ITEMS.map((item) => {
                const active =
                  currentPage === item.id || (item.id === 'blog' && currentPage === 'blog-post');
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    className={`flex min-h-[48px] items-center justify-between border-b border-[#C9A25B]/12 font-display text-sm uppercase tracking-[0.14em] transition-colors ${
                      active ? 'text-[#E3C180]' : 'text-[#E5D8C5]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="h-1.5 w-1.5 rotate-45 bg-[#E3C180]" aria-hidden="true" />}
                  </a>
                );
              })}
              <a
                href="/account"
                onClick={(e) => handleLinkClick(e, 'account')}
                className={`flex min-h-[48px] items-center justify-between border-b border-[#C9A25B]/12 font-display text-sm uppercase tracking-[0.14em] transition-colors ${
                  currentPage === 'account' ? 'text-[#E3C180]' : 'text-[#E5D8C5]'
                }`}
              >
                <span>{userEmail ? 'My Account' : 'Sign In / Account'}</span>
                {currentPage === 'account' && (
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#E3C180]" aria-hidden="true" />
                )}
              </a>
              <a
                href="/contact"
                onClick={(e) => handleLinkClick(e, 'contact')}
                className="slr-btn-gold mt-5 flex min-h-[48px] items-center justify-center px-5 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em]"
              >
                Contact Concierge
              </a>
              <p className="mt-4 text-center text-[10px] uppercase tracking-[0.22em] text-[#8F7E6C]">
                SLR Spirits · 21+ Only
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
