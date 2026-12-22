import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import {
  CATALOG,
  ContactSettings,
  DEFAULT_CONTACT,
  DEFAULT_HERO,
  HeroSettings,
  PageRoute,
  STORES,
  SpiritCategory,
  SpiritProduct,
  StoreLocation,
} from './data/catalog';
import { CartItem } from './lib/cart';
import { fetchStorefrontData } from './lib/dataService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AgeGate } from './components/AgeGate';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import {
  AboutView,
  ContactView,
  PortfolioView,
} from './components/PortfolioAboutViews';
import { BottleModal } from './components/BottleModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { WhatsAppFab } from './components/WhatsAppFab';
import { CookieBanner, CookieConsentChoice } from './components/CookieBanner';

const CollectionsView = lazy(() =>
  import('./components/CollectionsView').then((m) => ({ default: m.CollectionsView }))
);
const StoreLocatorView = lazy(() =>
  import('./components/StoreLocatorView').then((m) => ({ default: m.StoreLocatorView }))
);
const AdminStudio = lazy(() =>
  import('./components/AdminStudio').then((m) => ({ default: m.AdminStudio }))
);
const LegalView = lazy(() =>
  import('./components/LegalViews').then((m) => ({ default: m.LegalView }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-[#130D09] px-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C9A25B]/25 border-t-[#E3C180]" />
        <p className="font-serif text-xs tracking-[0.28em] text-[#C9A25B] uppercase">
          Loading Cellar
        </p>
      </div>
    </div>
  );
}

const AGE_KEY = 'slr_spirits_age_verified';
const CART_KEY = 'slr_spirits_cart_v1';
const COOKIE_KEY = 'slr_spirits_cookie_consent';

function pathToRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '/collections') return 'collections';
  if (clean === '/locations' || clean === '/store-locator') return 'locations';
  if (clean === '/portfolio' || clean === '/events') return 'portfolio';
  if (clean === '/about') return 'about';
  if (clean === '/contact') return 'contact';
  if (clean === '/privacy-policy' || clean === '/privacy') return 'privacy-policy';
  if (clean === '/cookie-policy' || clean === '/cookies') return 'cookie-policy';
  if (clean === '/terms' || clean === '/terms-and-conditions') return 'terms';
  if (clean === '/disclaimer') return 'disclaimer';
  if (clean === '/responsible-drinking') return 'responsible-drinking';
  return 'home';
}

function routeToPath(route: PageRoute): string {
  return route === 'home' ? '/' : `/${route}`;
}

const PAGE_SEO: Record<
  PageRoute,
  { title: string; description: string; label: string; noindex?: boolean }
