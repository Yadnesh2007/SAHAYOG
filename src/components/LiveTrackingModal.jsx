import React, { useState } from 'react';
import {
  X,
  LocateFixed,
  Navigation,
  Radio,
  Square,
  MapPin,
  Clock,
} from 'lucide-react';
import { MapView } from './MapView';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { useLiveLocation } from '../hooks/useLiveLocation';
import {
  calculateHaversineDistance,
  estimateArrivalTimeMinutes,
  formatCoords,
} from '../utils/distance';

export function LiveTrackingModal({ isOpen, onClose, booking }) {
  const {
    workers,
    simulatingWorkerIds,
    updateBookingCustomerLocation,
    startWorkerRouteSimulation,
    stopWorkerRouteSimulation,
  } = useAppState();
  const { t, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();
  const { fetchOnce, status: gpsStatus, errorMessage: gpsError } = useLiveLocation();
  const [localError, setLocalError] = useState('');

  if (!isOpen || !booking) return null;

  // Always pull the latest live booking/worker coordinates from reactive state
  const activeWorkerId =
    booking.assignedWorkerId ||
    (booking.status === 'REASSIGNED' ? booking.backupWorker?.id : booking.primaryWorker?.id);
  const liveWorker =
    workers.find((w) => w.id === activeWorkerId) ||
    (booking.status === 'REASSIGNED' ? booking.backupWorker : booking.primaryWorker);

  const isSimulating = Boolean(activeWorkerId && simulatingWorkerIds.includes(activeWorkerId));
  const liveDistanceKm = liveWorker
    ? calculateHaversineDistance(
        booking.customerLat,
        booking.customerLon,
        liveWorker.latitude,
        liveWorker.longitude
      )
    : 0;
  const liveEtaMinutes = estimateArrivalTimeMinutes(liveDistanceKm);

  const handleUpdateMyGps = async () => {
    setLocalError('');
    try {
      const coords = await fetchOnce();
      updateBookingCustomerLocation(booking.id, coords);
    } catch {
      setLocalError(t('location.gpsDeniedHint'));
    }
  };

  const handleToggleSimulation = () => {
    if (!activeWorkerId) return;
    if (isSimulating) {
      stopWorkerRouteSimulation(activeWorkerId);
    } else {
      startWorkerRouteSimulation(activeWorkerId, booking.customerLat, booking.customerLon);
    }
  };

  const isWorkerLive = Boolean(liveWorker?.lastLocationAt || isSimulating);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-900 dark:bg-slate-950 text-white px-5 py-3.5 border-b border-transparent dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center">
              <Radio
                className={`w-4 h-4 text-emerald-400 ${isWorkerLive ? 'animate-pulse' : ''}`}
              />
            </div>
            <div>
              <h3 className="text-sm font-bold font-heading">{t('location.trackModalTitle')}</h3>
              <p className="text-[11px] text-slate-300">
                {getServiceNameByRaw(booking.serviceName)} · {booking.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Live KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                {t('location.distanceLabel')}
              </span>
              <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">
                {liveDistanceKm} km
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {t('location.etaLabel')}
              </span>
              <span className="text-base font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                ~{liveEtaMinutes} min
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                {t('location.technicianLabel')}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate block mt-0.5">
                {liveWorker?.name || 'Pending'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                {liveWorker ? formatCoords(liveWorker.latitude, liveWorker.longitude) : '—'}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                {t('location.statusLabel')}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold mt-0.5 ${
                  isWorkerLive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWorkerLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                {isSimulating
                  ? t('location.statusSimulated')
                  : liveWorker?.lastLocationAt
                  ? t('location.statusLive')
                  : t('location.statusStandby')}
              </span>
            </div>
          </div>

          {(localError || gpsError) && (
            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
              {localError || gpsError}
            </div>
          )}

          {/* Live Map with route polyline */}
          <MapView
            workers={liveWorker ? [liveWorker] : workers}
            customerLocation={{
              lat: booking.customerLat,
              lng: booking.customerLon,
              label: `${booking.customerAddress} (${getNeighborhoodLabel(booking.neighborhood)})`,
              accuracy: booking.locationAccuracy,
              isLive: booking.locationSource === 'gps',
            }}
            routeToWorkerId={liveWorker?.id || null}
            showRadius={false}
            showLiveButton={false}
            height="320px"
          />

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono">
                {formatCoords(booking.customerLat, booking.customerLon)}
              </span>
              {booking.locationAccuracy && (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  (±{booking.locationAccuracy}m)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUpdateMyGps}
                disabled={gpsStatus === 'locating'}
                className="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <LocateFixed className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                <span>
                  {gpsStatus === 'locating'
                    ? t('location.locating')
                    : t('location.updateMyGps')}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleSimulation}
                className={`px-3.5 py-2 rounded-lg text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  isSimulating
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                {isSimulating ? (
                  <>
                    <Square className="w-3 h-3 fill-white" />
                    <span>{t('location.stopSimBtn')}</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{t('location.startSimBtn')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
