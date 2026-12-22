import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSETS } from '../data/catalog';
import { BrandCrest } from './BrandCrest';

interface AgeGateProps {
  onVerified: () => void;
}

export function AgeGate({ onVerified }: AgeGateProps) {
  const [opening, setOpening] = useState(false);
  const [denied, setDenied] = useState(false);

  const handleConfirm = () => {
    setDenied(false);
    setOpening(true);
    window.setTimeout(() => {
      onVerified();
    }, 980);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#0E0906]"
      style={{ perspective: '1600px' }}
    >
      {/* Inner cellar ambient glow unveiled as the carved doors part */}
      <motion.div
        animate={{ opacity: opening ? 1 : 0.25 }}
        transition={{ duration: 0.7 }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(201,162,91,0.34) 0%, rgba(110,20,35,0.28) 38%, #0E0906 78%)',
        }}
      />

      {/* Left carved walnut & brass door panel */}
      <motion.div
        initial={{ rotateY: 0 }}
        animate={{ rotateY: opening ? -86 : 0 }}
        transition={{ duration: 1.05, ease: [0.65, 0, 0.25, 1] }}
        style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
        className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#C9A25B]/35 bg-[#1C120B] shadow-[16px_0_48px_rgba(0,0,0,0.85)]"
      >
        <div
          className="h-full w-[200%] bg-cover bg-center"
          style={{ backgroundImage: `url(${ASSETS.ageGateDoors})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0906]/60 via-[#0E0906]/25 to-[#0E0906]/70" />
      </motion.div>

      {/* Right carved walnut & brass door panel */}
      <motion.div
        initial={{ rotateY: 0 }}
        animate={{ rotateY: opening ? 86 : 0 }}
        transition={{ duration: 1.05, ease: [0.65, 0, 0.25, 1] }}
        style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
        className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#C9A25B]/35 bg-[#1C120B] shadow-[-16px_0_48px_rgba(0,0,0,0.85)]"
      >
        <div
          className="h-full w-[200%] -translate-x-1/2 bg-cover bg-center"
          style={{ backgroundImage: `url(${ASSETS.ageGateDoors})` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0E0906]/60 via-[#0E0906]/25 to-[#0E0906]/70" />
      </motion.div>

      {/* Vertical amber seam flare as doors swing open */}
      <motion.div
        initial={{ opacity: 0, scaleX: 0.4 }}
        animate={{
          opacity: opening ? [0, 1, 0.35] : 0,
          scaleX: opening ? [0.4, 3.2, 6] : 0.4,
        }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#F2DAAB] to-transparent blur-md"
      />

      {/* Center prompt floating over the carved double doors */}
      <AnimatePresence>
        {!opening && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mx-3 max-h-[94dvh] w-full max-w-xl overflow-y-auto px-5 py-8 text-center sm:mx-4 sm:px-8 sm:py-12"
          >
            {/* Dark feathered backdrop so carved brass relief frames the crisp typography */}
            <div
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  'radial-gradient(ellipse 72% 72% at 50% 50%, rgba(15,10,7,0.88) 0%, rgba(15,10,7,0.62) 60%, transparent 100%)',
              }}
            />

            <div className="mx-auto mb-4 flex justify-center drop-shadow-[0_8px_28px_rgba(201,162,91,0.38)] sm:mb-5">
              <span className="inline-flex sm:hidden">
                <BrandCrest size={58} />
              </span>
              <span className="hidden sm:inline-flex">
                <BrandCrest size={72} />
              </span>
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#E3C180] sm:text-[11px] sm:tracking-[0.32em]">
              SLR Spirits · Private Cellar
            </p>

            <h1 className="mt-3 font-display text-[clamp(1.55rem,3.4vw,3.1rem)] font-semibold uppercase leading-[1.18] tracking-[0.04em] text-[#F5EFE6] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:mt-4 sm:tracking-[0.06em]">
              Are You of Legal Drinking Age?
            </h1>

            <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#E5D8C5] sm:mt-4 sm:text-sm">
              Enter a world of rare single malts, grand cru wines, and artisanal spirits reserved for guests of legal age.
            </p>

            {denied ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto mt-7 max-w-md border border-[#9E2438]/60 bg-[#2A0D12]/90 px-6 py-5 text-sm text-[#F5EFE6]"
              >
                <p className="font-display text-base font-medium text-[#F0D7A2]">
                  We appreciate your honesty.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#E5D8C5]">
                  SLR Spirits is dedicated to responsible enjoyment. Please return once you meet the legal drinking age in your jurisdiction.
                </p>
                <button
                  type="button"
                  onClick={() => setDenied(false)}
                  className="mt-4 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E3C180] underline underline-offset-4 hover:text-[#F5EFE6]"
                >
                  Back to entrance
                </button>
              </motion.div>
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="slr-btn-gold min-h-[50px] w-full cursor-pointer px-10 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] sm:w-auto"
                >
                  Yes, Explore Now
                </button>
                <button
                  type="button"
                  onClick={() => setDenied(true)}
                  className="slr-btn-glass min-h-[50px] w-full cursor-pointer px-10 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] sm:w-auto"
                >
                  No, I&apos;m Not
                </button>
              </div>
            )}

            <p className="mt-8 text-[10px] uppercase tracking-[0.26em] text-[#B8A896]">
              Drink Responsibly · slrspirits.com
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
