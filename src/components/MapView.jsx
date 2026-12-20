import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { NEIGHBORHOODS, calculateHaversineDistance } from '../utils/distance';
import { MapPin, Layers } from 'lucide-react';

export function MapView({
  workers = [],
  customerLocation = { lat: 18.6279, lng: 73.8010, label: 'Pimpri Residence' },
  onSelectWorker,
  selectedWorkerId,
  showRadius = true,
  height = '420px',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const circleRef = useRef(null);
  const markersRef = useRef([]);
  const onSelectWorkerRef = useRef(onSelectWorker);

  useEffect(() => {
    onSelectWorkerRef.current = onSelectWorker;
  }, [onSelectWorker]);

  const [radiusKm, setRadiusKm] = useState(5);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('Pimpri');

  // Custom SVG Icons for markers
  const createMarkerIcon = (color, text = '', isCustomer = false) => {
    return L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
          <div style="background-color: ${color}; width: ${isCustomer ? '38px' : '34px'}; height: ${isCustomer ? '38px' : '34px'}; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px;">
            ${text}
          </div>
          <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid ${color}; margin-top: -1px;"></div>
        </div>
      `,
      iconSize: [40, 48],
      iconAnchor: [20, 46],
      popupAnchor: [0, -42],
    });
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [customerLocation.lat, customerLocation.lng],
        zoom: 13,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    if (circleRef.current) {
      circleRef.current.remove();
    }

    // Add Customer Marker
    const customerIcon = createMarkerIcon('#2563eb', '🏠', true);
    const customerMarker = L.marker([customerLocation.lat, customerLocation.lng], { icon: customerIcon })
      .addTo(map)
      .bindPopup(`
        <div style="font-family: sans-serif; padding: 4px;">
          <strong style="color: #1e40af; font-size: 13px;">Customer Location</strong>
          <p style="margin: 2px 0 0 0; font-size: 11px; color: #475569;">${customerLocation.label || 'Your Location'}</p>
        </div>
      `);
    markersRef.current.push(customerMarker);

    // Add Proximity Radius Circle
    if (showRadius) {
      circleRef.current = L.circle([customerLocation.lat, customerLocation.lng], {
        radius: radiusKm * 1000,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        weight: 1.5,
        dashArray: '4, 4',
      }).addTo(map);
    }

    // Add Worker Markers
    workers.forEach((w, index) => {
      const dist = calculateHaversineDistance(
        customerLocation.lat,
        customerLocation.lng,
        w.latitude,
        w.longitude
      );
      const isPrimary = index === 0;
      const isBackup = index === 1;

      const markerColor = isPrimary ? '#059669' : isBackup ? '#d97706' : '#64748b';
      const label = isPrimary ? '1' : isBackup ? '2' : '3';

      const workerIcon = createMarkerIcon(markerColor, label, false);
      const marker = L.marker([w.latitude, w.longitude], { icon: workerIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; min-width: 170px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
              <strong style="font-size: 13px; color: #0f172a;">${w.name}</strong>
              <span style="background: #e0f2fe; color: #0369a1; font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 9999px;">
                ${isPrimary ? 'Primary (94%)' : isBackup ? 'Backup (82%)' : 'Co-op Worker'}
              </span>
            </div>
            <p style="margin: 0; font-size: 11px; color: #475569;">Skills: ${w.skills.slice(0, 2).join(', ')}</p>
            <div style="display: flex; justify-content: space-between; margin-top: 6px; font-size: 11px; font-weight: 600; color: #334155;">
              <span>📍 ${dist} km away</span>
              <span>⭐ ${w.rating}</span>
            </div>
            <button id="btn-select-${w.id}" style="width: 100%; margin-top: 8px; background: #2563eb; color: white; border: none; border-radius: 6px; padding: 5px; font-size: 11px; font-weight: bold; cursor: pointer;">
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
    });

    // Center map
    map.setView([customerLocation.lat, customerLocation.lng], 13);
  }, [customerLocation, workers, radiusKm, showRadius, selectedWorkerId]);

  const handleNeighborhoodChange = (neighborhoodKey) => {
    setSelectedNeighborhood(neighborhoodKey);
    const place = NEIGHBORHOODS[neighborhoodKey];
    if (place && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([place.lat, place.lng], 13, { duration: 1.2 });
    }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white">
      {/* Map Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-md text-xs">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-brand-600" />
          <span className="font-semibold text-slate-700">Neighborhood:</span>
          <select
            value={selectedNeighborhood}
            onChange={(e) => handleNeighborhoodChange(e.target.value)}
            className="px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            {Object.keys(NEIGHBORHOODS).map((n) => (
              <option key={n} value={n}>
                {NEIGHBORHOODS[n].name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-600">Proximity Radius:</span>
            <div className="flex bg-slate-100 p-0.5 rounded-lg">
              {[2, 5, 10].map((km) => (
                <button
                  key={km}
                  onClick={() => setRadiusKm(km)}
                  className={`px-2 py-0.5 rounded-md font-semibold text-[11px] transition-all ${
                    radiusKm === km
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {km}km
                </button>
              ))}
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium border-l border-slate-200 pl-3">
            <span className="flex items-center gap-1 text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Primary
            </span>
            <span className="flex items-center gap-1 text-amber-700">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Backup
            </span>
          </div>
        </div>
      </div>

      {/* Leaflet Container */}
      <div ref={mapContainerRef} style={{ height, width: '100%', zIndex: 1 }} />
    </div>
  );
}
