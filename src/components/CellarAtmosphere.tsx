import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Ultra-slim antique gold scroll progress hairline fixed at the top edge
 * of the viewport (compositor-only scaleX).
 */
export function ScrollProgressHairline() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#7F192B] via-[#E3C180] to-[#F3DCA7] shadow-[0_0_10px_rgba(227,193,128,0.55)]"
    />
  );
}

interface MoteSpec {
  left: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
  drift: string;
}

const DEFAULT_MOTES: MoteSpec[] = [
  { left: '8%', size: 2.5, delay: '0s', duration: '9.5s', opacity: 0.32, drift: '10px' },
  { left: '16%', size: 3.5, delay: '2.4s', duration: '11.2s', opacity: 0.24, drift: '-12px' },
  { left: '25%', size: 2, delay: '4.1s', duration: '8.8s', opacity: 0.36, drift: '8px' },
  { left: '34%', size: 3, delay: '1.2s', duration: '10.6s', opacity: 0.22, drift: '-8px' },
  { left: '43%', size: 2.5, delay: '5.5s', duration: '9.2s', opacity: 0.3, drift: '14px' },
  { left: '53%', size: 3.5, delay: '0.6s', duration: '12.1s', opacity: 0.26, drift: '-10px' },
  { left: '62%', size: 2, delay: '3.3s', duration: '8.4s', opacity: 0.38, drift: '9px' },
  { left: '72%', size: 3, delay: '6.1s', duration: '10.9s', opacity: 0.22, drift: '-14px' },
  { left: '81%', size: 2.5, delay: '1.9s', duration: '9.8s', opacity: 0.34, drift: '11px' },
  { left: '90%', size: 3.5, delay: '4.7s', duration: '11.5s', opacity: 0.24, drift: '-9px' },
];

interface GoldEffervescenceProps {
  className?: string;
  count?: number;
}

/**
 * Lightweight, compositor-only rising champagne/gold micro-bubbles
 * for subtle cellar ambiance over dark espresso studio backdrops.
 */
export function GoldEffervescence({
  className = '',
  count = 10,
}: GoldEffervescenceProps) {
  const motes = DEFAULT_MOTES.slice(0, Math.min(count, DEFAULT_MOTES.length));

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {motes.map((mote, i) => (
        <span
          key={i}
          className="slr-effervesce-mote absolute bottom-0 rounded-full"
          style={{
            left: mote.left,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            opacity: mote.opacity,
            background:
              i % 3 === 0
                ? 'radial-gradient(circle, #FFF3D4 0%, #E3C180 60%, transparent 100%)'
                : 'radial-gradient(circle, #F0D7A2 0%, #C9A25B 55%, transparent 100%)',
            animationDuration: mote.duration,
            animationDelay: mote.delay,
            ['--slr-drift' as string]: mote.drift,
          }}
        />
      ))}
    </div>
  );
}
