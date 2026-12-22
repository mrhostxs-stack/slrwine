import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import { PageRoute } from '../data/catalog';

export type CookieConsentChoice = 'accepted' | 'essential' | null;

interface CookieBannerProps {
  visible: boolean;
  onChoose: (choice: 'accepted' | 'essential') => void;
  onClose: () => void;
  onNavigate: (page: PageRoute) => void;
}

export function CookieBanner({
  visible,
  onChoose,
  onClose,
  onNavigate,
}: CookieBannerProps) {
  const [showPrefs, setShowPrefs] = useState(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 22 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-3xl border border-[#C9A25B]/40 bg-[#18110C]/96 p-5 text-[#F5EFE6] shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:bottom-6 sm:left-6 sm:right-auto sm:mx-0"
          role="dialog"
          aria-label="Cookie preferences"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A25B]/40 bg-[#231912] text-[#E3C180]">
                <Cookie size={16} />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-[#F5EFE6]">
                  Cookies &amp; Privacy
                </p>
                <p className="text-[11px] text-[#B8A896]">
                  Manage your preferences on slrspirits.com
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cookie banner"
              className="cursor-pointer rounded-full p-1 text-[#8F7E6C] hover:bg-[#2A1E15] hover:text-[#E3C180]"
            >
              <X size={15} />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#C9B9A3]">
            We use essential cookies to keep age verification and your cellar bag working smoothly. Optional cookies help us improve browsing experience. Read our{' '}
            <button
              type="button"
              onClick={() => {
                onNavigate('privacy-policy');
                onClose();
              }}
              className="cursor-pointer text-[#E3C180] underline underline-offset-2 hover:text-[#F5EFE6]"
            >
              Privacy Policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => {
                onNavigate('cookie-policy');
                onClose();
              }}
              className="cursor-pointer text-[#E3C180] underline underline-offset-2 hover:text-[#F5EFE6]"
            >
              Cookie Policy
            </button>
            .
          </p>

          {showPrefs && (
            <div className="mt-3 space-y-2 rounded-2xl border border-[#C9A25B]/20 bg-[#130D09] p-3.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#F5EFE6]">Essential Cookies</span>
                <span className="text-[#5EF097]">Always On</span>
              </div>
              <p className="text-[#9E8E7B]">
                Required for your shopping bag, age gate, and saving consent settings.
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#C9A25B]/15 pt-2">
                <span className="font-semibold text-[#F5EFE6]">
                  Optional Analytics &amp; Preferences
                </span>
                <span className="text-[#C9A25B]">Choose below</span>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onChoose('accepted')}
              className="slr-btn-gold cursor-pointer px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => onChoose('essential')}
              className="slr-btn-glass cursor-pointer px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em]"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => setShowPrefs((v) => !v)}
              className="cursor-pointer px-2 py-1 text-[11px] font-medium text-[#B8A896] underline-offset-4 hover:text-[#E3C180] hover:underline"
            >
              {showPrefs ? 'Hide details' : 'Preferences'}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
