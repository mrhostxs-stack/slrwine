import React, { useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Trash2,
  Edit3,
  Upload,
  LogOut,
  ExternalLink,
  Check,
  X,
  Star,
  ArrowLeft,
  ArrowRight,
  Package,
  Image as ImageIcon,
  MapPin,
  Phone,
  ClipboardList,
  Database,
  AlertCircle,
} from 'lucide-react';
import {
  BottleSilhouette,
  CATEGORIES,
  ContactSettings,
  HERO_PRESETS,
  HeroSettings,
  ProductImageItem,
  ReservationRecord,
  SpiritCategory,
  SpiritProduct,
  StoreLocation,
  formatINR,
} from '../data/catalog';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsAdminUser,
  deleteProductById,
  deleteStoreById,
  fetchProductImages,
  fetchReservationsForAdmin,
  saveContactSettings,
  saveHeroSettings,
  saveProductWithImages,
  saveStoreLocation,
  seedStarterData,
  toggleProductStock,
  updateReservationStatus,
} from '../lib/dataService';
import { compressImageFile, isValidImageUrl } from '../lib/imageCompressor';
import { BrandCrest } from './BrandCrest';

interface AdminStudioProps {
  products: SpiritProduct[];
  stores: StoreLocation[];
  hero: HeroSettings;
  contact: ContactSettings;
  usingCloudProducts: boolean;
  onRefreshStorefront: () => Promise<void>;
  onExitAdmin: () => void;
}

type AdminTab = 'products' | 'hero' | 'stores' | 'contact' | 'reservations';

const SILHOUETTES: BottleSilhouette[] = [
  'whisky',
  'decanter',
  'gin',
  'wine',
  'champagne',
  'tequila',
  'vodka',
  'rum',
  'brandy',
  'liqueur',
];

const inputClass =
  'w-full border border-[#C9A25B]/28 bg-[#130D09] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none';
const labelClass =
  'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9A25B]';

