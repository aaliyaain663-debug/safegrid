import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../utils/constants';

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

export function LocationPickerMap({ coords, onPick, height = '260px' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = coords ? [coords.lat, coords.lng] : DEFAULT_MAP_CENTER;
    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: coords ? 15 : DEFAULT_MAP_ZOOM,
      zoomControl: true,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTR,
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    if (onPick) {
      map.on('click', (e) => {
        onPick(e.latlng.lat, e.latlng.lng);
      });
    }

    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!coords) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    const icon = L.divIcon({
      className: 'safegrid-pin-picker',
      html: `
        <div class="sg-marker-pin" style="width:36px;height:36px;">
          <span class="sg-marker-pulse" style="width:34px;height:34px;background:rgba(239,68,68,0.5);"></span>
          <div style="width:18px;height:18px;border-radius:9999px;background:#ef4444;border:3px solid #fff;box-shadow:0 0 14px rgba(239,68,68,0.85);position:relative;z-index:2;"></div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    if (!markerRef.current) {
      markerRef.current = L.marker([coords.lat, coords.lng], { icon }).addTo(map);
    } else {
      markerRef.current.setLatLng([coords.lat, coords.lng]);
    }

    map.setView([coords.lat, coords.lng], Math.max(map.getZoom(), 14), { animate: true });
  }, [coords]);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#071326]"
      style={{ height }}
    >
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute top-3 left-3 z-[400] rounded-lg border border-slate-700/80 bg-[#040b18]/85 px-2.5 py-1 text-[11px] font-medium text-cyan-200 backdrop-blur-md">
        {onPick ? 'Click map to place or adjust emergency pin' : 'Pinned incident coordinates'}
      </div>
    </div>
  );
}