> = {
  home: {
    title: 'SLR Spirits — Luxury Wines, Single Malts & Fine Spirits',
    description:
      'Discover rare single malts, grand cru Bordeaux wines, vintage Champagnes, artisanal gins, and collector decanters across India at SLR Spirits.',
    label: 'Home',
  },
  collections: {
    title: 'Curated Cellar Collections | SLR Spirits',
    description:
      'Browse our complete cellar of fine wines, aged single malts, vintage Champagnes, XO cognacs, gins, and tequilas with instant WhatsApp ordering.',
    label: 'Collections',
  },
  locations: {
    title: 'Store Locator & Flagship Cellars | SLR Spirits',
    description:
      'Find SLR Spirits flagship cellars and boutique wine galleries across Gurugram, New Delhi, Faridabad, Sonipat, and Mumbai with directions and hours.',
    label: 'Store Locator',
  },
  portfolio: {
    title: 'House Portfolio & Tasting Events | SLR Spirits',
    description:
      'Explore the SLR Spirits signature portfolio, rare collector releases, and upcoming private wine dinners and whisky tasting masterclasses.',
    label: 'Portfolio',
  },
  about: {
    title: 'About the House of SLR Spirits | Heritage & Craft',
    description:
      'Learn how SLR Spirits curates authentic grand cru wines, rare single malts, and luxury spirits across flagship galleries with personal concierge care.',
    label: 'About Us',
  },
  contact: {
    title: 'Contact Concierge & Private Orders | SLR Spirits',
    description:
      'Reach the SLR Spirits concierge desk for bottle availability, event gifting, bulk cellar orders, and WhatsApp assistance across India.',
    label: 'Contact',
  },
  'privacy-policy': {
    title: 'Privacy Policy & Data Protection | SLR Spirits',
    description:
      'Read how SLR Spirits collects, uses, safeguards, and respects your personal data when browsing our luxury wine and spirits storefront.',
    label: 'Privacy Policy',
  },
  'cookie-policy': {
    title: 'Cookie Policy & Preferences | SLR Spirits',
    description:
      'Learn how SLR Spirits uses essential and preference cookies to remember your cellar bag, age verification, and browsing settings.',
    label: 'Cookie Policy',
  },
  terms: {
    title: 'Terms & Conditions of Service | SLR Spirits',
    description:
      'Review the terms, legal drinking age rules, pricing disclaimer, and reservation policies governing orders and inquiries on SLR Spirits.',
    label: 'Terms & Conditions',
  },
  disclaimer: {
    title: 'Website & Pricing Disclaimer | SLR Spirits',
    description:
      'Important disclaimer regarding indicative state pricing, vintage availability, imagery, and legal drinking age compliance on SLR Spirits.',
    label: 'Disclaimer',
  },
  'responsible-drinking': {
    title: 'Responsible Drinking Charter | SLR Spirits',
    description:
      'SLR Spirits promotes mindful enjoyment, strict legal drinking age verification, and safe hospitality across every gallery and private event.',
    label: 'Responsible Drinking',
  },
  admin: {
    title: 'Admin Studio | SLR Spirits',
    description: 'Private management console for SLR Spirits.',
    label: 'Admin',
    noindex: true,
  },
};

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function toAbsoluteUrl(url: string, origin: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    pathToRoute(window.location.pathname)
  );
  const [verified, setVerified] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [products, setProducts] = useState<SpiritProduct[]>(CATALOG);
  const [stores, setStores] = useState<StoreLocation[]>(STORES);
  const [hero, setHero] = useState<HeroSettings>(DEFAULT_HERO);
  const [contact, setContact] = useState<ContactSettings>(DEFAULT_CONTACT);
  const [usingCloudProducts, setUsingCloudProducts] = useState(false);

  const [selectedBottle, setSelectedBottle] = useState<SpiritProduct | null>(null);
  const [focusedStoreId, setFocusedStoreId] = useState<string | null>(null);
  const [collectionsCategory, setCollectionsCategory] = useState<SpiritCategory>('ALL');

  // Persistent multi-product Cart & 3-Step Booking Checkout
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutDirectItems, setCheckoutDirectItems] = useState<CartItem[] | null>(
    null
  );
  const [cartToast, setCartToast] = useState<string | null>(null);
  const [cookieChoice, setCookieChoice] = useState<CookieConsentChoice>(() => {
    try {
      const saved = localStorage.getItem(COOKIE_KEY);
      if (saved === 'accepted' || saved === 'essential') return saved;
      return null;
    } catch {
      return null;
    }
  });
  const [cookieBannerVisible, setCookieBannerVisible] = useState<boolean>(false);

  useEffect(() => {
    if (verified && !cookieChoice) {
      const t = window.setTimeout(() => setCookieBannerVisible(true), 650);
      return () => window.clearTimeout(t);
    }
  }, [verified, cookieChoice]);

  const handleCookieChoose = (choice: 'accepted' | 'essential') => {
    setCookieChoice(choice);
    setCookieBannerVisible(false);
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // ignore storage error
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage error
    }
  }, [cart]);

  const refreshStorefront = useCallback(async () => {
    const data = await fetchStorefrontData();
    setProducts(data.products);
    setStores(data.stores);
    setHero(data.hero);
    setContact(data.contact);
    setUsingCloudProducts(data.usingCloudProducts);
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(pathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic per-route SEO meta, canonical URL, and robots directive
  useEffect(() => {
    const meta = PAGE_SEO[currentPage] ?? PAGE_SEO.home;
    const origin = window.location.origin;
    const pathname = routeToPath(currentPage);
    const canonicalUrl = `${origin}${pathname}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', { name: 'description' }, meta.description);
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      meta.noindex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, meta.title);
    upsertMeta(
      'meta[property="og:description"]',
      { property: 'og:description' },
      meta.description
    );
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, meta.title);
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      meta.description
    );
    upsertCanonical(canonicalUrl);
  }, [currentPage]);

  // Dynamic JSON-LD structured data for BreadcrumbList and live Product catalog
  useEffect(() => {
    const scriptId = 'slr-dynamic-jsonld';
    const existing = document.getElementById(scriptId);

    if (currentPage === 'admin') {
      existing?.remove();
      return;
    }

    const origin = window.location.origin;
    const meta = PAGE_SEO[currentPage] ?? PAGE_SEO.home;
    const currentUrl = `${origin}${routeToPath(currentPage)}`;

    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    if (currentPage !== 'home') {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.label,
        item: currentUrl,
      });
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ];

    if (
      products.length > 0 &&
      (currentPage === 'home' || currentPage === 'collections' || currentPage === 'portfolio')
    ) {
      graph.push({
        '@type': 'ItemList',
        name: 'SLR Spirits Fine Wine & Spirits Collection',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 24).map((product, index) => {
          const img = product.primaryImage || product.imageUrl;
          return {
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Product',
              name: product.name,
              brand: {
                '@type': 'Brand',
                name: product.brand,
              },
              category: product.category,
              description: product.description,
              ...(img ? { image: toAbsoluteUrl(img, origin) } : {}),
              offers: {
                '@type': 'Offer',
                url: `${origin}/collections`,
                priceCurrency: 'INR',
                price: product.price,
                availability:
                  product.inStock === false
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
              },
            },
          };
        }),
      });
    }

    if (stores.length > 0 && (currentPage === 'home' || currentPage === 'locations')) {
      graph.push(
        ...stores.map((store) => ({
          '@type': 'LiquorStore',
          name: store.name,
          telephone: store.phone,
          url: `${origin}/locations`,
          address: {
            '@type': 'PostalAddress',
            streetAddress: store.address,
            addressLocality: store.city,
            addressRegion: store.state,
            addressCountry: 'IN',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: store.lat,
            longitude: store.lng,
          },
        }))
      );
    }

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [currentPage, products, stores]);

  const showToast = (msg: string) => {
    setCartToast(msg);
    window.setTimeout(() => {
      setCartToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleAddToCart = (incoming: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === incoming.key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: Math.min(24, copy[idx].quantity + incoming.quantity),
          eventDate: incoming.eventDate || copy[idx].eventDate,
        };
        return copy;
      }
      return [...prev, incoming];
    });
    showToast(`Added ${incoming.name} to bag`);
  };

  const handleUpdateCartQty = (key: string, nextQty: number) => {
    if (nextQty <= 0) {
      handleRemoveCartItem(key);
      return;
    }
    if (checkoutDirectItems) {
      setCheckoutDirectItems((prev) =>
        prev
          ? prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(24, nextQty) } : i))
          : prev
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(24, nextQty) } : i))
    );
  };

  const handleRemoveCartItem = (key: string) => {
    if (checkoutDirectItems) {
      setCheckoutDirectItems((prev) => (prev ? prev.filter((i) => i.key !== key) : prev));
      return;
    }
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const handleBookNowSingle = (item: CartItem) => {
    // Also add into cart if user wants multi-item flow, OR launch direct checkout including this item cleanly
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === item.key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: Math.min(24, Math.max(copy[idx].quantity, item.quantity)),
          eventDate: item.eventDate || copy[idx].eventDate,
        };
        return copy;
      }
      return [...prev, item];
    });
    setCheckoutDirectItems(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleProceedCartCheckout = () => {
    setCheckoutDirectItems(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleVerified = () => {
    setVerified(true);
    try {
      sessionStorage.setItem(AGE_KEY, 'true');
    } catch {
      // Ignore storage error
    }
  };

  const handleNavigate = (page: PageRoute) => {
    const targetPath = routeToPath(page);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPage(page);
    if (page !== 'locations') {
      setFocusedStoreId(null);
    }
    if (page !== 'collections') {
      setCollectionsCategory('ALL');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseCategory = (category: SpiritCategory) => {
    setCollectionsCategory(category);
    if (window.location.pathname !== '/collections') {
      window.history.pushState({}, '', '/collections');
    }
    setCurrentPage('collections');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocateStore = (storeId: string) => {
    setFocusedStoreId(storeId);
    if (window.location.pathname !== '/locations') {
      window.history.pushState({}, '', '/locations');
    }
    setCurrentPage('locations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentPage === 'admin') {
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<RouteLoadingFallback />}>
            <AdminStudio
              products={products}
              stores={stores}
              hero={hero}
              contact={contact}
              usingCloudProducts={usingCloudProducts}
              onRefreshStorefront={refreshStorefront}
              onExitAdmin={() => handleNavigate('home')}
            />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeCheckoutItems = checkoutDirectItems ?? cart;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#130D09] text-[#F5EFE6]">
          <AnimatePresence>
            {!verified && <AgeGate onVerified={handleVerified} />}
          </AnimatePresence>

          <Header
            currentPage={currentPage}
            cartCount={totalCartCount}
            onOpenCart={() => setCartOpen(true)}
            onNavigate={handleNavigate}
          />

          <main>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {currentPage === 'home' && (
                  <HomeView
                    hero={hero}
                    products={products}
                    stores={stores}
                    onNavigate={handleNavigate}
                    onBrowseCategory={handleBrowseCategory}
                    onSelectBottle={setSelectedBottle}
                    onLocateStore={handleLocateStore}
                    onAddToCart={handleAddToCart}
                    onBookNow={handleBookNowSingle}
                  />
                )}
                {currentPage === 'collections' && (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <CollectionsView
                      products={products}
                      initialCategory={collectionsCategory}
                      onSelectBottle={setSelectedBottle}
                      onAddToCart={handleAddToCart}
                      onBookNow={handleBookNowSingle}
                    />
                  </Suspense>
                )}
                {currentPage === 'locations' && (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <StoreLocatorView
                      stores={stores}
                      contact={contact}
                      initialStoreId={focusedStoreId}
                    />
                  </Suspense>
                )}
                {currentPage === 'portfolio' && (
                  <PortfolioView
                    products={products}
                    onSelectBottle={setSelectedBottle}
                    onNavigate={handleNavigate}
                  />
                )}
                {currentPage === 'about' && (
                  <AboutView
                    storeCount={stores.length}
                    productCount={products.length}
                    onNavigate={handleNavigate}
                  />
                )}
                {currentPage === 'contact' && <ContactView contact={contact} />}
                {(currentPage === 'privacy-policy' ||
                  currentPage === 'cookie-policy' ||
                  currentPage === 'terms' ||
                  currentPage === 'disclaimer' ||
                  currentPage === 'responsible-drinking') && (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <LegalView
                      page={currentPage}
                      contact={contact}
                      onNavigate={handleNavigate}
                      onOpenCookiePreferences={() => setCookieBannerVisible(true)}
                    />
                  </Suspense>
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer
            contact={contact}
            onNavigate={handleNavigate}
            onOpenCookiePreferences={() => setCookieBannerVisible(true)}
          />

          {/* Floating glossy circular WhatsApp Enquire button */}
          <WhatsAppFab contact={contact} />

          {/* Cookie Consent Banner */}
          <CookieBanner
            visible={cookieBannerVisible}
            onChoose={handleCookieChoose}
            onClose={() => setCookieBannerVisible(false)}
            onNavigate={handleNavigate}
          />

          {/* Product Details Modal (Sizes, Add to Cart, Book Now) */}
          <BottleModal
            product={selectedBottle}
            onClose={() => setSelectedBottle(null)}
            onAddToCart={handleAddToCart}
            onBookNow={handleBookNowSingle}
          />

          {/* Slide-over Multi-Product Cellar Bag */}
          <CartDrawer
            open={cartOpen}
            items={cart}
            onClose={() => setCartOpen(false)}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={() => setCart([])}
            onProceedToCheckout={handleProceedCartCheckout}
          />

          {/* 3-Step Review -> Details -> Pay & Send on WhatsApp Modal */}
          <CheckoutModal
            open={checkoutOpen}
            items={activeCheckoutItems}
            contact={contact}
            stores={stores}
            initialEventDate={activeCheckoutItems.find((i) => i.eventDate)?.eventDate}
            onClose={() => {
              setCheckoutOpen(false);
              setCheckoutDirectItems(null);
            }}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onCompleteClearCart={() => {
              if (!checkoutDirectItems) setCart([]);
            }}
          />

          {/* Subtle glossy add-to-bag toast */}
          <AnimatePresence>
            {cartToast && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#C9A25B]/55 bg-[#1D140E]/95 px-5 py-2.5 text-xs font-semibold text-[#F5EFE6] shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-md"
              >
                <Check size={14} className="text-[#5EF097]" />
                <span>{cartToast}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCartToast(null);
                    setCartOpen(true);
                  }}
                  className="ml-1 cursor-pointer text-[#E3C180] underline underline-offset-4 hover:text-[#F5EFE6]"
                >
                  View Bag
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
