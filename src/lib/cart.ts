import { ContactSettings, SpiritProduct, formatINR } from '../data/catalog';

export interface PackOption {
  id: string;
  label: string;
  multiplier: number;
  discountPct: number;
}

export const PACK_OPTIONS: PackOption[] = [
  { id: 'single', label: '1 bottle', multiplier: 1, discountPct: 0 },
  { id: 'pack-3', label: 'Pack of 3', multiplier: 3, discountPct: 3 },
  { id: 'pack-6', label: 'Pack of 6', multiplier: 6, discountPct: 6 },
  { id: 'pack-12', label: 'Pack of 12', multiplier: 12, discountPct: 9 },
];

export function getPackPrice(basePrice: number, pack: PackOption): number {
  const gross = basePrice * pack.multiplier;
  return Math.round(gross * (1 - pack.discountPct / 100));
}

export interface CartItem {
  key: string;
  productId: string;
  brand: string;
  name: string;
  volume: string;
  imageUrl?: string;
  packId: string;
  packLabel: string;
  unitPrice: number;
  quantity: number;
  eventDate?: string;
}

export function makeCartItem(
  product: SpiritProduct,
  pack: PackOption = PACK_OPTIONS[0],
  quantity = 1,
  eventDate?: string
): CartItem {
  const unitPrice = getPackPrice(product.price, pack);
  return {
    key: `${product.id}__${pack.id}`,
    productId: product.id,
    brand: product.brand,
    name: product.name,
    volume: product.volume,
    imageUrl: product.imageUrl || product.primaryImage,
    packId: pack.id,
    packLabel: pack.label,
    unitPrice,
    quantity: Math.max(1, quantity),
    eventDate: eventDate || undefined,
  };
}

export function cleanWhatsAppDigits(raw: string): string {
  const digits = (raw || '').replace(/[^\d]/g, '');
  if (!digits) return '919810033333';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(contact: ContactSettings, message: string): string {
  const phone = cleanWhatsAppDigits(contact.whatsapp || contact.phone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildBookingMessage(params: {
  reference: string;
  customerName: string;
  phone: string;
  eventDate: string;
  address: string;
  items: CartItem[];
  paymentMode: 'cod' | 'upi';
}): string {
  const total = params.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalStr = formatINR(total);
  const itemLines = params.items.map((item, idx) => {
    const lineTotal = formatINR(item.unitPrice * item.quantity);
    const qtySuffix = item.quantity > 1 ? ` × ${item.quantity}` : '';
    return `${idx + 1}. ${item.name} (${item.brand}, ${item.packLabel}, ${item.volume})${qtySuffix} - ${lineTotal}`;
  });

  const paymentText =
    params.paymentMode === 'cod'
      ? `Cash on delivery. I will pay ${totalStr} when the order arrives.`
      : `Pay online (UPI). Please share the UPI QR for ${totalStr} on WhatsApp.`;

  return [
    `*New booking - SLR Spirits*`,
    `Ref: ${params.reference}`,
    `*Name:* ${params.customerName.trim()}`,
    `*Phone:* ${params.phone.trim()}`,
    `*Event date:* ${params.eventDate}`,
    `*Address:* ${params.address.trim()}`,
    `*Items (${params.items.length}):*`,
    ...itemLines,
    `--------------------`,
    `*Items total:* ${totalStr}`,
    `*TOTAL AMOUNT TO PAY:* ${totalStr} (+ delivery charge, if any)`,
    `*Payment mode:* ${paymentText}`,
  ].join('\n');
}

export function formatReadableDate(iso: string): string {
  if (!iso) return 'To be confirmed';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isoOffsetDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isoThisSaturday(): string {
  const d = new Date();
  const diff = (6 - d.getDay() + 7) % 7 || 7;
  return isoOffsetDate(diff);
}
