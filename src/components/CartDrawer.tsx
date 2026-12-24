import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { CartItem } from '../lib/cart';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}: CartDrawerProps) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your cellar cart"
        >
          <div
            className="absolute inset-0 bg-[#0A0604]/78 backdrop-blur-xs"
            onClick={onClose}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-[92vw] max-w-md flex-col border-l border-[#C9A25B]/30 bg-[#18110C] text-[#F5EFE6] shadow-[0_0_70px_rgba(0,0,0,0.85)] sm:w-full"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#C9A25B]/20 px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A25B]/35 bg-[#221912] text-[#E3C180]">
                  <ShoppingBag size={17} />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F5EFE6]">
                    Your Cellar Bag
                  </h2>
                  <p className="text-[11px] tabular-nums text-[#B8A896]">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close bag"
                className="slr-btn-glass flex h-9 w-9 cursor-pointer items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A25B]/25 bg-[#201711] text-[#C9A25B]">
                    <ShoppingBag size={26} />
                  </span>
                  <p className="mt-5 font-display text-xl text-[#E3C180]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B8A896]">
                    Add multiple bottles from our cellar to book together in one quick WhatsApp order.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="slr-btn-gold mt-7 cursor-pointer px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    Browse Bottles
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 rounded-2xl border border-[#C9A25B]/20 bg-[#130D09] p-3.5"
                    >
                      <div className="h-24 w-[72px] shrink-0 overflow-hidden rounded-xl border border-[#C9A25B]/20 bg-[#1A120C]">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold uppercase text-[#C9A25B]">
                            SLR
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A25B]">
                              {item.brand}
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="cursor-pointer rounded-full p-1 text-[#8F7E6C] transition-colors hover:bg-[#2E0E15] hover:text-[#F4B4BF]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-medium leading-snug text-[#F5EFE6]">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-[#9E8E7B]">
                            {item.packLabel} · {item.volume}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#C9A25B]/30 bg-[#1A120C] p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1F17]"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#F5EFE6]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#E3C180] hover:bg-[#2A1F17]"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <span className="text-sm font-semibold tabular-nums text-[#E3C180]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#C9A25B]/22 bg-[#130D09] px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:py-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#C9B9A3]">Items total</span>
                  <span className="font-display text-xl font-semibold tabular-nums text-[#E3C180]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8F7E6C]">
                  Delivery charge, if any, is confirmed on WhatsApp.
                </p>

                <div className="mt-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={onProceedToCheckout}
                    className="slr-btn-gold inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    Book Now ({totalCount})
                    <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="cursor-pointer py-1.5 text-[11px] font-medium text-[#8F7E6C] transition-colors hover:text-[#F4B4BF]"
                  >
                    Clear bag
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
