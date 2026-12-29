import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, getStatusMeta } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';

// Using CARTO Dark Matter tiles (OpenStreetMap data) to match the dark navy command centre aesthetic,
// with graceful fallback if tiles fail to load offline.
const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function createStatusIcon(status, isSelected, isCritical) {
  const meta = getStatusMeta(status);
  const color = meta.color;
  const size = isSelected ? 24 : 18;
  const pulse =
    status !== 'Resolved' && (isCritical || status === 'Pending')
      ? `<span class="sg-marker-pulse" style="width:${size + 14}px;height:${size + 14}px;background:${color}55;"></span>`
      : '';
  const ring = isSelected ? 'border: 3px solid #ffffff;' : 'border: 2px solid #040b18;';
  return L.divIcon({
    className: 'safegrid-custom-marker',
    html: `
      <div class="sg-marker-pin" style="width:${size + 16}px;height:${size + 16}px;">
        ${pulse}
        <div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${color};
          ${ring}
          box-shadow: 0 0 14px ${color}99;
          position:relative;
          z-index:2;
        "></div>
      </div>
    `,
    iconSize: [size + 16, size + 16],
    iconAnchor: [(size + 16) / 2, (size + 16) / 2],
    popupAnchor: [0, -14],
  });
}

export function IncidentMap({
  incidents = [],
  selectedId = null,
  onSelectIncident,
  height = '420px',
  fitToMarkers = true,
  className = '',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTR,
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const mappable = incidents.filter(
      (i) =>
        typeof i.latitude === 'number' &&
        typeof i.longitude === 'number' &&
        !Number.isNaN(i.latitude) &&
        !Number.isNaN(i.longitude)
    );

    const bounds = [];

    mappable.forEach((incident) => {
      const isSelected = incident.id === selectedId;
      const isCritical = incident.priority === 'Critical';
      const statusMeta = getStatusMeta(incident.status);

      const marker = L.marker([incident.latitude, incident.longitude], {
        icon: createStatusIcon(incident.status, isSelected, isCritical),
      });

      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '210px';
      popupEl.innerHTML = `
        <div style="font-family:Inter,sans-serif;line-height:1.4;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#22d3ee;font-weight:600;">
              ${escapeHtml(incident.incident_code)}
            </span>
            <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:${statusMeta.color}25;color:${statusMeta.color};border:1px solid ${statusMeta.color}55;">
              ${escapeHtml(incident.status)}
            </span>
          </div>
          <div style="font-size:13px;font-weight:700;color:#ffffff;margin-bottom:3px;">
            ${escapeHtml(incident.category)}
          </div>
          <div style="font-size:11px;color:#cbd5e1;margin-bottom:4px;">
            ${escapeHtml(incident.location_description)}
          </div>
          <div style="font-size:10px;color:#94a3b8;margin-bottom:8px;">
            Priority: <strong style="color:#f8fafc;">${escapeHtml(incident.priority)}</strong> · ${escapeHtml(formatRelativeTime(incident.created_at))}
          </div>
          ${
            onSelectIncident
              ? `<button type="button" data-incident-id="${escapeHtml(incident.id)}" style="width:100%;padding:6px 10px;border-radius:8px;background:#0891b2;color:#fff;font-size:11px;font-weight:600;border:none;cursor:pointer;">
                   View Details & Manage
                 </button>`
              : ''
          }
        </div>
      `;

      if (onSelectIncident) {
        marker.on('popupopen', () => {
          const btn = popupEl.querySelector('button[data-incident-id]');
          if (btn) {
            btn.onclick = () => onSelectIncident(incident);
          }
        });
        marker.on('click', () => onSelectIncident(incident));
      }

      marker.bindPopup(popupEl);
      marker.addTo(layer);
      bounds.push([incident.latitude, incident.longitude]);

      if (isSelected) {
        map.panTo([incident.latitude, incident.longitude], { animate: true });
      }
    });

    if (fitToMarkers && bounds.length > 0 && !selectedId) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 14, { animate: true });
      } else {
        map.fitBounds(bounds, { padding: [38, 38], maxZoom: 14 });
      }
    }
  }, [incidents, selectedId, onSelectIncident, fitToMarkers]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#071326] ${className}`}
      style={{ height }}
    >
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-1.5 rounded-xl border border-slate-700/80 bg-[#040b18]/85 px-2.5 py-1.5 text-[10px] font-medium text-slate-300 backdrop-blur-md">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-cyan-400" /> Acknowledged
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-blue-400" /> Responding
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Resolved
        </span>
      </div>
    </div>
  );
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
