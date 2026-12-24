import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { ContactSettings, StoreLocation } from '../data/catalog';

interface StoreLocatorViewProps {
  stores: StoreLocation[];
  contact: ContactSettings;
  initialStoreId?: string | null;
}

function createGoldPinIcon(active: boolean) {
  const fill = active ? '#F0D7A2' : '#C9A25B';
  const stroke = active ? '#6E1423' : '#130D09';
  const size = active ? 38 : 30;
  return L.divIcon({
    className: 'slr-gold-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 2],
    html: `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,0.75))"><path d="M18 2C11.1 2 5.5 7.5 5.5 14.3C5.5 23.1 18 34 18 34C18 34 30.5 23.1 30.5 14.3C30.5 7.5 24.9 2 18 2Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/><circle cx="18" cy="14" r="4.8" fill="#130D09"/></svg>`,
  });
}

export function StoreLocatorView({
  stores,
  contact,
  initialStoreId = null,
}: StoreLocatorViewProps) {
  const [cityFilter, setCityFilter] = useState('ALL');
  const [activeId, setActiveId] = useState<string>(
    initialStoreId || stores[0]?.id || ''
  );

  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  useEffect(() => {
    if (initialStoreId) {
      setActiveId(initialStoreId);
    }
  }, [initialStoreId]);

  const cities = useMemo(() => {
    const uniq = Array.from(new Set(stores.map((s) => s.city)));
    return ['ALL', ...uniq];
  }, [stores]);

  const visibleStores = useMemo(
    () =>
      cityFilter === 'ALL' ? stores : stores.filter((s) => s.city === cityFilter),
    [stores, cityFilter]
  );

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      center: [28.48, 77.12],
      zoom: 11,
      scrollWheelZoom: false,
    });
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 19,
      }
    ).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    visibleStores.forEach((store) => {
      const marker = L.marker([store.lat, store.lng], {
        icon: createGoldPinIcon(store.id === activeId),
      }).addTo(map);

      marker.bindPopup(
        `<div style="min-width:190px;padding:4px 2px">
          <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#C9A25B;font-weight:600">${store.city}</div>
          <div style="font-family:Cinzel,serif;font-size:14px;color:#F5EFE6;margin-top:3px;font-weight:600">${store.name}</div>
          <div style="font-size:11px;color:#B8A896;margin-top:4px;line-height:1.4">${store.address}</div>
          <div style="font-size:11px;color:#E3C180;margin-top:6px">${store.hours}</div>
        </div>`
      );

      marker.on('click', () => {
        setActiveId(store.id);
      });

      markersRef.current[store.id] = marker;
    });

    const target = visibleStores.find((s) => s.id === activeId);
    if (target) {
      map.flyTo([target.lat, target.lng], 13, { duration: 0.7 });
      markersRef.current[target.id]?.openPopup();
    } else if (visibleStores.length > 0) {
      const bounds = L.latLngBounds(visibleStores.map((s) => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [visibleStores, activeId]);

  return (
    <div className="min-h-dvh bg-[#130D09] pb-24 pt-[clamp(5.5rem,8vw,8rem)] text-[#F5EFE6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-12 2xl:max-w-[1600px]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-6"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C9A25B] sm:text-[11px] sm:tracking-[0.3em]">
              Find a Flagship Cellar
            </p>
            <h1 className="slr-gold-text mt-2.5 font-display text-[clamp(1.85rem,4vw,3.85rem)] font-semibold uppercase tracking-[0.04em] sm:mt-3 sm:tracking-[0.05em]">
              Store Locator
            </h1>
          </div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#B8A896] sm:tracking-[0.18em]">
            Concierge Desk ·{' '}
            <span className="tabular-nums text-[#E3C180]">{contact.phone}</span>
          </p>
        </motion.div>

        {/* City filter bar (swipeable on mobile) */}
        <div className="slr-no-scrollbar -mx-4 mt-8 flex flex-nowrap gap-5 overflow-x-auto border-b border-[#C9A25B]/20 px-4 sm:mx-0 sm:mt-10 sm:gap-6 sm:px-0">
          {cities.map((c) => {
            const active = cityFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={`relative cursor-pointer whitespace-nowrap pb-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors sm:tracking-[0.18em] ${
                  active
                    ? 'text-[#E3C180]'
                    : 'text-[#8F7E6C] hover:text-[#F5EFE6]'
                }`}
              >
                {c === 'ALL' ? 'All Cities' : c}
                {active && (
                  <motion.span
                    layoutId="slr-city-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C9A25B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-12 lg:gap-8">
          {/* Directory Column */}
          <div className="order-2 flex flex-col gap-3.5 pr-0 sm:gap-4 lg:order-1 lg:col-span-5 lg:max-h-[580px] lg:overflow-y-auto lg:pr-1">
            {visibleStores.map((store, idx) => {
              const selected = store.id === activeId;
              return (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: Math.min(idx * 0.06, 0.28), ease: [0.16, 1, 0.3, 1] }}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveId(store.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveId(store.id);
                  }}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 sm:p-5 ${
                    selected
                      ? 'border-[#C9A25B] bg-[#201711] shadow-[0_14px_32px_rgba(0,0,0,0.5)]'
                      : 'border-[#C9A25B]/18 bg-[#1A120C] hover:border-[#C9A25B]/45'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9A25B]">
                        {store.city}, {store.state}
                        {store.flagship ? ' · Flagship' : ''}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-medium text-[#F5EFE6]">
                        {store.name}
                      </h2>
                    </div>
                    <MapPin
                      size={16}
                      className={selected ? 'text-[#E3C180]' : 'text-[#8F7E6C]'}
                    />
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#B8A896]">
                    {store.address}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] tabular-nums text-[#C9B9A3]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={12} className="text-[#C9A25B]" />
                      {store.hours}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone size={12} className="text-[#C9A25B]" />
                      {store.phone}
                    </span>
                  </div>

                  <a
                    href={store.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="slr-btn-glass mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em]"
                  >
                    Open in Google Maps
                    <ExternalLink size={11} />
                  </a>
                </motion.div>
              );
            })}
          </div>

          {/* Dark Mode CartoDB Leaflet Map */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="slr-map relative order-1 h-[300px] overflow-hidden rounded-3xl border border-[#C9A25B]/30 bg-[#1A120C] sm:h-[460px] lg:order-2 lg:col-span-7 lg:h-[clamp(520px,64vh,720px)]"
          >
            <div ref={mapElRef} className="h-full w-full" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
