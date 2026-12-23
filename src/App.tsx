import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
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
  UserProfile,
  WishlistItem,
} from './data/catalog';
import { CartItem } from './lib/cart';
import { auth, googleProvider } from './lib/firebase';
import {
  addWishlistItem,
  ensureUserProfile,
  fetchStorefrontData,
  fetchUserProfile,
  fetchWishlistForUser,
  removeWishlistItem,
} from './lib/dataService';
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
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { CookieBanner, CookieConsentChoice } from './components/CookieBanner';

const CollectionsView = lazy(() =>
  import('./components/CollectionsView').then((m) => ({ default: m.CollectionsView }))
);
const ProductDetailView = lazy(() =>
  import('./components/ProductDetailView').then((m) => ({
    default: m.ProductDetailView,
  }))
);
const CheckoutView = lazy(() =>
  import('./components/CheckoutView').then((m) => ({ default: m.CheckoutView }))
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
const AccountView = lazy(() =>
  import('./components/AccountView').then((m) => ({ default: m.AccountView }))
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

function parseLocation(pathname: string): { page: PageRoute; productId: string | null } {
  const clean = pathname.replace(/\/+$/, '');
  const lower = clean.toLowerCase();
  if (lower.startsWith('/product/')) {
    const rawId = clean.slice('/product/'.length).trim();
    if (rawId) {
      try {
        return { page: 'product', productId: decodeURIComponent(rawId) };
      } catch {
        return { page: 'product', productId: rawId };
      }
    }
    return { page: 'collections', productId: null };
  }
  if (lower === '/admin' || lower.startsWith('/admin/')) {
    return { page: 'admin', productId: null };
  }
  if (lower === '/account' || lower === '/profile') {
    return { page: 'account', productId: null };
  }
  if (lower === '/checkout') return { page: 'checkout', productId: null };
  if (lower === '/collections') return { page: 'collections', productId: null };
  if (lower === '/locations' || lower === '/store-locator') {
    return { page: 'locations', productId: null };
  }
  if (lower === '/portfolio' || lower === '/events') {
    return { page: 'portfolio', productId: null };
  }
  if (lower === '/about') return { page: 'about', productId: null };
  if (lower === '/contact') return { page: 'contact', productId: null };
  if (lower === '/privacy-policy' || lower === '/privacy') {
    return { page: 'privacy-policy', productId: null };
  }
  if (lower === '/cookie-policy' || lower === '/cookies') {
    return { page: 'cookie-policy', productId: null };
  }
  if (lower === '/terms' || lower === '/terms-and-conditions') {
    return { page: 'terms', productId: null };
  }
  if (lower === '/disclaimer') return { page: 'disclaimer', productId: null };
  if (lower === '/responsible-drinking') {
    return { page: 'responsible-drinking', productId: null };
  }
  return { page: 'home', productId: null };
}

function routeToPath(route: PageRoute, productId?: string | null): string {
  if (route === 'home') return '/';
  if (route === 'product' && productId) return `/product/${encodeURIComponent(productId)}`;
  return `/${route}`;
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
  product: {
    title: 'Fine Bottle Details | SLR Spirits',
    description:
      'Explore tasting notes, pack sizes, provenance, and instant WhatsApp ordering for luxury wines and spirits at SLR Spirits.',
    label: 'Bottle',
  },
  checkout: {
    title: 'Checkout | SLR Spirits',
    description: 'Complete your bottle booking securely on SLR Spirits.',
    label: 'Checkout',
    noindex: true,
  },
  account: {
    title: 'My Account | SLR Spirits',
    description: 'Manage your delivery profile, saved wishlist bottles, and booking history on SLR Spirits.',
    label: 'My Account',
    noindex: true,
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
  const [initialLoc] = useState(() => parseLocation(window.location.pathname));
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialLoc.page);
  const [activeProductId, setActiveProductId] = useState<string | null>(
    initialLoc.productId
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

  const [focusedStoreId, setFocusedStoreId] = useState<string | null>(null);
  const [collectionsCategory, setCollectionsCategory] = useState<SpiritCategory>('ALL');

  const activeProduct =
    currentPage === 'product' && activeProductId
      ? products.find((p) => p.id === activeProductId) ?? null
      : null;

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
  const [checkoutReturn, setCheckoutReturn] = useState<{
    page: PageRoute;
    productId: string | null;
  }>({ page: 'collections', productId: null });
  const [checkoutDirectItems, setCheckoutDirectItems] = useState<CartItem[] | null>(
    null
  );
  const [cartToast, setCartToast] = useState<{
    text: string;
    actionLabel: string;
    action: () => void;
  } | null>(null);

  // Global client authentication, saved profile & wishlist
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  const wishlistIds = useMemo(
    () => new Set(wishlist.map((w) => w.productId)),
    [wishlist]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setCurrentUser(u);
      setAuthReady(true);
      if (u) {
        const [profile, items] = await Promise.all([
          fetchUserProfile(u.uid),
          fetchWishlistForUser(u.uid),
        ]);
        setUserProfile(profile);
        setWishlist(items);
      } else {
        setUserProfile(null);
        setWishlist([]);
      }
    });
    return unsub;
  }, []);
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
      const next = parseLocation(window.location.pathname);
      setCurrentPage(next.page);
      setActiveProductId(next.productId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic per-route SEO meta, canonical URL, and robots directive
  useEffect(() => {
    const baseMeta = PAGE_SEO[currentPage] ?? PAGE_SEO.home;
    const origin = window.location.origin;
    const pathname = routeToPath(currentPage, activeProductId);
    const canonicalUrl = `${origin}${pathname}`;

    const title =
      currentPage === 'product' && activeProduct
        ? `${activeProduct.name} | SLR Spirits`
        : baseMeta.title;
    const description =
      currentPage === 'product' && activeProduct
        ? `${activeProduct.name} (${activeProduct.volume}, ${activeProduct.abv} ABV) by ${activeProduct.brand}. ${activeProduct.description}`.slice(
            0,
            160
          )
        : baseMeta.description;
    const ogImg =
      currentPage === 'product' && activeProduct
        ? activeProduct.primaryImage || activeProduct.imageUrl
        : undefined;

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description' }, description);
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      baseMeta.noindex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    if (ogImg) {
      upsertMeta(
        'meta[property="og:image"]',
        { property: 'og:image' },
        toAbsoluteUrl(ogImg, origin)
      );
      upsertMeta(
        'meta[name="twitter:image"]',
        { name: 'twitter:image' },
        toAbsoluteUrl(ogImg, origin)
      );
    }
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
    upsertCanonical(canonicalUrl);
  }, [currentPage, activeProductId, activeProduct]);

  // Dynamic JSON-LD structured data for BreadcrumbList and live Product catalog
  useEffect(() => {
    const scriptId = 'slr-dynamic-jsonld';
    const existing = document.getElementById(scriptId);

    if (currentPage === 'admin' || currentPage === 'account') {
      existing?.remove();
      return;
    }

    const origin = window.location.origin;
    const meta = PAGE_SEO[currentPage] ?? PAGE_SEO.home;
    const currentUrl = `${origin}${routeToPath(currentPage, activeProductId)}`;

    const breadcrumbItems = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    if (currentPage === 'product' && activeProduct) {
      breadcrumbItems.push(
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Collections',
          item: `${origin}/collections`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: activeProduct.name,
          item: currentUrl,
        }
      );
    } else if (currentPage !== 'home') {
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

    if (currentPage === 'product' && activeProduct) {
      const img = activeProduct.primaryImage || activeProduct.imageUrl;
      graph.push({
        '@type': 'Product',
        name: activeProduct.name,
        brand: {
          '@type': 'Brand',
          name: activeProduct.brand,
        },
        category: activeProduct.category,
        description: activeProduct.description,
        ...(img ? { image: toAbsoluteUrl(img, origin) } : {}),
        offers: {
          '@type': 'Offer',
          url: currentUrl,
          priceCurrency: 'INR',
          price: activeProduct.price,
          availability:
            activeProduct.inStock === false
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
        },
      });
    } else if (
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
                url: `${origin}/product/${encodeURIComponent(product.id)}`,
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
  }, [currentPage, activeProductId, activeProduct, products, stores]);

  const showToast = (text: string, actionLabel = 'View Bag', action?: () => void) => {
    const payload = {
      text,
      actionLabel,
      action: action || (() => setCartOpen(true)),
    };
    setCartToast(payload);
    window.setTimeout(() => {
      setCartToast((curr) => (curr === payload ? null : curr));
    }, 2800);
  };

  const handleClientGoogleSignIn = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const profile = await ensureUserProfile(cred.user);
    setUserProfile(profile);
    const items = await fetchWishlistForUser(cred.user.uid);
    setWishlist(items);
    showToast(`Signed in as ${profile.displayName || cred.user.email}`, 'My Account', () => {
      handleNavigate('account');
    });
  };

  const handleRemoveWishlist = async (productId: string) => {
    if (!currentUser) return;
    setWishlist((prev) => prev.filter((w) => w.productId !== productId));
    try {
      await removeWishlistItem(currentUser.uid, productId);
      showToast('Removed from wishlist', 'View', () => handleNavigate('account'));
    } catch {
      const refreshed = await fetchWishlistForUser(currentUser.uid);
      setWishlist(refreshed);
    }
  };

  const handleToggleWishlist = async (product: SpiritProduct) => {
    if (!currentUser) {
      showToast('Sign in with Google to save favorites', 'Sign in', () => {
        handleNavigate('account');
      });
      return;
    }
    if (wishlistIds.has(product.id)) {
      await handleRemoveWishlist(product.id);
      return;
    }
    const optimistic: WishlistItem = {
      productId: product.id,
      brand: product.brand,
      name: product.name,
      volume: product.volume,
      price: product.price,
      imageUrl: product.imageUrl || product.primaryImage,
      addedAt: 'Just now',
    };
    setWishlist((prev) => [optimistic, ...prev]);
    try {
      const saved = await addWishlistItem(currentUser, product);
      setWishlist((prev) => [
        saved,
        ...prev.filter((w) => w.productId !== saved.productId),
      ]);
      showToast(`Saved ${product.name} to wishlist`, 'Wishlist', () => {
        handleNavigate('account');
      });
    } catch {
      setWishlist((prev) => prev.filter((w) => w.productId !== product.id));
    }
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

  const goToCheckout = () => {
    setCheckoutReturn({
      page: currentPage === 'checkout' ? 'collections' : currentPage,
      productId: activeProductId,
    });
    setCheckoutDirectItems(null);
    setCartOpen(false);
    if (window.location.pathname !== '/checkout') {
      window.history.pushState({}, '', '/checkout');
    }
    setCurrentPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNowSingle = (item: CartItem) => {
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
    goToCheckout();
  };

  const handleProceedCartCheckout = () => {
    goToCheckout();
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
    if (page !== 'product') {
      setActiveProductId(null);
    }
    if (page !== 'locations') {
      setFocusedStoreId(null);
    }
    if (page !== 'collections') {
      setCollectionsCategory('ALL');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (product: SpiritProduct) => {
    const targetPath = routeToPath('product', product.id);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setActiveProductId(product.id);
    setCurrentPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseCategory = (category: SpiritCategory) => {
    setCollectionsCategory(category);
    setActiveProductId(null);
    if (window.location.pathname !== '/collections') {
      window.history.pushState({}, '', '/collections');
    }
    setCurrentPage('collections');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocateStore = (storeId: string) => {
    setFocusedStoreId(storeId);
    setActiveProductId(null);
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
              onOpenAccount={() => handleNavigate('account')}
            />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const activeCheckoutItems = checkoutDirectItems ?? cart;

  if (currentPage === 'checkout') {
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<RouteLoadingFallback />}>
            <CheckoutView
              items={activeCheckoutItems}
              contact={contact}
              stores={stores}
              initialEventDate={activeCheckoutItems.find((i) => i.eventDate)?.eventDate}
              currentUser={currentUser}
              userProfile={userProfile}
              onGoogleSignIn={handleClientGoogleSignIn}
              onBack={() => {
                setCheckoutDirectItems(null);
                if (checkoutReturn.page === 'product' && checkoutReturn.productId) {
                  const targetPath = routeToPath('product', checkoutReturn.productId);
                  if (window.location.pathname !== targetPath) {
                    window.history.pushState({}, '', targetPath);
                  }
                  setActiveProductId(checkoutReturn.productId);
                  setCurrentPage('product');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  handleNavigate(checkoutReturn.page);
                }
              }}
              onNavigate={(page) => {
                setCheckoutDirectItems(null);
                handleNavigate(page);
              }}
              onUpdateQty={handleUpdateCartQty}
              onRemoveItem={handleRemoveCartItem}
              onCompleteClearCart={() => {
                if (!checkoutDirectItems) setCart([]);
              }}
            />
          </Suspense>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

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
            userName={userProfile?.displayName || currentUser?.displayName || null}
            userEmail={currentUser?.email || null}
            userPhoto={currentUser?.photoURL || null}
            onOpenCart={() => setCartOpen(true)}
            onNavigate={handleNavigate}
          />

          <main>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage === 'product' ? `product-${activeProductId}` : currentPage}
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
                    onSelectBottle={handleOpenProduct}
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
                      wishlistIds={wishlistIds}
                      onToggleWishlist={(p) => void handleToggleWishlist(p)}
                      onSelectBottle={handleOpenProduct}
                      onAddToCart={handleAddToCart}
                      onBookNow={handleBookNowSingle}
                    />
                  </Suspense>
                )}
                {currentPage === 'product' && (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <ProductDetailView
                      product={activeProduct}
                      allProducts={products}
                      contact={contact}
                      isWishlisted={Boolean(activeProduct && wishlistIds.has(activeProduct.id))}
                      onToggleWishlist={(p) => void handleToggleWishlist(p)}
                      onNavigate={handleNavigate}
                      onBrowseCategory={handleBrowseCategory}
                      onSelectBottle={handleOpenProduct}
                      onAddToCart={handleAddToCart}
                      onBookNow={handleBookNowSingle}
                    />
                  </Suspense>
                )}
                {currentPage === 'account' && (
                  <Suspense fallback={<RouteLoadingFallback />}>
                    <AccountView
                      currentUser={currentUser}
                      authReady={authReady}
                      userProfile={userProfile}
                      wishlist={wishlist}
                      products={products}
                      stores={stores}
                      onGoogleSignIn={handleClientGoogleSignIn}
                      onProfileUpdated={setUserProfile}
                      onRemoveWishlist={handleRemoveWishlist}
                      onAddToCart={handleAddToCart}
                      onSelectBottle={handleOpenProduct}
                      onNavigate={handleNavigate}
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
                    onSelectBottle={handleOpenProduct}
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
          <WhatsAppFab contact={contact} liftOnMobile={currentPage === 'product'} />

          {/* Cookie Consent Banner */}
          <CookieBanner
            visible={cookieBannerVisible}
            onChoose={handleCookieChoose}
            onClose={() => setCookieBannerVisible(false)}
            onNavigate={handleNavigate}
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
                <span>{cartToast.text}</span>
                <button
                  type="button"
                  onClick={() => {
                    const fn = cartToast.action;
                    setCartToast(null);
                    fn();
                  }}
                  className="ml-1 cursor-pointer text-[#E3C180] underline underline-offset-4 hover:text-[#F5EFE6]"
                >
                  {cartToast.actionLabel}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
