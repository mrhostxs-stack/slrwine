import React, { useEffect, useState } from 'react';
import { User, signOut } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  ShoppingBag,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  PageRoute,
  ReservationRecord,
  SpiritProduct,
  StoreLocation,
  UserProfile,
  WishlistItem,
  formatINR,
} from '../data/catalog';
import { auth } from '../lib/firebase';
import {
  fetchOrdersForUser,
  saveUserProfile,
} from '../lib/dataService';
import { CartItem, makeCartItem } from '../lib/cart';
import { BrandCrest } from './BrandCrest';
import { BottleArtwork } from './BottleArtwork';

interface AccountViewProps {
  currentUser: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  wishlist: WishlistItem[];
  products: SpiritProduct[];
  stores: StoreLocation[];
  onGoogleSignIn: () => Promise<void>;
  onProfileUpdated: (next: UserProfile) => void;
  onRemoveWishlist: (productId: string) => Promise<void>;
  onAddToCart: (item: CartItem) => void;
  onSelectBottle: (product: SpiritProduct) => void;
  onNavigate: (page: PageRoute) => void;
}

type AccountTab = 'profile' | 'orders' | 'wishlist';

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.04c1.66 0 3.16.57 4.34 1.69l3.25-3.25C17.62 1.66 15.04.6 12 .6 7.36.6 3.37 3.26 1.43 7.13l3.78 2.93C6.12 7.21 8.81 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63l3.71 2.88c2.17-2 3.71-4.95 3.71-8.75z"
      />
      <path
        fill="#FBBC05"
        d="M5.21 14.94a6.94 6.94 0 0 1 0-4.88L1.43 7.13a11.4 11.4 0 0 0 0 10.74l3.78-2.93z"
      />
      <path
        fill="#34A853"
        d="M12 23.4c3.04 0 5.6-1 7.47-2.72l-3.71-2.88c-1.02.69-2.32 1.1-3.76 1.1-3.19 0-5.88-2.17-6.79-5.08L1.43 16.75C3.37 20.62 7.36 23.4 12 23.4z"
      />
    </svg>
  );
}

const fieldClass =
  'w-full rounded-xl border border-[#C9A25B]/28 bg-[#130D09] px-4 py-3 text-base text-[#F5EFE6] placeholder:text-[#7E6E5D] focus:border-[#E3C180] focus:outline-none sm:text-sm';
const labelClass =
  'mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]';

