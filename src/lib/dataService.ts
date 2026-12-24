import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  AdminUserRecord,
  BlogPost,
  BottleSilhouette,
  CATALOG,
  ContactSettings,
  DEFAULT_BLOG_POSTS,
  DEFAULT_CONTACT,
  DEFAULT_HERO,
  HeroSettings,
  ProductImageItem,
  ReservationRecord,
  SpiritCategory,
  SpiritProduct,
  STORES,
  StoreLocation,
  UserProfile,
  WishlistItem,
  slugifyId,
} from '../data/catalog';
import {
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';

function defaultPaletteForCategory(category: Exclude<SpiritCategory, 'ALL'>) {
  switch (category) {
    case 'GIN':
      return { silhouette: 'gin' as BottleSilhouette, glassTint: '#1F4B3E', liquidTint: '#CBE2D8', foilTint: '#B85D34', labelTint: '#FAF5EE', accentTint: '#1D5442' };
    case 'WINE':
      return { silhouette: 'wine' as BottleSilhouette, glassTint: '#2C1216', liquidTint: '#6F1D2C', foilTint: '#B85D34', labelTint: '#FAF5EE', accentTint: '#6F1D2C' };
    case 'CHAMPAGNE':
      return { silhouette: 'champagne' as BottleSilhouette, glassTint: '#253328', liquidTint: '#DFB0A3', foilTint: '#C89275', labelTint: '#FAF5EE', accentTint: '#B85D34' };
    case 'TEQUILA':
      return { silhouette: 'tequila' as BottleSilhouette, glassTint: '#3B2817', liquidTint: '#C88029', foilTint: '#B85D34', labelTint: '#FAF5EE', accentTint: '#B85D34' };
    case 'VODKA':
      return { silhouette: 'vodka' as BottleSilhouette, glassTint: '#DDD4C8', liquidTint: '#EFE4D8', foilTint: '#B85D34', labelTint: '#1F1713', accentTint: '#B85D34' };
    case 'RUM':
      return { silhouette: 'rum' as BottleSilhouette, glassTint: '#2E1A10', liquidTint: '#8C3512', foilTint: '#B85D34', labelTint: '#FAF5EE', accentTint: '#994825' };
    case 'BRANDY':
      return { silhouette: 'brandy' as BottleSilhouette, glassTint: '#36190C', liquidTint: '#9C3B11', foilTint: '#D8B168', labelTint: '#FAF5EE', accentTint: '#B85D34' };
    case 'LIQUEUR':
      return { silhouette: 'liqueur' as BottleSilhouette, glassTint: '#3A150E', liquidTint: '#C83B1B', foilTint: '#D17449', labelTint: '#FAF5EE', accentTint: '#B85D34' };
    default:
      return { silhouette: 'whisky' as BottleSilhouette, glassTint: '#3B2314', liquidTint: '#CA7922', foilTint: '#D6B16A', labelTint: '#FAF5EE', accentTint: '#B85D34' };
  }
}

export async function fetchStorefrontData(): Promise<{
  products: SpiritProduct[];
  stores: StoreLocation[];
  hero: HeroSettings;
  contact: ContactSettings;
  usingCloudProducts: boolean;
}> {
  let products = CATALOG;
  let stores = STORES;
  let hero = DEFAULT_HERO;
  let contact = DEFAULT_CONTACT;
  let usingCloudProducts = false;

  try {
    const pq = query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(100));
    const pSnap = await getDocs(pq);
    if (!pSnap.empty) {
      usingCloudProducts = true;
      products = pSnap.docs.map((d) => {
        const data = d.data();
        const cat = (data.category as Exclude<SpiritCategory, 'ALL'>) || 'WHISKEY';
        const palette = defaultPaletteForCategory(cat);
        return {
          id: d.id,
          brand: String(data.brand || 'SLR HOUSE'),
          name: String(data.name || ''),
          category: cat,
          volume: String(data.volume || '750ml'),
          price: Number(data.price || 0),
          abv: String(data.abv || '40%'),
          origin: String(data.origin || 'India'),
          age: data.age ? String(data.age) : undefined,
          limited: Boolean(data.limited),
          inStock: data.inStock !== false,
          silhouette: (data.silhouette as BottleSilhouette) || palette.silhouette,
          glassTint: palette.glassTint,
          liquidTint: palette.liquidTint,
          foilTint: palette.foilTint,
          labelTint: palette.labelTint,
          accentTint: palette.accentTint,
          imageUrl: data.primaryImage ? String(data.primaryImage) : undefined,
          primaryImage: data.primaryImage ? String(data.primaryImage) : undefined,
          imageCount: Number(data.imageCount || 0),
          description: String(data.description || ''),
          tastingNotes: {
            nose: String(data.nose || 'Aromatic oak and citrus zest.'),
            palate: String(data.palate || 'Balanced, silky, and expressive.'),
            finish: String(data.finish || 'Clean, warm, and enduring.'),
          },
          availableCities: Array.isArray(data.availableCities)
            ? data.availableCities.map(String)
            : ['Gurugram'],
          sortOrder: Number(data.sortOrder ?? 100),
        };
      });
    }
  } catch (err) {
    console.warn('Products cloud load fell back to defaults:', err);
  }

  try {
    const sSnap = await getDocs(query(collection(db, 'stores'), limit(60)));
    if (!sSnap.empty) {
      stores = sSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          city: String(data.city || ''),
          state: String(data.state || ''),
          address: String(data.address || ''),
          hours: String(data.hours || ''),
          phone: String(data.phone || ''),
          lat: Number(data.lat || 28.48),
          lng: Number(data.lng || 77.09),
          flagship: Boolean(data.flagship),
          features: ['Curated Gallery', 'Pickup Available'],
          directionsUrl: String(data.directionsUrl || 'https://maps.google.com'),
        };
      });
    }
  } catch (err) {
    console.warn('Stores cloud load fell back to defaults:', err);
  }

  try {
    const hSnap = await getDoc(doc(db, 'settings', 'hero'));
    if (hSnap.exists()) {
      const d = hSnap.data();
      hero = {
        eyebrow: String(d.eyebrow || DEFAULT_HERO.eyebrow),
        headline: String(d.headline || DEFAULT_HERO.headline),
        subtitle: String(d.subtitle || DEFAULT_HERO.subtitle),
        primaryCtaLabel: String(d.primaryCtaLabel || DEFAULT_HERO.primaryCtaLabel),
        secondaryCtaLabel: String(d.secondaryCtaLabel || DEFAULT_HERO.secondaryCtaLabel),
        heroImageUrl: String(d.heroImageUrl || DEFAULT_HERO.heroImageUrl),
      };
    }
  } catch (err) {
    console.warn('Hero settings load fell back to defaults:', err);
  }

  try {
    const cSnap = await getDoc(doc(db, 'settings', 'contact'));
    if (cSnap.exists()) {
      const d = cSnap.data();
      contact = {
        phone: String(d.phone || DEFAULT_CONTACT.phone),
        whatsapp: String(d.whatsapp || d.phone || DEFAULT_CONTACT.whatsapp),
        email: String(d.email || DEFAULT_CONTACT.email),
        domain: String(d.domain || DEFAULT_CONTACT.domain),
        headquarters: String(d.headquarters || DEFAULT_CONTACT.headquarters),
        hours: String(d.hours || DEFAULT_CONTACT.hours),
      };
    }
  } catch (err) {
    console.warn('Contact settings load fell back to defaults:', err);
  }

  return { products, stores, hero, contact, usingCloudProducts };
}

