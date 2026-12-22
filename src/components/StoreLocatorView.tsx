import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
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
    <div className="min-h-screen bg-[#130D09] pb-24 pt-32 text-[#F5EFE6]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#C9A25B]">
              Find a Flagship Cellar
            </p>
            <h1 className="slr-gold-text mt-3 font-display text-4xl font-semibold uppercase tracking-[0.05em] sm:text-6xl">
              Store Locator
            </h1>
          </div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#B8A896]">
            Concierge Desk ·{' '}
            <span className="tabular-nums text-[#E3C180]">{contact.phone}</span>
          </p>
        </div>

        {/* City filter bar */}
        <div className="mt-10 flex flex-wrap gap-6 border-b border-[#C9A25B]/20 pb-3">
          {cities.map((c) => {
            const active = cityFilter === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={`cursor-pointer border-b-2 pb-2 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                  active
                    ? 'border-[#C9A25B] text-[#E3C180]'
                    : 'border-transparent text-[#8F7E6C] hover:text-[#F5EFE6]'
                }`}
              >
                {c === 'ALL' ? 'All Cities' : c}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Directory Column */}
          <div className="flex max-h-[580px] flex-col gap-4 overflow-y-auto pr-1 lg:col-span-5">
            {visibleStores.map((store) => {
              const selected = store.id === activeId;
              return (
                <div
                  key={store.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveId(store.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveId(store.id);
                  }}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all ${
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
                </div>
              );
            })}
          </div>

          {/* Dark Mode CartoDB Leaflet Map */}
          <div className="slr-map relative min-h-[460px] overflow-hidden rounded-3xl border border-[#C9A25B]/30 bg-[#1A120C] lg:col-span-7">
            <div ref={mapElRef} className="h-full min-h-[560px] w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