export function AdminStudio({
  products,
  stores,
  hero,
  contact,
  usingCloudProducts,
  onRefreshStorefront,
  onExitAdmin,
}: AdminStudioProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Product editor drawer state
  const [productQuery, setProductQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pBrand, setPBrand] = useState('');
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<Exclude<SpiritCategory, 'ALL'>>('WHISKEY');
  const [pVolume, setPVolume] = useState('750ml');
  const [pPrice, setPPrice] = useState('5500');
  const [pAbv, setPAbv] = useState('43.0%');
  const [pOrigin, setPOrigin] = useState('');
  const [pAge, setPAge] = useState('');
  const [pLimited, setPLimited] = useState(false);
  const [pInStock, setPInStock] = useState(true);
  const [pSilhouette, setPSilhouette] = useState<BottleSilhouette>('whisky');
  const [pDesc, setPDesc] = useState('');
  const [pNose, setPNose] = useState('');
  const [pPalate, setPPalate] = useState('');
  const [pFinish, setPFinish] = useState('');
  const [pCities, setPCities] = useState('Gurugram, New Delhi, Mumbai');
  const [pImages, setPImages] = useState<ProductImageItem[]>([]);
  const [pUrlInput, setPUrlInput] = useState('');
  const [uploadingImgs, setUploadingImgs] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Hero editor state
  const [heroForm, setHeroForm] = useState<HeroSettings>(hero);
  const [savingHero, setSavingHero] = useState(false);

  // Store editor state
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sCity, setSCity] = useState('');
  const [sState, setSState] = useState('');
  const [sAddress, setSAddress] = useState('');
  const [sHours, setSHours] = useState('10:00 AM – 11:30 PM');
  const [sPhone, setSPhone] = useState('');
  const [sLat, setSLat] = useState('28.4816');
  const [sLng, setSLng] = useState('77.0956');
  const [sFlagship, setSFlagship] = useState(false);
  const [sDirections, setSDirections] = useState('');
  const [savingStore, setSavingStore] = useState(false);

  // Contact editor state
  const [contactForm, setContactForm] = useState<ContactSettings>(contact);
  const [savingContact, setSavingContact] = useState(false);

  // Reservations state
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loadingRes, setLoadingRes] = useState(false);

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    setHeroForm(hero);
  }, [hero]);

  useEffect(() => {
    setContactForm(contact);
  }, [contact]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const ok = await checkIsAdminUser(u.uid, u.email, u.emailVerified);
        setIsAdmin(ok);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (isAdmin && tab === 'reservations') {
      setLoadingRes(true);
      void fetchReservationsForAdmin()
        .then(setReservations)
        .catch(() => notify('Could not load reservations.', 'err'))
        .finally(() => setLoadingRes(false));
    }
  }, [isAdmin, tab]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const ok = await checkIsAdminUser(
        cred.user.uid,
        cred.user.email,
        cred.user.emailVerified
      );
      setIsAdmin(ok);
      if (!ok) {
        setAuthError(
          `Signed in as ${cred.user.email}, which does not have admin permission.`
        );
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterData();
      await onRefreshStorefront();
      notify('Dark-studio starter catalog, boutiques, hero & contact published to cloud.');
    } catch {
      notify('Failed to seed starter data. Check admin permissions.', 'err');
    } finally {
      setSeeding(false);
    }
  };

  // === PRODUCT HANDLERS ===
  const openNewProduct = () => {
    setEditingProductId(null);
    setPBrand('');
    setPName('');
    setPCategory('WHISKEY');
    setPVolume('750ml');
    setPPrice('5500');
    setPAbv('43.0%');
    setPOrigin('Scotland');
    setPAge('');
    setPLimited(false);
    setPInStock(true);
    setPSilhouette('whisky');
    setPDesc('');
    setPNose('');
    setPPalate('');
    setPFinish('');
    setPCities('Gurugram, New Delhi, Mumbai');
    setPImages([]);
    setPUrlInput('');
    setDrawerOpen(true);
  };

  const openEditProduct = async (product: SpiritProduct) => {
    setEditingProductId(product.id);
    setPBrand(product.brand);
    setPName(product.name);
    setPCategory(product.category);
    setPVolume(product.volume);
    setPPrice(String(product.price));
    setPAbv(product.abv);
    setPOrigin(product.origin);
    setPAge(product.age || '');
    setPLimited(Boolean(product.limited));
    setPInStock(product.inStock !== false);
    setPSilhouette(product.silhouette || 'whisky');
    setPDesc(product.description);
    setPNose(product.tastingNotes.nose);
    setPPalate(product.tastingNotes.palate);
    setPFinish(product.tastingNotes.finish);
    setPCities(product.availableCities.join(', '));
    setPUrlInput('');

    const fallbackUrl = product.imageUrl || product.primaryImage;
    setPImages(
      fallbackUrl
        ? [{ url: fallbackUrl, alt: product.name, position: 0, isPrimary: true }]
        : []
    );
    setDrawerOpen(true);

    const cloudImgs = await fetchProductImages(product.id);
    if (cloudImgs.length > 0) {
      setPImages(cloudImgs);
    }
  };

  const handleMultiFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingImgs(true);
    try {
      const remaining = Math.max(0, 8 - pImages.length);
      const selected = Array.from(files).slice(0, remaining);
      if (selected.length === 0) {
        notify('Maximum 8 images per product.', 'err');
        return;
      }
      const next: ProductImageItem[] = [];
      for (let i = 0; i < selected.length; i++) {
        const file = selected[i];
        if (!file.type.startsWith('image/')) continue;
        const compressed = await compressImageFile(file);
        next.push({
          id: `up-${Date.now()}-${i}`,
          url: compressed,
          alt: pName || file.name,
          position: pImages.length + next.length,
          isPrimary: pImages.length === 0 && next.length === 0,
        });
      }
      if (next.length > 0) {
        setPImages((prev) => [...prev, ...next]);
        notify(`Uploaded ${next.length} optimized photo${next.length > 1 ? 's' : ''}.`);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.', 'err');
    } finally {
      setUploadingImgs(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = pUrlInput.trim();
    if (!isValidImageUrl(trimmed)) {
      notify('Enter a valid https:// or local image URL.', 'err');
      return;
    }
    if (pImages.length >= 8) {
      notify('Maximum 8 images per product.', 'err');
      return;
    }
    setPImages((prev) => [
      ...prev,
      {
        id: `url-${Date.now()}`,
        url: trimmed,
        alt: pName || 'Product photo',
        position: prev.length,
        isPrimary: prev.length === 0,
      },
    ]);
    setPUrlInput('');
  };

  const moveImage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= pImages.length) return;
    setPImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy.map((img, i) => ({ ...img, position: i }));
    });
  };

  const setPrimaryImage = (index: number) => {
    setPImages((prev) =>
      prev.map((img, i) => ({ ...img, isPrimary: i === index }))
    );
  };

  const removeImage = (index: number) => {
    setPImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      if (filtered.length > 0 && !filtered.some((i) => i.isPrimary)) {
        filtered[0] = { ...filtered[0], isPrimary: true };
      }
      return filtered.map((img, i) => ({ ...img, position: i }));
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pBrand.trim().length < 1 || pName.trim().length < 2) {
      notify('Brand and Product Name are required.', 'err');
      return;
    }
    if (pDesc.trim().length < 4) {
      notify('Please add a brief product description.', 'err');
      return;
    }
    const priceNum = Number(pPrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      notify('Please enter a valid price.', 'err');
      return;
    }

    setSavingProduct(true);
    try {
      await saveProductWithImages(
        {
          id: editingProductId || undefined,
          brand: pBrand,
          name: pName,
          category: pCategory,
          volume: pVolume || '750ml',
          price: priceNum,
          abv: pAbv || '40%',
          origin: pOrigin || 'India',
          age: pAge,
          limited: pLimited,
          inStock: pInStock,
          silhouette: pSilhouette,
          description: pDesc,
          nose: pNose,
          palate: pPalate,
          finish: pFinish,
          availableCities: pCities
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
        },
        pImages,
        !editingProductId
      );
      await onRefreshStorefront();
      setDrawerOpen(false);
      notify(editingProductId ? 'Product updated on live storefront.' : 'New product published.');
    } catch {
      notify('Could not save product to cloud database.', 'err');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: SpiritProduct) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      await deleteProductById(product.id);
      await onRefreshStorefront();
      notify(`Deleted "${product.name}".`);
    } catch {
      notify('Could not delete product.', 'err');
    }
  };

  const handleToggleStock = async (product: SpiritProduct) => {
    const next = product.inStock === false;
    try {
      await toggleProductStock(product, next);
      await onRefreshStorefront();
      notify(`${product.name} marked ${next ? 'In Stock' : 'Out of Stock'}.`);
    } catch {
      notify('Could not update stock status.', 'err');
    }
  };

  // === HERO HANDLER ===
  const handleHeroFileUpload = async (file: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1100, 128000);
      setHeroForm((prev) => ({ ...prev, heroImageUrl: compressed }));
      notify('Hero photo uploaded — click Save Hero Banner to publish.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    }
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    try {
      await saveHeroSettings(heroForm);
      await onRefreshStorefront();
      notify('Homepage hero banner published live.');
    } catch {
      notify('Failed to save hero banner.', 'err');
    } finally {
      setSavingHero(false);
    }
  };

  // === STORE HANDLERS ===
  const openNewStore = () => {
    setEditingStoreId(null);
    setSName('');
    setSCity('');
    setSState('Haryana');
    setSAddress('');
    setSHours('10:00 AM – 11:30 PM');
    setSPhone(contact.phone);
    setSLat('28.4816');
    setSLng('77.0956');
    setSFlagship(false);
    setSDirections('https://www.google.com/maps/search/?api=1&query=28.4816,77.0956');
    setStoreModalOpen(true);
  };

  const openEditStore = (store: StoreLocation) => {
    setEditingStoreId(store.id);
    setSName(store.name);
    setSCity(store.city);
    setSState(store.state);
    setSAddress(store.address);
    setSHours(store.hours);
    setSPhone(store.phone);
    setSLat(String(store.lat));
    setSLng(String(store.lng));
    setSFlagship(Boolean(store.flagship));
    setSDirections(store.directionsUrl);
    setStoreModalOpen(true);
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim() || !sCity.trim() || !sAddress.trim()) {
      notify('Store name, city, and address are required.', 'err');
      return;
    }
    setSavingStore(true);
    try {
      const latNum = Number(sLat) || 28.48;
      const lngNum = Number(sLng) || 77.09;
      await saveStoreLocation({
        id: editingStoreId || undefined,
        name: sName,
        city: sCity,
        state: sState || 'India',
        address: sAddress,
        hours: sHours || '10:00 AM – 11:00 PM',
        phone: sPhone || contact.phone,
        lat: latNum,
        lng: lngNum,
        flagship: sFlagship,
        directionsUrl:
          sDirections.trim() ||
          `https://www.google.com/maps/search/?api=1&query=${latNum},${lngNum}`,
      });
      await onRefreshStorefront();
      setStoreModalOpen(false);
      notify(editingStoreId ? 'Boutique updated.' : 'New boutique added to map.');
    } catch {
      notify('Could not save store location.', 'err');
    } finally {
      setSavingStore(false);
    }
  };

  const handleDeleteStore = async (store: StoreLocation) => {
    if (!window.confirm(`Remove "${store.name}" from store locator?`)) return;
    try {
      await deleteStoreById(store.id);
      await onRefreshStorefront();
      notify(`Removed "${store.name}".`);
    } catch {
      notify('Could not delete store.', 'err');
    }
  };

  // === CONTACT HANDLER ===
  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      await saveContactSettings(contactForm);
      await onRefreshStorefront();
      notify('Contact details updated across the entire website.');
    } catch {
      notify('Could not update contact details.', 'err');
    } finally {
      setSavingContact(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'pending' | 'confirmed' | 'cancelled') => {
    try {
      await updateReservationStatus(id, status);
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      notify(`Reservation marked ${status}.`);
    } catch {
      notify('Could not update reservation.', 'err');
    }
  };

  // === AUTH GATE VIEWS ===
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#130D09] text-[#C9B9A3]">
        <p className="text-sm tracking-wide">Loading SLR Admin Studio...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#130D09] px-6 text-[#F5EFE6]">
        <div className="w-full max-w-md border border-[#C9A25B]/35 bg-[#1A120C] p-10 text-center shadow-[0_28px_70px_rgba(0,0,0,0.7)]">
          <div className="mx-auto mb-5 flex justify-center">
            <BrandCrest size={60} />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B]">
            slrspirits.com/admin
          </p>
          <h1 className="slr-gold-text mt-2 font-display text-3xl font-semibold">
            Admin Studio
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#B8A896]">
            Sign in with your authorized Google account to manage products, multi-photo uploads, hero banners, boutiques, and contact details.
          </p>

          {(authError || (user && !isAdmin)) && (
            <div className="mt-5 flex items-start gap-2 border border-[#9E2438]/60 bg-[#2E0E15] p-3.5 text-left text-xs text-[#F4B4BF]">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>
                {authError ||
                  `Account ${user?.email} is not listed as an admin for this storefront.`}
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="min-h-[48px] w-full cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#130D09] transition-colors hover:bg-[#E3C180] disabled:opacity-60"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>

            {user && (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="cursor-pointer border border-[#C9A25B]/35 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5D8C5] hover:border-[#E3C180]"
              >
                Sign Out
              </button>
            )}

            <button
              type="button"
              onClick={onExitAdmin}
              className="mt-2 cursor-pointer text-xs font-medium text-[#B8A896] underline-offset-4 hover:text-[#E3C180] hover:underline"
            >
              Return to Live Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'products', label: 'Products', icon: <Package size={16} /> },
    { id: 'hero', label: 'Hero Banner', icon: <ImageIcon size={16} /> },
    { id: 'stores', label: 'Boutiques', icon: <MapPin size={16} /> },
    { id: 'contact', label: 'Contact Details', icon: <Phone size={16} /> },
    { id: 'reservations', label: 'Hold Requests', icon: <ClipboardList size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-[#130D09] text-[#F5EFE6]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-6 right-6 z-[70] flex items-center gap-2.5 border px-5 py-3.5 text-xs font-semibold shadow-2xl ${
              toast.type === 'ok'
                ? 'border-[#3E8F72]/60 bg-[#12261F] text-[#9BE3C7]'
                : 'border-[#9E2438]/70 bg-[#2E0E15] text-[#F4B4BF]'
            }`}
          >
            {toast.type === 'ok' ? <Check size={15} /> : <AlertCircle size={15} />}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#C9A25B]/25 bg-[#0F0A07]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <BrandCrest size={36} />
            <div>
              <p className="font-display text-base font-semibold leading-none tracking-[0.06em] text-[#F5EFE6]">
                SLR Admin Studio
              </p>
              <p className="mt-1 text-[11px] text-[#B8A896]">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A25B]/45 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#E3C180] transition-colors hover:bg-[#C9A25B] hover:text-[#130D09] whitespace-nowrap"
            >
              <ExternalLink size={13} />
              View Live Site
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B8A896] hover:text-[#E57384] whitespace-nowrap"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Cloud Seed Banner when products aren't seeded yet */}
        {!usingCloudProducts && (
          <div className="mb-8 flex flex-col items-start justify-between gap-4 border border-[#C9A25B]/40 bg-[#1A120C] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Database size={18} className="mt-0.5 shrink-0 text-[#E3C180]" />
              <div>
                <p className="text-sm font-semibold text-[#F5EFE6]">
                  Initialize Your Cloud Catalog
                </p>
                <p className="mt-0.5 text-xs text-[#B8A896]">
                  Your Firestore database is connected and empty. Seed the dark-studio bottles, hero banner, boutiques, and contact info in one click.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60 whitespace-nowrap"
            >
              {seeding ? 'Seeding...' : 'Seed Starter Catalog'}
            </button>
          </div>
        )}

        {/* Tab Bar */}
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-[#C9A25B]/22">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative inline-flex cursor-pointer items-center gap-2 px-4 pb-3.5 pt-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#E3C180]' : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                }`}
              >
                {item.icon}
                {item.label}
                {active && (
                  <motion.span
                    layoutId="slr-admin-tab-line"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A25B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* === TAB: PRODUCTS === */}
        {tab === 'products' && (
          <div>
            <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
              <input
                type="text"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Filter products by brand, title, category..."
                className={`${inputClass} sm:max-w-sm`}
              />
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[#E3C180] bg-[#C9A25B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#130D09] hover:bg-[#E3C180] whitespace-nowrap"
              >
                <Plus size={15} />
                Add Product
              </button>
            </div>

            <div className="mt-6 overflow-x-auto border border-[#C9A25B]/22 bg-[#1A120C]">
              <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#C9A25B]/22 bg-[#201711] text-[11px] uppercase tracking-[0.16em] text-[#C9A25B]">
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Photos</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A25B]/12">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#221912]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-11 shrink-0 overflow-hidden border border-[#C9A25B]/25 bg-[#130D09]">
                            {p.imageUrl || p.primaryImage ? (
                              <img
                                src={p.imageUrl || p.primaryImage}
                                alt={p.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-[#8F7E6C]">
                                {p.category.slice(0, 3)}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-display text-sm font-medium text-[#F5EFE6]">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#9E8E7B]">
                              {p.brand} · {p.volume}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs uppercase tracking-[0.1em] text-[#C9B9A3]">
                        {p.category}
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-[#E3C180]">
                        {formatINR(p.price)}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#B8A896]">
                        {p.imageCount || (p.primaryImage || p.imageUrl ? 1 : 0)}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleStock(p)}
                          className={`cursor-pointer text-xs font-semibold underline-offset-4 hover:underline ${
                            p.inStock === false ? 'text-[#E57384]' : 'text-[#7FD1B2]'
                          }`}
                        >
                          {p.inStock === false ? 'Out of Stock' : 'In Stock'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void openEditProduct(p)}
                            className="cursor-pointer border border-[#C9A25B]/30 p-2 text-[#C9B9A3] hover:border-[#E3C180] hover:text-[#E3C180]"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p)}
                            className="cursor-pointer border border-[#C9A25B]/30 p-2 text-[#C9B9A3] hover:border-[#9E2438] hover:text-[#E57384]"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === TAB: HERO BANNER === */}
        {tab === 'hero' && (
          <form onSubmit={handleSaveHero} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 border border-[#C9A25B]/25 bg-[#1A120C] p-7 lg:col-span-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                  Edit Homepage Hero
                </h2>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeed}
                  className="cursor-pointer border border-[#C9A25B]/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E3C180] hover:bg-[#C9A25B] hover:text-[#130D09] whitespace-nowrap"
                >
                  {seeding ? 'Syncing...' : 'Re-Seed Dark Defaults'}
                </button>
              </div>
              <div>
                <label className={labelClass}>Eyebrow Label</label>
                <input
                  type="text"
                  value={heroForm.eyebrow}
                  onChange={(e) => setHeroForm({ ...heroForm, eyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Headline</label>
                <input
                  type="text"
                  value={heroForm.headline}
                  onChange={(e) => setHeroForm({ ...heroForm, headline: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Subtitle</label>
                <textarea
                  rows={3}
                  value={heroForm.subtitle}
                  onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                  className={`${inputClass} resize-none`}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Primary Button Text</label>
                  <input
                    type="text"
                    value={heroForm.primaryCtaLabel}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, primaryCtaLabel: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Secondary Button Text</label>
                  <input
                    type="text"
                    value={heroForm.secondaryCtaLabel}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, secondaryCtaLabel: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hero Photo URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heroForm.heroImageUrl}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, heroImageUrl: e.target.value })
                    }
                    className={`${inputClass} min-w-0 flex-1`}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A25B]/50 px-4 py-2.5 text-xs font-semibold text-[#E3C180] hover:bg-[#C9A25B] hover:text-[#130D09] whitespace-nowrap">
                    <Upload size={14} />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handleHeroFileUpload(e.target.files?.[0] || null)
                      }
                    />
                  </label>
                </div>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E8E7B]">
                  Dark-Studio Campaign Presets (12)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HERO_PRESETS.map((preset) => {
                    const selected = heroForm.heroImageUrl === preset.url;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setHeroForm({ ...heroForm, heroImageUrl: preset.url })
                        }
                        className={`cursor-pointer border px-2.5 py-1.5 text-[11px] transition-colors ${
                          selected
                            ? 'border-[#E3C180] bg-[#C9A25B] font-semibold text-[#130D09]'
                            : 'border-[#C9A25B]/25 bg-[#130D09] text-[#C9B9A3] hover:border-[#C9A25B] hover:text-[#E3C180]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingHero}
                className="mt-2 cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60"
              >
                {savingHero ? 'Publishing...' : 'Save Hero Banner'}
              </button>
            </div>

            {/* Live Hero Preview */}
            <div className="border border-[#C9A25B]/25 bg-[#0F0A07] p-6 lg:col-span-6">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A25B]">
                Live Preview
              </p>
              <div className="overflow-hidden border border-[#C9A25B]/30 bg-[#130D09] text-center">
                <div className="px-6 pt-8">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
                    {heroForm.eyebrow}
                  </p>
                  <h3 className="slr-gold-text mt-2 font-display text-2xl font-semibold uppercase leading-tight sm:text-3xl">
                    {heroForm.headline}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#C9B9A3]">
                    {heroForm.subtitle}
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <span className="border border-[#E3C180] bg-[#C9A25B] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#130D09]">
                      {heroForm.primaryCtaLabel}
                    </span>
                    <span className="border border-[#C9A25B]/55 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F5EFE6]">
                      {heroForm.secondaryCtaLabel}
                    </span>
                  </div>
                </div>
                <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={heroForm.heroImageUrl}
                    alt="Hero preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="slr-photo-vignette pointer-events-none absolute inset-0" />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* === TAB: STORES === */}
        {tab === 'stores' && (
          <div>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-sm text-[#B8A896]">
                Manage flagship cellars synced directly to the dark-mode Store Locator map.
              </p>
              <button
                type="button"
                onClick={openNewStore}
                className="inline-flex cursor-pointer items-center gap-2 border border-[#E3C180] bg-[#C9A25B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#130D09] hover:bg-[#E3C180] whitespace-nowrap"
              >
                <Plus size={15} />
                Add Boutique
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {stores.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between border border-[#C9A25B]/22 bg-[#1A120C] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                          {s.city}, {s.state}
                          {s.flagship ? ' · Flagship' : ''}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-medium text-[#F5EFE6]">
                          {s.name}
                        </h3>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditStore(s)}
                          className="cursor-pointer border border-[#C9A25B]/30 p-2 text-[#C9B9A3] hover:border-[#E3C180] hover:text-[#E3C180]"
                          aria-label={`Edit ${s.name}`}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteStore(s)}
                          className="cursor-pointer border border-[#C9A25B]/30 p-2 text-[#C9B9A3] hover:border-[#9E2438] hover:text-[#E57384]"
                          aria-label={`Delete ${s.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-[#B8A896]">{s.address}</p>
                    <p className="mt-2 text-xs tabular-nums text-[#E3C180]">
                      {s.hours} · {s.phone}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB: CONTACT DETAILS === */}
        {tab === 'contact' && (
          <form
            onSubmit={handleSaveContact}
            className="max-w-2xl space-y-5 border border-[#C9A25B]/25 bg-[#1A120C] p-8"
          >
            <div>
              <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
                Global Contact Details
              </h2>
              <p className="mt-1 text-sm text-[#B8A896]">
                Updates reflect instantly across the Contact page, Store Locator, and Footer.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Primary Phone</label>
                <input
                  type="text"
                  value={contactForm.phone}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, phone: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>WhatsApp Number</label>
                <input
                  type="text"
                  value={contactForm.whatsapp}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, whatsapp: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Concierge Email</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, email: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Website Domain</label>
                <input
                  type="text"
                  value={contactForm.domain}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, domain: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Headquarters Address</label>
              <input
                type="text"
                value={contactForm.headquarters}
                onChange={(e) =>
                  setContactForm({ ...contactForm, headquarters: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Operating Hours</label>
              <input
                type="text"
                value={contactForm.hours}
                onChange={(e) =>
                  setContactForm({ ...contactForm, hours: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={savingContact}
              className="cursor-pointer border border-[#E3C180] bg-[#C9A25B] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60"
            >
              {savingContact ? 'Saving...' : 'Save Contact Details'}
            </button>
          </form>
        )}

        {/* === TAB: HOLD REQUESTS === */}
        {tab === 'reservations' && (
          <div className="border border-[#C9A25B]/22 bg-[#1A120C]">
            {loadingRes ? (
              <p className="p-10 text-center text-sm text-[#B8A896]">
                Loading pickup hold requests...
              </p>
            ) : reservations.length === 0 ? (
              <p className="p-10 text-center text-sm text-[#B8A896]">
                No pickup hold requests yet. Guest submissions appear here automatically.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#C9A25B]/22 bg-[#201711] text-[11px] uppercase tracking-[0.14em] text-[#C9A25B]">
                      <th className="px-4 py-3 font-semibold">Ref</th>
                      <th className="px-4 py-3 font-semibold">Guest</th>
                      <th className="px-4 py-3 font-semibold">Bottle</th>
                      <th className="px-4 py-3 font-semibold">Boutique</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C9A25B]/12">
                    {reservations.map((r) => (
                      <tr key={r.id || r.reference} className="hover:bg-[#221912]">
                        <td className="px-4 py-3.5 font-semibold tabular-nums text-[#E3C180]">
                          {r.reference}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-[#F5EFE6]">{r.customerName}</p>
                          <p className="text-xs tabular-nums text-[#9E8E7B]">{r.phone}</p>
                        </td>
                        <td className="px-4 py-3.5 text-[#E5D8C5]">
                          {r.productName} × {r.quantity}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#B8A896]">
                          {r.storeName}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={r.status || 'pending'}
                            onChange={(e) =>
                              r.id &&
                              void handleStatusChange(
                                r.id,
                                e.target.value as 'pending' | 'confirmed' | 'cancelled'
                              )
                            }
                            className="cursor-pointer border border-[#C9A25B]/30 bg-[#130D09] px-2.5 py-1.5 text-xs text-[#F5EFE6]"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* === PRODUCT ADD/EDIT SLIDE-OVER DRAWER === */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end"
          >
            <div
              className="absolute inset-0 bg-[#0A0604]/75 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.form
              onSubmit={handleSaveProduct}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[#C9A25B]/35 bg-[#1A120C] p-7 text-[#F5EFE6] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#C9A25B]/22 pb-4">
                <h2 className="font-display text-2xl font-medium text-[#E3C180]">
                  {editingProductId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="cursor-pointer border border-[#C9A25B]/35 p-2 text-[#C9B9A3] hover:border-[#E3C180] hover:text-[#E3C180]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-6 flex-1 space-y-5">
                {/* Multi-Image Uploader */}
                <div className="border border-[#C9A25B]/22 bg-[#130D09] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A25B]">
                        Product Gallery ({pImages.length}/8)
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9E8E7B]">
                        Upload multiple dark-studio photos — automatically compressed for fast cloud sync.
                      </p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#E3C180] bg-[#C9A25B] px-4 py-2 text-xs font-semibold text-[#130D09] hover:bg-[#E3C180] whitespace-nowrap">
                      <Upload size={13} />
                      {uploadingImgs ? 'Uploading...' : 'Upload Files'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          void handleMultiFileUpload(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={pUrlInput}
                      onChange={(e) => setPUrlInput(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="min-w-0 flex-1 border border-[#C9A25B]/28 bg-[#1A120C] px-3 py-2 text-xs text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="cursor-pointer border border-[#C9A25B]/40 bg-[#1A120C] px-4 py-2 text-xs font-semibold text-[#E3C180] hover:border-[#E3C180]"
                    >
                      Add URL
                    </button>
                  </div>

                  {pImages.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {pImages.map((img, idx) => (
                        <div
                          key={img.id || `${img.url}-${idx}`}
                          className={`group relative overflow-hidden border bg-[#1A120C] ${
                            img.isPrimary ? 'border-[#E3C180]' : 'border-[#C9A25B]/25'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt=""
                            className="aspect-[3/4] w-full object-cover"
                          />
                          {img.isPrimary && (
                            <span className="absolute left-1 top-1 bg-[#C9A25B] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[#130D09]">
                              Cover
                            </span>
                          )}
                          <div className="flex items-center justify-between border-t border-[#C9A25B]/20 bg-[#130D09] px-1 py-1">
                            <div className="flex gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveImage(idx, -1)}
                                disabled={idx === 0}
                                className="cursor-pointer p-0.5 text-[#C9B9A3] disabled:opacity-30"
                                aria-label="Move left"
                              >
                                <ArrowLeft size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveImage(idx, 1)}
                                disabled={idx === pImages.length - 1}
                                className="cursor-pointer p-0.5 text-[#C9B9A3] disabled:opacity-30"
                                aria-label="Move right"
                              >
                                <ArrowRight size={12} />
                              </button>
                            </div>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(idx)}
                                className={`cursor-pointer p-0.5 ${
                                  img.isPrimary
                                    ? 'text-[#E3C180]'
                                    : 'text-[#8F7E6C] hover:text-[#E3C180]'
                                }`}
                                aria-label="Set as cover photo"
                              >
                                <Star
                                  size={12}
                                  fill={img.isPrimary ? 'currentColor' : 'none'}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="cursor-pointer p-0.5 text-[#8F7E6C] hover:text-[#E57384]"
                                aria-label="Remove photo"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Core Fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Brand *</label>
                    <input
                      type="text"
                      required
                      value={pBrand}
                      onChange={(e) => setPBrand(e.target.value)}
                      placeholder="Glencairn Distillery"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Product Name *</label>
                    <input
                      type="text"
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Highland Single Malt 18 YO"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={pCategory}
                      onChange={(e) =>
                        setPCategory(e.target.value as Exclude<SpiritCategory, 'ALL'>)
                      }
                      className={inputClass}
                    >
                      {CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Price (INR) *</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Volume</label>
                    <input
                      type="text"
                      value={pVolume}
                      onChange={(e) => setPVolume(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>ABV</label>
                    <input
                      type="text"
                      value={pAbv}
                      onChange={(e) => setPAbv(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Origin</label>
                    <input
                      type="text"
                      value={pOrigin}
                      onChange={(e) => setPOrigin(e.target.value)}
                      placeholder="Highlands, Scotland"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Age / Vintage</label>
                    <input
                      type="text"
                      value={pAge}
                      onChange={(e) => setPAge(e.target.value)}
                      placeholder="18 Years / 2018"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Bottle Fallback</label>
                    <select
                      value={pSilhouette}
                      onChange={(e) =>
                        setPSilhouette(e.target.value as BottleSilhouette)
                      }
                      className={`${inputClass} capitalize`}
                    >
                      {SILHOUETTES.map((sil) => (
                        <option key={sil} value={sil}>
                          {sil}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Describe casks, provenance, and cellar character..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Nose</label>
                    <input
                      type="text"
                      value={pNose}
                      onChange={(e) => setPNose(e.target.value)}
                      className={`${inputClass} text-xs`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Palate</label>
                    <input
                      type="text"
                      value={pPalate}
                      onChange={(e) => setPPalate(e.target.value)}
                      className={`${inputClass} text-xs`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Finish</label>
                    <input
                      type="text"
                      value={pFinish}
                      onChange={(e) => setPFinish(e.target.value)}
                      className={`${inputClass} text-xs`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Available Cities (comma separated)</label>
                  <input
                    type="text"
                    value={pCities}
                    onChange={(e) => setPCities(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap gap-6 pt-1 text-sm text-[#E5D8C5]">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pInStock}
                      onChange={(e) => setPInStock(e.target.checked)}
                      className="accent-[#C9A25B]"
                    />
                    In Stock
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={pLimited}
                      onChange={(e) => setPLimited(e.target.checked)}
                      className="accent-[#C9A25B]"
                    />
                    Rare / Limited Release
                  </label>
                </div>
              </div>

              <div className="mt-7 flex gap-3 border-t border-[#C9A25B]/22 pt-5">
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="flex-1 cursor-pointer border border-[#E3C180] bg-[#C9A25B] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="cursor-pointer border border-[#C9A25B]/35 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#C9B9A3] hover:text-[#F5EFE6]"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === STORE ADD/EDIT MODAL === */}
      <AnimatePresence>
        {storeModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              className="absolute inset-0 bg-[#0A0604]/75 backdrop-blur-xs"
              onClick={() => setStoreModalOpen(false)}
            />
            <motion.form
              onSubmit={handleSaveStore}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative z-10 w-full max-w-lg space-y-4 border border-[#C9A25B]/35 bg-[#1A120C] p-7 text-[#F5EFE6] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#C9A25B]/22 pb-3">
                <h2 className="font-display text-xl font-medium text-[#E3C180]">
                  {editingStoreId ? 'Edit Boutique' : 'Add Boutique'}
                </h2>
                <button
                  type="button"
                  onClick={() => setStoreModalOpen(false)}
                  className="cursor-pointer p-1 text-[#B8A896] hover:text-[#E3C180]"
                >
                  <X size={18} />
                </button>
              </div>

              <input
                type="text"
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder="Boutique Name"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sCity}
                  onChange={(e) => setSCity(e.target.value)}
                  placeholder="City"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={sState}
                  onChange={(e) => setSState(e.target.value)}
                  placeholder="State"
                  className={inputClass}
                />
              </div>
              <input
                type="text"
                required
                value={sAddress}
                onChange={(e) => setSAddress(e.target.value)}
                placeholder="Street Address"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={sHours}
                  onChange={(e) => setSHours(e.target.value)}
                  placeholder="Hours"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={sPhone}
                  onChange={(e) => setSPhone(e.target.value)}
                  placeholder="Phone"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  value={sLat}
                  onChange={(e) => setSLat(e.target.value)}
                  placeholder="Latitude"
                  className={`${inputClass} tabular-nums`}
                />
                <input
                  type="number"
                  step="any"
                  value={sLng}
                  onChange={(e) => setSLng(e.target.value)}
                  placeholder="Longitude"
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <input
                type="text"
                value={sDirections}
                onChange={(e) => setSDirections(e.target.value)}
                placeholder="Google Maps Directions URL"
                className={inputClass}
              />
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#E5D8C5]">
                <input
                  type="checkbox"
                  checked={sFlagship}
                  onChange={(e) => setSFlagship(e.target.checked)}
                  className="accent-[#C9A25B]"
                />
                Feature as Flagship Boutique on Homepage
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingStore}
                  className="flex-1 cursor-pointer border border-[#E3C180] bg-[#C9A25B] py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#130D09] hover:bg-[#E3C180] disabled:opacity-60"
                >
                  {savingStore ? 'Saving...' : 'Save Boutique'}
                </button>
                <button
                  type="button"
                  onClick={() => setStoreModalOpen(false)}
                  className="cursor-pointer border border-[#C9A25B]/35 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#C9B9A3]"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
