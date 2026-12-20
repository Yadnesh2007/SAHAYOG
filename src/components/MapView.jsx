import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  NEIGHBORHOODS,
  calculateHaversineDistance,
  findNearestNeighborhood,
  formatCoords,
} from '../utils/distance';
import { escapeHtml } from '../utils/exportReceipt';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { MapPin, Layers, LocateFixed, Radio } from 'lucide-react';

function createMarkerIcon(color, text = '', isCustomer = false, isPulsing = false) {
  const pulseRing = isPulsing
    ? `<span style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:${isCustomer ? '38px' : '34px'};height:${isCustomer ? '38px' : '34px'};border-radius:50%;background:${color};opacity:0.35;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>`
    : '';
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
        ${pulseRing}
        <div style="position:relative;background-color: ${color}; width: ${isCustomer ? '38px' : '34px'}; height: ${isCustomer ? '38px' : '34px'}; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px;">
          ${escapeHtml(text)}
        </div>
        <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid ${color}; margin-top: -1px;"></div>
      </div>
    `,
    iconSize: [40, 48],
    iconAnchor: [20, 46],
    popupAnchor: [0, -42],
  });
}

export function MapView({
  workers = [],
  customerLocation = { lat: 18.6279, lng: 73.8010, label: 'Pimpri Residence' },
  onSelectWorker,
  selectedWorkerId,
  routeToWorkerId = null,
  onLocationChange,
  showRadius = true,
  showLiveButton = true,
  height = '420px',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const circleRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const routeLineRef = useRef(null);
  const markersRef = useRef([]);
  const hasCenteredRef = useRef(false);
  const onSelectWorkerRef = useRef(onSelectWorker);

  useEffect(() => {
    onSelectWorkerRef.current = onSelectWorker;
  }, [onSelectWorker]);

  const [radiusKm, setRadiusKm] = useState(5);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('Pimpri');
  const [localLiveError, setLocalLiveError] = useState('');
  const { position: gpsPosition, status: gpsStatus, isTracking, startTracking, stopTracking } =
    useLiveLocation();

  const activeCustomerLoc =
    gpsPosition && isTracking
      ? {
          lat: gpsPosition.lat,
          lng: gpsPosition.lng,
          label: `Live GPS (${gpsPosition.wardName})`,
          accuracy: gpsPosition.accuracy,
          isLive: true,
        }
      : customerLocation;

  // Initialize & update Leaflet map without violently resetting zoom on live ticks
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [activeCustomerLoc.lat, activeCustomerLoc.lng],
        zoom: 13,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
      hasCenteredRef.current = true;
    }

    const map = mapInstanceRef.current;

    // Clear old dynamic layers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }
    if (accuracyCircleRef.current) {
      accuracyCircleRef.current.remove();
      accuracyCircleRef.current = null;
    }
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    // Add Customer Marker
    const customerIcon = createMarkerIcon('#2563eb', '🏠', true, Boolean(activeCustomerLoc.isLive));
    const customerMarker = L.marker([activeCustomerLoc.lat, activeCustomerLoc.lng], {
      icon: customerIcon,
    })
      .addTo(map)
      .bindPopup(`
        <div style="font-family: sans-serif; padding: 4px;">
          <strong style="color: #1e40af; font-size: 13px;">${activeCustomerLoc.isLive ? 'Live Customer GPS' : 'Customer Location'}</strong>
          <p style="margin: 2px 0 0 0; font-size: 11px; color: #475569;">${escapeHtml(activeCustomerLoc.label || 'Your Location')}</p>
          <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b; font-family: monospace;">${escapeHtml(formatCoords(activeCustomerLoc.lat, activeCustomerLoc.lng))}${activeCustomerLoc.accuracy ? ` (±${escapeHtml(activeCustomerLoc.accuracy)}m)` : ''}</p>
        </div>
      `);
    markersRef.current.push(customerMarker);

    // Optional GPS Accuracy Ring
    if (activeCustomerLoc.accuracy && activeCustomerLoc.accuracy > 15) {
      accuracyCircleRef.current = L.circle([activeCustomerLoc.lat, activeCustomerLoc.lng], {
        radius: Math.min(activeCustomerLoc.accuracy, 500),
        color: '#0ea5e9',
        fillColor: '#38bdf8',
        fillOpacity: 0.14,
        weight: 1,
      }).addTo(map);
    }

    // Proximity Radius Circle
    if (showRadius) {
      circleRef.current = L.circle([activeCustomerLoc.lat, activeCustomerLoc.lng], {
        radius: radiusKm * 1000,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: '4, 4',
      }).addTo(map);
    }

    // Add Worker Markers & optional live route polyline
    workers.forEach((w, index) => {
      const dist = calculateHaversineDistance(
        activeCustomerLoc.lat,
        activeCustomerLoc.lng,
        w.latitude,
        w.longitude
      );
      const isTrackedTarget = routeToWorkerId ? w.id === routeToWorkerId : w.id === selectedWorkerId;
      const isLiveWorker = Boolean(w.lastLocationAt);
      const isPrimary = index === 0;
      const isBackup = index === 1;

      const markerColor = isTrackedTarget
        ? '#059669'
        : isPrimary
        ? '#059669'
        : isBackup
        ? '#d97706'
        : '#64748b';
      const label = isTrackedTarget ? 'LIVE' : isPrimary ? '1' : isBackup ? '2' : '3';

      const workerIcon = createMarkerIcon(markerColor, label, false, isLiveWorker);
      const marker = L.marker([w.latitude, w.longitude], { icon: workerIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; min-width: 175px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; gap: 6px;">
              <strong style="font-size: 13px; color: #0f172a;">${escapeHtml(w.name)}</strong>
              <span style="background: ${isLiveWorker ? '#dcfce7' : '#e0f2fe'}; color: ${isLiveWorker ? '#166534' : '#0369a1'}; font-size: 9px; font-weight: bold; padding: 2px 6px; border-radius: 9999px;">
                ${isLiveWorker ? (w.liveSource === 'simulated' ? 'DEMO LIVE' : 'GPS LIVE') : isPrimary ? 'Primary' : isBackup ? 'Standby' : 'Co-op'}
              </span>
            </div>
            <p style="margin: 0; font-size: 11px; color: #475569;">Skills: ${escapeHtml((w.skills || []).slice(0, 2).join(', '))}</p>
            <p style="margin: 3px 0 0 0; font-size: 10px; color: #64748b; font-family: monospace;">${escapeHtml(formatCoords(w.latitude, w.longitude))}</p>
            <div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 11px; font-weight: 600; color: #334155;">
              <span>📍 ${dist} km away</span>
              <span>⭐ ${escapeHtml(w.rating)}</span>
            </div>
            <button id="btn-select-${escapeHtml(w.id)}" style="width: 100%; margin-top: 8px; background: #0f172a; color: white; border: none; border-radius: 6px; padding: 5px; font-size: 11px; font-weight: bold; cursor: pointer;">
              Select Worker
            </button>
          </div>
        `);

      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-select-${w.id}`);
        if (btn && onSelectWorkerRef.current) {
          btn.onclick = () => onSelectWorkerRef.current(w);
        }
      });

      markersRef.current.push(marker);

      // Draw live polyline to the active tracked worker
      if (isTrackedTarget) {
        routeLineRef.current = L.polyline(
          [
            [w.latitude, w.longitude],
            [activeCustomerLoc.lat, activeCustomerLoc.lng],
          ],
          {
            color: '#059669',
            weight: 3.5,
            opacity: 0.85,
            dashArray: '8, 6',
          }
        ).addTo(map);
      }
    });

    if (!hasCenteredRef.current) {
      map.setView([activeCustomerLoc.lat, activeCustomerLoc.lng], 13);
      hasCenteredRef.current = true;
    }
  }, [
    activeCustomerLoc.lat,
    activeCustomerLoc.lng,
    activeCustomerLoc.label,
    activeCustomerLoc.accuracy,
    activeCustomerLoc.isLive,
    workers,
    radiusKm,
    showRadius,
    selectedWorkerId,
    routeToWorkerId,
  ]);

  // Smoothly pan when parent explicitly changes customer location coordinates
  useEffect(() => {
    if (mapInstanceRef.current && typeof customerLocation?.lat === 'number') {
      mapInstanceRef.current.panTo([customerLocation.lat, customerLocation.lng], {
        animate: true,
        duration: 0.6,
      });
    }
  }, [customerLocation?.lat, customerLocation?.lng]);

  // Cleanup map instance on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleNeighborhoodChange = (neighborhoodKey) => {
    setSelectedNeighborhood(neighborhoodKey);
    const place = NEIGHBORHOODS[neighborhoodKey];
    if (place && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([place.lat, place.lng], 13, { duration: 1.0 });
    }
    if (place && onLocationChange) {
      onLocationChange({
        lat: place.lat,
        lng: place.lng,
        accuracy: null,
        wardKey: neighborhoodKey,
        wardName: place.name,
        source: 'preset',
      });
    }
  };

  const handleToggleLiveGps = () => {
    setLocalLiveError('');
    if (isTracking) {
      stopTracking();
      return;
    }

    const started = startTracking((coords) => {
      const nearest = findNearestNeighborhood(coords.lat, coords.lng);
      setSelectedNeighborhood(nearest.key);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([coords.lat, coords.lng], 14, { duration: 0.9 });
      }
      if (onLocationChange) {
        onLocationChange(coords);
      }
    });

    if (!started) {
      setLocalLiveError('GPS is not supported in this browser.');
    }
  };

  const anyLiveWorker = workers.some((w) => Boolean(w.lastLocationAt));

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900">
      {/* Map Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-md text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-700 dark:text-slate-300" />
          <select
            value={selectedNeighborhood}
            onChange={(e) => handleNeighborhoodChange(e.target.value)}
            aria-label="Select neighborhood"
            className="px-2 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 font-medium focus:outline-none focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400"
          >
            {Object.keys(NEIGHBORHOODS).map((n) => (
              <option key={n} value={n} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                {NEIGHBORHOODS[n].name}
              </option>
            ))}
          </select>

          {showLiveButton && (
            <button
              type="button"
              onClick={handleToggleLiveGps}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition-colors border whitespace-nowrap ${
                isTracking
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
              }`}
            >
              {isTracking ? (
                <>
                  <Radio className="w-3 h-3 animate-pulse" />
                  <span>{gpsStatus === 'locating' ? 'Locating…' : 'Live GPS On'}</span>
                </>
              ) : (
                <>
                  <LocateFixed className="w-3 h-3" />
                  <span>Use Live GPS</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {showRadius && (
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                {[2, 5, 10].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setRadiusKm(km)}
                    className={`px-2 py-0.5 rounded-md font-semibold text-[11px] transition-all ${
                      radiusKm === km
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {km}km
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium border-l border-slate-200 dark:border-slate-700 pl-3">
            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Primary
            </span>
            <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Standby
            </span>
          </div>
        </div>
      </div>

      {/* Inline Live GPS error feedback if browser blocks location */}
      {(localLiveError || gpsStatus === 'denied' || gpsStatus === 'error') && (
        <div className="absolute top-20 left-3 right-3 z-[400] px-3 py-1.5 rounded-lg bg-red-50/95 dark:bg-red-950/90 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-[11px] font-medium shadow-xs">
          {localLiveError || 'Location access unavailable. Check browser permissions or select a ward.'}
        </div>
      )}

      {/* Compact Live Coordinates Overlay */}
      <div className="absolute bottom-3 left-3 z-[400] px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-mono flex items-center gap-1.5 backdrop-blur-xs shadow-sm">
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isTracking || anyLiveWorker || activeCustomerLoc.isLive
              ? 'bg-emerald-400 animate-pulse'
              : 'bg-slate-400'
          }`}
        />
        <span>{formatCoords(activeCustomerLoc.lat, activeCustomerLoc.lng)}</span>
        {activeCustomerLoc.accuracy && (
          <span className="text-emerald-300">±{activeCustomerLoc.accuracy}m</span>
        )}
      </div>

      {/* Leaflet Container */}
      <div ref={mapContainerRef} style={{ height, width: '100%', zIndex: 1 }} />
    </div>
  );
}