export async function fetchProductImages(productId: string): Promise<ProductImageItem[]> {
  const path = `products/${productId}/images`;
  try {
    const q = query(collection(db, path), orderBy('position', 'asc'), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        url: String(data.url || ''),
        alt: data.alt ? String(data.alt) : undefined,
        position: Number(data.position || 0),
        isPrimary: Boolean(data.isPrimary),
      };
    });
  } catch (error) {
    console.warn('Could not load product gallery images:', error);
    return [];
  }
}

export async function saveProductWithImages(
  product: {
    id?: string;
    brand: string;
    name: string;
    category: Exclude<SpiritCategory, 'ALL'>;
    volume: string;
    price: number;
    abv: string;
    origin: string;
    age?: string;
    limited: boolean;
    inStock: boolean;
    silhouette: BottleSilhouette;
    description: string;
    nose: string;
    palate: string;
    finish: string;
    availableCities: string[];
    sortOrder?: number;
  },
  images: ProductImageItem[],
  isNew: boolean
): Promise<string> {
  const id = product.id?.trim() ? slugifyId(product.id) : slugifyId(`${product.brand}-${product.name}-${Date.now().toString().slice(-4)}`);
  const primaryImg = images.find((i) => i.isPrimary) ?? images[0];
  const primaryUrl = primaryImg?.url ? primaryImg.url.slice(0, 140000) : '';

  const productPayload = {
    brand: product.brand.trim().slice(0, 80),
    name: product.name.trim().slice(0, 140),
    category: product.category,
    volume: product.volume.trim().slice(0, 32),
    price: Math.max(0, Math.min(50000000, Number(product.price) || 0)),
    abv: product.abv.trim().slice(0, 20),
    origin: product.origin.trim().slice(0, 80),
    age: (product.age || '').trim().slice(0, 40),
    limited: Boolean(product.limited),
    inStock: Boolean(product.inStock),
    silhouette: product.silhouette,
    description: product.description.trim().slice(0, 1200),
    nose: product.nose.trim().slice(0, 300),
    palate: product.palate.trim().slice(0, 300),
    finish: product.finish.trim().slice(0, 300),
    availableCities: product.availableCities.slice(0, 20),
    primaryImage: primaryUrl,
    imageCount: Math.min(12, images.length),
    sortOrder: product.sortOrder ?? (isNew ? 50 : 50),
    updatedAt: serverTimestamp(),
  };

  const productRef = doc(db, 'products', id);
  try {
    await setDoc(productRef, productPayload);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
  }

  // Sync images subcollection (delete removed docs, upsert ordered gallery)
  const imgsPath = `products/${id}/images`;
  try {
    const existingSnap = await getDocs(collection(db, imgsPath));
    const batch = writeBatch(db);
    const keepIds = new Set<string>();

    images.slice(0, 10).forEach((img, idx) => {
      const imgId = img.id && /^[a-zA-Z0-9_-]+$/.test(img.id) ? img.id : `img-${Date.now()}-${idx}`;
      keepIds.add(imgId);
      batch.set(doc(db, imgsPath, imgId), {
        url: img.url.trim().slice(0, 140000),
        alt: (img.alt || `${product.brand} ${product.name}`).slice(0, 140),
        position: idx,
        isPrimary: img.isPrimary || idx === 0 && !images.some((i) => i.isPrimary),
        updatedAt: serverTimestamp(),
      });
    });

    existingSnap.docs.forEach((d) => {
      if (!keepIds.has(d.id)) {
        batch.delete(d.ref);
      }
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, imgsPath);
  }

  return id;
}

export async function toggleProductStock(product: SpiritProduct, nextInStock: boolean): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await updateDoc(doc(db, 'products', product.id), {
      inStock: nextInStock,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductById(productId: string): Promise<void> {
  const imgsPath = `products/${productId}/images`;
  try {
    const imgSnap = await getDocs(collection(db, imgsPath));
    const batch = writeBatch(db);
    imgSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'products', productId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function saveStoreLocation(store: Omit<StoreLocation, 'features' | 'id'> & { id?: string }): Promise<string> {
  const id = store.id?.trim() ? slugifyId(store.id) : slugifyId(`${store.city}-${store.name}-${Date.now().toString().slice(-3)}`);
  const payload = {
    name: store.name.trim().slice(0, 120),
    city: store.city.trim().slice(0, 60),
    state: store.state.trim().slice(0, 60),
    address: store.address.trim().slice(0, 240),
    hours: store.hours.trim().slice(0, 80),
    phone: store.phone.trim().slice(0, 32),
    lat: Number(store.lat),
    lng: Number(store.lng),
    flagship: Boolean(store.flagship),
    directionsUrl: store.directionsUrl.trim().slice(0, 300),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'stores', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `stores/${id}`);
  }
  return id;
}

export async function deleteStoreById(storeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'stores', storeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `stores/${storeId}`);
  }
}

export async function saveHeroSettings(hero: HeroSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'hero'), {
      eyebrow: hero.eyebrow.trim().slice(0, 80),
      headline: hero.headline.trim().slice(0, 140),
      subtitle: hero.subtitle.trim().slice(0, 400),
      primaryCtaLabel: hero.primaryCtaLabel.trim().slice(0, 40),
      secondaryCtaLabel: hero.secondaryCtaLabel.trim().slice(0, 40),
      heroImageUrl: hero.heroImageUrl.trim().slice(0, 140000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/hero');
  }
}

export async function saveContactSettings(contact: ContactSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'contact'), {
      phone: contact.phone.trim().slice(0, 32),
      whatsapp: (contact.whatsapp || '').trim().slice(0, 32),
      email: contact.email.trim().slice(0, 120),
      domain: contact.domain.trim().slice(0, 100),
      headquarters: contact.headquarters.trim().slice(0, 240),
      hours: contact.hours.trim().slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/contact');
  }
}

export async function createReservation(input: {
  reference: string;
  productId: string;
  productName: string;
  storeName: string;
  customerName: string;
  phone: string;
  quantity: number;
  userId?: string;
}): Promise<void> {
  const id = slugifyId(`${input.reference}-${Date.now()}`);
  const payload: Record<string, unknown> = {
    reference: input.reference.slice(0, 24),
    productId: slugifyId(input.productId),
    productName: input.productName.slice(0, 180),
    storeName: input.storeName.slice(0, 140),
    customerName: input.customerName.trim().slice(0, 100),
    phone: input.phone.trim().slice(0, 32),
    quantity: Math.max(1, Math.min(24, Number(input.quantity) || 1)),
    status: 'pending',
    createdAt: serverTimestamp(),
  };
  if (input.userId && /^[a-zA-Z0-9_-]+$/.test(input.userId)) {
    payload.userId = input.userId;
  }
  try {
    await setDoc(doc(db, 'reservations', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reservations/${id}`);
  }
}

export async function fetchOrdersForUser(uid: string): Promise<ReservationRecord[]> {
  try {
    const q = query(
      collection(db, 'reservations'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
      return {
        sortMs: ts ? ts.getTime() : 0,
        record: {
          id: d.id,
          reference: String(data.reference || ''),
          productId: String(data.productId || ''),
          productName: String(data.productName || ''),
          storeName: String(data.storeName || ''),
          customerName: String(data.customerName || ''),
          phone: String(data.phone || ''),
          quantity: Number(data.quantity || 1),
          status: (data.status as 'pending' | 'confirmed' | 'cancelled') || 'pending',
          userId: data.userId ? String(data.userId) : undefined,
          createdAt: ts
            ? ts.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Recent',
        } as ReservationRecord,
      };
    });
    rows.sort((a, b) => b.sortMs - a.sortMs);
    return rows.map((r) => r.record);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reservations');
  }
}

export async function fetchReservationsForAdmin(): Promise<ReservationRecord[]> {
  try {
    const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
      return {
        id: d.id,
        reference: String(data.reference || ''),
        productId: String(data.productId || ''),
        productName: String(data.productName || ''),
        storeName: String(data.storeName || ''),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        quantity: Number(data.quantity || 1),
        status: (data.status as 'pending' | 'confirmed' | 'cancelled') || 'pending',
        userId: data.userId ? String(data.userId) : undefined,
        createdAt: ts
          ? ts.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : 'Recent',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reservations');
  }
}

export async function updateReservationStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'cancelled'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reservations', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        uid: user.uid,
        displayName: String(d.displayName || user.displayName || 'SLR Guest'),
        email: String(d.email || user.email || ''),
        phone: String(d.phone || ''),
        city: String(d.city || ''),
        address: String(d.address || ''),
        paymentMode: d.paymentMode === 'upi' ? 'upi' : 'cod',
        photoURL: d.photoURL ? String(d.photoURL) : user.photoURL || undefined,
      };
    }

    const email = (user.email || '').trim().slice(0, 120);
    const displayName = (user.displayName || email.split('@')[0] || 'SLR Guest').trim().slice(0, 100);
    const photoURL = (user.photoURL || '').trim().slice(0, 500);
    const payload: Record<string, unknown> = {
      displayName,
      email,
      phone: '',
      city: '',
      address: '',
      paymentMode: 'cod',
      updatedAt: serverTimestamp(),
    };
    if (photoURL) payload.photoURL = photoURL;
    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName,
      email,
      phone: '',
      city: '',
      address: '',
      paymentMode: 'cod',
      photoURL: photoURL || undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid,
      displayName: String(d.displayName || ''),
      email: String(d.email || ''),
      phone: String(d.phone || ''),
      city: String(d.city || ''),
      address: String(d.address || ''),
      paymentMode: d.paymentMode === 'upi' ? 'upi' : 'cod',
      photoURL: d.photoURL ? String(d.photoURL) : undefined,
    };
  } catch (error) {
    console.warn('Could not fetch user profile:', error);
    return null;
  }
}

export async function saveUserProfile(
  user: User,
  data: {
    displayName: string;
    phone: string;
    city: string;
    address: string;
    paymentMode: 'cod' | 'upi';
  }
): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  const displayName = (data.displayName || user.displayName || 'SLR Guest').trim().slice(0, 100);
  const phone = data.phone.trim().slice(0, 32);
  const city = data.city.trim().slice(0, 60);
  const address = data.address.trim().slice(0, 240);
  const paymentMode = data.paymentMode === 'upi' ? 'upi' : 'cod';
  const photoURL = (user.photoURL || '').trim().slice(0, 500);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const updatePayload: Record<string, unknown> = {
        displayName,
        phone,
        city,
        address,
        paymentMode,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updatePayload.photoURL = photoURL;
      await updateDoc(ref, updatePayload);
      return {
        uid: user.uid,
        displayName,
        email: String(snap.data().email || user.email || ''),
        phone,
        city,
        address,
        paymentMode,
        photoURL: photoURL || undefined,
      };
    }

    const email = (user.email || '').trim().slice(0, 120);
    const createPayload: Record<string, unknown> = {
      displayName,
      email,
      phone,
      city,
      address,
      paymentMode,
      updatedAt: serverTimestamp(),
    };
    if (photoURL) createPayload.photoURL = photoURL;
    await setDoc(ref, createPayload);
    return {
      uid: user.uid,
      displayName,
      email,
      phone,
      city,
      address,
      paymentMode,
      photoURL: photoURL || undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchWishlistForUser(uid: string): Promise<WishlistItem[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.addedAt?.toDate ? data.addedAt.toDate() : null;
      return {
        sortMs: ts ? ts.getTime() : 0,
        item: {
          productId: String(data.productId || d.id),
          brand: String(data.brand || 'SLR HOUSE'),
          name: String(data.name || ''),
          volume: String(data.volume || '750ml'),
          price: Number(data.price || 0),
          imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
          addedAt: ts
            ? ts.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
            : undefined,
        } as WishlistItem,
      };
    });
    rows.sort((a, b) => b.sortMs - a.sortMs);
    return rows.map((r) => r.item);
  } catch (error) {
    console.warn('Could not fetch wishlist:', error);
    return [];
  }
}

export async function addWishlistItem(user: User, product: SpiritProduct): Promise<WishlistItem> {
  const safeProductId = slugifyId(product.id);
  const path = `users/${user.uid}/wishlist/${safeProductId}`;
  // Master-gate rule checks parent /users/{uid} doc exists before creating wishlist doc
  await ensureUserProfile(user);
  const imageUrl = (product.imageUrl || product.primaryImage || '').trim().slice(0, 140000);
  const payload: Record<string, unknown> = {
    productId: safeProductId,
    brand: product.brand.trim().slice(0, 80),
    name: product.name.trim().slice(0, 140),
    volume: product.volume.trim().slice(0, 32),
    price: Math.max(0, Math.min(50000000, Number(product.price) || 0)),
    addedAt: serverTimestamp(),
  };
  if (imageUrl) payload.imageUrl = imageUrl;

  try {
    await setDoc(doc(db, 'users', user.uid, 'wishlist', safeProductId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    productId: safeProductId,
    brand: product.brand,
    name: product.name,
    volume: product.volume,
    price: product.price,
    imageUrl: imageUrl || undefined,
    addedAt: 'Just now',
  };
}

export async function removeWishlistItem(uid: string, productId: string): Promise<void> {
  const safeProductId = slugifyId(productId);
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', safeProductId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/wishlist/${safeProductId}`);
  }
}

export async function fetchAdminsForOwner(): Promise<AdminUserRecord[]> {
  try {
    const q = query(collection(db, 'admins'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
      return {
        uid: d.id,
        email: String(data.email || ''),
        role: 'admin',
        createdAt: ts
          ? ts.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : 'Active',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function addAdminRecord(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim().toLowerCase().slice(0, 120);
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('Enter a valid Firebase User UID.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Enter a valid admin email address.');
  }
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: cleanEmail,
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function checkIsAdminUser(uid: string, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (emailVerified && email?.toLowerCase() === 'mrhostxs@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Seeds initial starter catalog, stores, hero, and contact settings into Firestore.
 * Triggered explicitly by the admin (never automatically on mount).
 */
export async function seedStarterData(): Promise<void> {
  const batch = writeBatch(db);

  CATALOG.slice(0, 8).forEach((item, idx) => {
    const primary = item.imageUrl || item.primaryImage || '';
    batch.set(doc(db, 'products', item.id), {
      brand: item.brand,
      name: item.name,
      category: item.category,
      volume: item.volume,
      price: item.price,
      abv: item.abv,
      origin: item.origin,
      age: item.age || '',
      limited: Boolean(item.limited),
      inStock: item.inStock !== false,
      silhouette: item.silhouette,
      description: item.description,
      nose: item.tastingNotes.nose,
      palate: item.tastingNotes.palate,
      finish: item.tastingNotes.finish,
      availableCities: item.availableCities,
      primaryImage: primary,
      imageCount: primary ? 1 : 0,
      sortOrder: idx + 1,
      updatedAt: serverTimestamp(),
    });
  });

  STORES.forEach((store) => {
    batch.set(doc(db, 'stores', store.id), {
      name: store.name,
      city: store.city,
      state: store.state,
      address: store.address,
      hours: store.hours,
      phone: store.phone,
      lat: store.lat,
      lng: store.lng,
      flagship: Boolean(store.flagship),
      directionsUrl: store.directionsUrl,
      updatedAt: serverTimestamp(),
    });
  });

  batch.set(doc(db, 'settings', 'hero'), {
    ...DEFAULT_HERO,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'settings', 'contact'), {
    ...DEFAULT_CONTACT,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStarterData');
  }
}

// === EDITORIAL BLOG CRUD ===

function mapBlogDoc(id: string, data: Record<string, unknown>): BlogPost {
  const createdTs = data.createdAt as { toDate?: () => Date } | undefined;
  const updatedTs = data.updatedAt as { toDate?: () => Date } | undefined;
  return {
    id,
    slug: String(data.slug || id),
    title: String(data.title || 'Untitled Article'),
    excerpt: String(data.excerpt || ''),
    contentHtml: String(data.contentHtml || ''),
    coverImage: data.coverImage ? String(data.coverImage) : '',
    coverImageAlt: data.coverImageAlt ? String(data.coverImageAlt) : '',
    category: String(data.category || 'Cellar Notes'),
    authorName: String(data.authorName || 'SLR Editorial'),
    authorRole: data.authorRole ? String(data.authorRole) : '',
    readTimeMinutes: Math.max(1, Number(data.readTimeMinutes || 1)),
    wordCount: Math.max(0, Number(data.wordCount || 0)),
    publishedDate: String(data.publishedDate || new Date().toISOString().slice(0, 10)),
    status: data.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(data.featured),
    metaTitle: data.metaTitle ? String(data.metaTitle) : '',
    metaDescription: data.metaDescription ? String(data.metaDescription) : '',
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String).filter(Boolean).slice(0, 15) : [],
    canonicalUrl: data.canonicalUrl ? String(data.canonicalUrl) : '',
    noindex: Boolean(data.noindex),
    createdAt: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
    updatedAt: updatedTs?.toDate ? updatedTs.toDate().toISOString() : undefined,
  };
}

export async function fetchPublishedBlogs(): Promise<{
  posts: BlogPost[];
  usingCloudBlogs: boolean;
}> {
  try {
    const q = query(
      collection(db, 'blogs'),
      where('status', '==', 'published'),
      limit(60)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const posts = snap.docs
        .map((d) => mapBlogDoc(d.id, d.data()))
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (b.publishedDate || '').localeCompare(a.publishedDate || '');
        });
      return { posts, usingCloudBlogs: true };
    }
    return { posts: DEFAULT_BLOG_POSTS, usingCloudBlogs: false };
  } catch (err) {
    console.warn('Blog cloud load fell back to starter articles:', err);
    return { posts: DEFAULT_BLOG_POSTS, usingCloudBlogs: false };
  }
}

export async function fetchAllBlogsForAdmin(): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(query(collection(db, 'blogs'), limit(120)));
    return snap.docs
      .map((d) => mapBlogDoc(d.id, d.data()))
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'blogs');
  }
}

export async function fetchBlogBySlug(slug: string): Promise<BlogPost | null> {
  const clean = slugifyId(slug);
  try {
    const snap = await getDoc(doc(db, 'blogs', clean));
    if (snap.exists()) {
      const mapped = mapBlogDoc(snap.id, snap.data());
      if (mapped.status === 'published') return mapped;
    }
  } catch {
    // Fall back to starter article check below
  }
  return DEFAULT_BLOG_POSTS.find((p) => p.slug === clean || p.id === clean) ?? null;
}

export async function saveBlogPost(
  input: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  isNew: boolean
): Promise<string> {
  const cleanSlug = slugifyId(input.slug || input.title).slice(0, 100);
  const docId = isNew ? cleanSlug : slugifyId(input.id || cleanSlug).slice(0, 100);
  const ref = doc(db, 'blogs', docId);

  const cleanKeywords = input.keywords
    .map((k) => k.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 15);

  const payload = {
    slug: cleanSlug,
    title: input.title.trim().slice(0, 160),
    excerpt: input.excerpt.trim().slice(0, 360),
    contentHtml: input.contentHtml.slice(0, 450000),
    coverImage: (input.coverImage || '').trim().slice(0, 140000),
    coverImageAlt: (input.coverImageAlt || '').trim().slice(0, 180),
    category: (input.category || 'Cellar Notes').trim().slice(0, 60),
    authorName: (input.authorName || 'SLR Editorial').trim().slice(0, 80),
    authorRole: (input.authorRole || '').trim().slice(0, 80),
    readTimeMinutes: Math.max(1, Math.min(180, Math.round(input.readTimeMinutes || 1))),
    wordCount: Math.max(0, Math.min(200000, Math.round(input.wordCount || 0))),
    publishedDate: (input.publishedDate || new Date().toISOString().slice(0, 10)).slice(0, 32),
    status: input.status === 'draft' ? 'draft' : 'published',
    featured: Boolean(input.featured),
    metaTitle: (input.metaTitle || '').trim().slice(0, 120),
    metaDescription: (input.metaDescription || '').trim().slice(0, 260),
    keywords: cleanKeywords,
    canonicalUrl: (input.canonicalUrl || '').trim().slice(0, 300),
    noindex: Boolean(input.noindex),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      `blogs/${docId}`
    );
  }
}

export async function toggleBlogStatus(
  post: BlogPost,
  nextStatus: 'draft' | 'published'
): Promise<void> {
  const ref = doc(db, 'blogs', post.id);
  try {
    await updateDoc(ref, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `blogs/${post.id}`);
  }
}

export async function deleteBlogPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

export async function seedStarterBlogs(): Promise<void> {
  const batch = writeBatch(db);
  DEFAULT_BLOG_POSTS.forEach((post) => {
    batch.set(doc(db, 'blogs', post.id), {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      contentHtml: post.contentHtml,
      coverImage: post.coverImage || '',
      coverImageAlt: post.coverImageAlt || '',
      category: post.category,
      authorName: post.authorName,
      authorRole: post.authorRole || '',
      readTimeMinutes: post.readTimeMinutes,
      wordCount: post.wordCount,
      publishedDate: post.publishedDate,
      status: post.status,
      featured: post.featured,
      metaTitle: post.metaTitle || '',
      metaDescription: post.metaDescription || '',
      keywords: post.keywords,
      canonicalUrl: post.canonicalUrl || '',
      noindex: post.noindex,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStarterBlogs');
  }
}
