import { MessageCircle } from 'lucide-react';
import { ContactSettings } from '../data/catalog';
import { buildWhatsAppLink } from '../lib/cart';

interface WhatsAppFabProps {
  contact: ContactSettings;
  liftOnMobile?: boolean;
}

export function WhatsAppFab({ contact, liftOnMobile = false }: WhatsAppFabProps) {
  const href = buildWhatsAppLink(
    contact,
    'Hello SLR Spirits! I would like to enquire about your wine & spirits collection and availability.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire directly on WhatsApp"
      className={`group fixed right-4 z-40 flex items-center gap-3 sm:bottom-7 sm:right-7 ${
        liftOnMobile
          ? 'bottom-[calc(82px+env(safe-area-inset-bottom))] lg:bottom-7'
          : 'bottom-[max(1rem,env(safe-area-inset-bottom))]'
      }`}
    >
      {/* Floating glossy label revealed on hover (desktop) */}
      <span className="pointer-events-none hidden translate-x-2 rounded-full border border-[#C9A25B]/40 bg-[#1A120C]/95 px-4 py-2 text-xs font-semibold tracking-[0.06em] text-[#F5EFE6] opacity-0 shadow-[0_14px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-flex">
        Enquire on WhatsApp
      </span>

      {/* Circular glossy WhatsApp button with subtle pulse ring */}
      <span className="relative flex h-12 w-12 items-center justify-center sm:h-[60px] sm:w-[60px]">
        <span className="slr-wa-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/55" />
        <span className="slr-btn-whatsapp relative flex h-full w-full items-center justify-center rounded-full">
          <MessageCircle size={22} strokeWidth={2.2} className="drop-shadow-sm sm:h-[26px] sm:w-[26px]" />
        </span>
      </span>
    </a>
  );
}