export function AccountView({
  currentUser,
  authReady,
  userProfile,
  wishlist,
  products,
  stores,
  onGoogleSignIn,
  onProfileUpdated,
  onRemoveWishlist,
  onAddToCart,
  onSelectBottle,
  onNavigate,
}: AccountViewProps) {
  const [tab, setTab] = useState<AccountTab>('profile');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(stores[0]?.city || 'Gurugram');
  const [address, setAddress] = useState('');
  const paymentMode = 'cod' as const;
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Order history state
  const [orders, setOrders] = useState<ReservationRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || currentUser?.displayName || '');
      setPhone(userProfile.phone || '');
      setCity(userProfile.city || stores[0]?.city || 'Gurugram');
      setAddress(userProfile.address || '');
    } else if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setCity(stores[0]?.city || 'Gurugram');
    }
  }, [userProfile, currentUser, stores]);

  useEffect(() => {
    if (!currentUser || tab !== 'orders') return;
    setLoadingOrders(true);
    setOrdersError('');
    void fetchOrdersForUser(currentUser.uid)
      .then(setOrders)
      .catch(() => setOrdersError('Could not load your order history right now.'))
      .finally(() => setLoadingOrders(false));
  }, [currentUser, tab]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await onGoogleSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (msg.includes('popup-blocked')) {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups and try again.');
      } else {
        setAuthError('Could not sign in with Google right now. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const cleanPhone = phone.trim();
    const digits = cleanPhone.replace(/[^\d]/g, '');
    if (displayName.trim().length < 2) {
      setProfileNotice({ type: 'err', text: 'Please enter your full name.' });
      return;
    }
    if (cleanPhone && digits.length < 10) {
      setProfileNotice({ type: 'err', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const saved = await saveUserProfile(currentUser, {
        displayName: displayName.trim(),
        phone: cleanPhone,
        city,
        address: address.trim(),
        paymentMode,
      });
      onProfileUpdated(saved);
      setProfileNotice({
        type: 'ok',
        text: 'Profile saved. Checkout will auto-fill your details automatically.',
      });
    } catch {
      setProfileNotice({
        type: 'err',
        text: 'Could not save your profile. Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#130D09] px-6 pt-24 text-[#C9B9A3]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A25B]/25 border-t-[#E3C180]" />
          <p className="text-xs uppercase tracking-[0.24em] text-[#C9A25B]">Loading Account</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#130D09] px-4 pb-24 pt-28 text-[#F5EFE6] sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg rounded-3xl border border-[#C9A25B]/30 bg-gradient-to-b from-[#1D140E] to-[#140E0A] p-6 text-center shadow-[0_28px_70px_rgba(0,0,0,0.65)] sm:p-10"
        >
          <div className="mx-auto mb-5 flex justify-center drop-shadow-[0_6px_18px_rgba(201,162,91,0.3)]">
            <BrandCrest size={58} />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C9A25B]">
            Client Cellar Account
          </p>
          <h1 className="slr-gold-text mt-2 font-display text-2xl font-semibold sm:text-4xl">
            Welcome to SLR
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#C9B9A3]">
            Sign in with Google to save your delivery address, view order history, and keep favorite bottles in your wishlist.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-2.5 border-y border-[#C9A25B]/15 py-5 text-left text-xs text-[#D3C4B1] sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <MapPin size={14} className="shrink-0 text-[#E3C180]" />
              <span>Saved address &amp; auto-fill</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Package size={14} className="shrink-0 text-[#E3C180]" />
              <span>Order &amp; booking history</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Heart size={14} className="shrink-0 text-[#E3C180]" />
              <span>Wishlist for quick reorder</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShoppingBag size={14} className="shrink-0 text-[#E3C180]" />
              <span>Guest orders always welcome</span>
            </div>
          </div>

          {authError && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#9E2438]/60 bg-[#2E0E15] p-3 text-left text-xs text-[#F4B4BF]">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleSignIn()}
              className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#E3C180] bg-[#FAF5EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#130D09] shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition-all hover:bg-[#FFFFFF] disabled:opacity-60"
            >
              <GoogleGlyph />
              {signingIn ? 'Connecting...' : 'Continue with Google'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-glass inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Continue as Guest
              <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const cityOptions = Array.from(
    new Set([...stores.map((s) => s.city).filter(Boolean), 'Other Location'])
  );

  const tabs: { id: AccountTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'profile', label: 'Profile & Address', icon: <UserIcon size={15} /> },
    { id: 'orders', label: 'My Orders', icon: <Package size={15} /> },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart size={15} />, count: wishlist.length },
  ];

  const statusMeta = (status?: string) => {
    if (status === 'confirmed') {
      return { dot: 'bg-[#5EF097]', text: 'text-[#7FD1B2]', label: 'Confirmed' };
    }
    if (status === 'cancelled') {
      return { dot: 'bg-[#E57384]', text: 'text-[#F4B4BF]', label: 'Cancelled' };
    }
    return { dot: 'bg-[#E3C180]', text: 'text-[#E3C180]', label: 'Pending' };
  };

  return (
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,7.5rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10">
        {/* Account Header Card */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#C9A25B]/25 bg-gradient-to-r from-[#1D140E] to-[#150E0A] p-5 sm:flex-row sm:items-center sm:p-8">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#C9A25B]/65 bg-[#2A1D15] text-xl font-semibold text-[#E3C180] sm:h-16 sm:w-16">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={displayName || currentUser.email || 'Account'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                (displayName || currentUser.email || 'S').slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C9A25B] sm:tracking-[0.26em]">
                Member Cellar
              </p>
              <h1 className="mt-1 truncate font-display text-xl font-semibold text-[#F5EFE6] sm:text-3xl">
                {displayName || currentUser.displayName || 'Valued Client'}
              </h1>
              <p className="mt-0.5 truncate text-xs text-[#B8A896]">
                {currentUser.email}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="slr-btn-gold inline-flex min-h-[42px] cursor-pointer items-center justify-center whitespace-nowrap px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] sm:px-5 sm:text-[11px] sm:tracking-[0.14em]"
            >
              Browse Cellar
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="slr-btn-glass inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] sm:px-5 sm:text-[11px] sm:tracking-[0.14em]"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        </div>

        {/* Underline Tab Navigation */}
        <div className="slr-no-scrollbar -mx-4 mt-7 flex gap-6 overflow-x-auto border-b border-[#C9A25B]/20 px-4 sm:mx-0 sm:mt-8 sm:px-0">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap pb-3.5 pt-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                  active ? 'text-[#E3C180]' : 'text-[#9E8E7B] hover:text-[#F5EFE6]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="tabular-nums text-[11px] text-[#C9A25B]">
                    ({item.count})
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="slr-account-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A25B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
        {/* TAB 1: PROFILE & ADDRESS */}
        {tab === 'profile' && (
          <motion.form
            key="tab-profile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSaveProfile}
            className="mt-7 max-w-2xl rounded-3xl border border-[#C9A25B]/22 bg-[#1A120C] p-5 sm:mt-8 sm:p-8"
          >
            <h2 className="font-display text-2xl font-medium text-[#F5EFE6]">
              Saved Delivery Profile
            </h2>
            <p className="mt-1 text-xs text-[#B8A896]">
              These details automatically pre-fill whenever you check out.
            </p>

            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="acc-name" className={labelClass}>
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your full name"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="acc-phone" className={labelClass}>
                    Mobile Number
                  </label>
                  <div className="flex overflow-hidden rounded-xl border border-[#C9A25B]/28 bg-[#130D09] focus-within:border-[#E3C180]">
                    <span className="flex items-center border-r border-[#C9A25B]/20 bg-[#1E150F] px-3.5 text-xs font-semibold text-[#E3C180]">
                      +91
                    </span>
                    <input
                      id="acc-phone"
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
                <label htmlFor="acc-city" className={labelClass}>
                  Preferred City / Area
                </label>
                <select
                  id="acc-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={fieldClass}
                >
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="acc-address" className={labelClass}>
                  Default Delivery Address
                </label>
                <textarea
                  id="acc-address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / flat no, road / street, landmark, PIN code"
                  className={`${fieldClass} resize-none`}
                />
              </div>

              <div>
                <p className={labelClass}>Payment Mode</p>
                <div className="flex items-center gap-3 rounded-xl border border-[#E3C180]/60 bg-[#281C13] px-4 py-3 text-left text-xs font-semibold text-[#F5EFE6]">
                  <Banknote size={16} className="text-[#E3C180]" />
                  Cash on Delivery
                </div>
              </div>
            </div>

            {profileNotice && (
              <div
                className={`mt-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
                  profileNotice.type === 'ok'
                    ? 'border-[#3E8F72]/60 bg-[#12261F] text-[#9BE3C7]'
                    : 'border-[#9E2438]/60 bg-[#2E0E15] text-[#F4B4BF]'
                }`}
              >
                {profileNotice.type === 'ok' ? <Check size={14} /> : <AlertCircle size={14} />}
                <span>{profileNotice.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="slr-btn-gold mt-6 min-h-[46px] w-full cursor-pointer px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] disabled:opacity-60 sm:w-auto"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </motion.form>
        )}

        {/* TAB 2: ORDER HISTORY */}
        {tab === 'orders' && (
          <motion.div
            key="tab-orders"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8"
          >
            {loadingOrders ? (
              <div className="rounded-3xl border border-[#C9A25B]/20 bg-[#1A120C] p-12 text-center text-sm text-[#B8A896]">
                Loading your booking history...
              </div>
            ) : ordersError ? (
              <div className="rounded-3xl border border-[#9E2438]/50 bg-[#2E0E15] p-8 text-center text-sm text-[#F4B4BF]">
                {ordersError}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-3xl border border-[#C9A25B]/20 bg-[#1A120C] px-6 py-16 text-center">
                <Package size={28} className="mx-auto text-[#C9A25B]" />
                <h2 className="mt-4 font-display text-2xl text-[#F5EFE6]">
                  No orders yet
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[#B8A896]">
                  Orders placed while signed in appear here automatically with live status updates.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('collections')}
                  className="slr-btn-gold mt-6 cursor-pointer px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Browse Cellar
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord, idx) => {
                  const st = statusMeta(ord.status);
                  return (
                    <motion.div
                      key={ord.id || ord.reference}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] p-5 transition-colors hover:border-[#C9A25B]/45 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-semibold tabular-nums tracking-[0.06em] text-[#E3C180]">
                            {ord.reference}
                          </span>
                          <span className="text-[#6E5C49]">·</span>
                          <span className="text-[#9E8E7B]">{ord.createdAt}</span>
                        </div>
                        <p className="mt-1.5 font-display text-lg font-medium text-[#F5EFE6]">
                          {ord.productName}
                        </p>
                        <p className="mt-1 text-xs text-[#B8A896]">
                          Qty {ord.quantity} · Boutique: {ord.storeName}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                        <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                        <span className={st.text}>{st.label}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: SAVED WISHLIST */}
        {tab === 'wishlist' && (
          <motion.div
            key="tab-wishlist"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8"
          >
            {wishlist.length === 0 ? (
              <div className="rounded-3xl border border-[#C9A25B]/20 bg-[#1A120C] px-6 py-16 text-center">
                <Heart size={28} className="mx-auto text-[#C9A25B]" />
                <h2 className="mt-4 font-display text-2xl text-[#F5EFE6]">
                  Your wishlist is empty
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[#B8A896]">
                  Tap the heart icon on any bottle in the cellar to save it for quick reordering.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('collections')}
                  className="slr-btn-gold mt-6 cursor-pointer px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
                {wishlist.map((item, idx) => {
                  const liveProduct = products.find((p) => p.id === item.productId);
                  const photo = liveProduct?.imageUrl || liveProduct?.primaryImage || item.imageUrl;
                  return (
                    <motion.div
                      key={item.productId}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#C9A25B]/20 bg-[#1A120C] transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A25B]/55"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (liveProduct) onSelectBottle(liveProduct);
                        }}
                        className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#130D09]"
                      >
                        {photo ? (
                          <img
                            src={photo}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : liveProduct ? (
                          <div className="flex h-full items-center justify-center p-4">
                            <BottleArtwork product={liveProduct} />
                          </div>
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-[#C9A25B]">
                            SLR
                          </div>
                        )}
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                        <div>
                          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                            {item.brand}
                          </p>
                          <h3 className="mt-1 line-clamp-2 font-display text-sm font-medium text-[#F5EFE6] sm:text-base">
                            {liveProduct?.name || item.name}
                          </h3>
                          <p className="mt-1.5 text-sm font-semibold tabular-nums text-[#E3C180]">
                            {formatINR(liveProduct?.price ?? item.price)}
                          </p>
                        </div>

                        <div className="mt-3.5 flex items-center gap-2">
                          {liveProduct && (
                            <button
                              type="button"
                              disabled={liveProduct.inStock === false}
                              onClick={() => onAddToCart(makeCartItem(liveProduct))}
                              className="slr-btn-ruby inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] disabled:opacity-45"
                            >
                              <ShoppingBag size={12} />
                              {liveProduct.inStock === false ? 'Out' : 'Add'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void onRemoveWishlist(item.productId)}
                            aria-label={`Remove ${item.name} from wishlist`}
                            className="slr-btn-glass inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-[#B8A896] hover:text-[#F4B4BF]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}
