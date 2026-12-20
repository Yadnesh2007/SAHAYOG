import { useCallback, useEffect, useRef, useState } from 'react';
import { findNearestNeighborhood } from '../utils/distance';

/**
 * Maps browser GeolocationPositionError codes to concise, user-friendly messages.
 */
export function formatGeoError(err) {
  if (!err) return 'Unable to fetch live location.';
  if (err.code === 1) return 'Location permission denied. Enable GPS access in your browser.';
  if (err.code === 2) return 'GPS signal unavailable. Check device location settings.';
  if (err.code === 3) return 'Location request timed out. Please try again.';
  return err.message || 'Unable to fetch live location.';
}

function normalizeCoords(geoPos) {
  const lat = Math.round(geoPos.coords.latitude * 100000) / 100000;
  const lng = Math.round(geoPos.coords.longitude * 100000) / 100000;
  const accuracy = geoPos.coords.accuracy ? Math.round(geoPos.coords.accuracy) : null;
  const nearest = findNearestNeighborhood(lat, lng);

  return {
    lat,
    lng,
    accuracy,
    heading: typeof geoPos.coords.heading === 'number' ? geoPos.coords.heading : null,
    speed: typeof geoPos.coords.speed === 'number' ? geoPos.coords.speed : null,
    timestamp: new Date(geoPos.timestamp || Date.now()).toISOString(),
    wardKey: nearest.key,
    wardName: nearest.name,
    wardDistanceKm: nearest.distanceKm,
    source: 'gps',
  };
}

/**
 * Reusable React hook for real-time browser Geolocation (one-shot & continuous watchPosition).
 * Cleans up watches automatically on unmount.
 */
export function useLiveLocation() {
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'locating' | 'live' | 'denied' | 'unsupported' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef(null);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setStatus((prev) => (prev === 'live' || prev === 'locating' ? 'idle' : prev));
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const fetchOnce = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        const msg = 'Live GPS is not supported in this browser.';
        setStatus('unsupported');
        setErrorMessage(msg);
        reject(new Error(msg));
        return;
      }

      setStatus('locating');
      setErrorMessage('');

      navigator.geolocation.getCurrentPosition(
        (geoPos) => {
          const normalized = normalizeCoords(geoPos);
          setPosition(normalized);
          setStatus('live');
          resolve(normalized);
        },
        (err) => {
          const msg = formatGeoError(err);
          setStatus(err?.code === 1 ? 'denied' : 'error');
          setErrorMessage(msg);
          reject(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      );
    });
  }, []);

  const startTracking = useCallback(
    (onUpdate) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        const msg = 'Live GPS is not supported in this browser.';
        setStatus('unsupported');
        setErrorMessage(msg);
        return false;
      }

      // Restart clean if already watching
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }

      setStatus('locating');
      setErrorMessage('');
      setIsTracking(true);

      watchIdRef.current = navigator.geolocation.watchPosition(
        (geoPos) => {
          const normalized = normalizeCoords(geoPos);
          setPosition(normalized);
          setStatus('live');
          setErrorMessage('');
          if (onUpdate) onUpdate(normalized);
        },
        (err) => {
          const msg = formatGeoError(err);
          setStatus(err?.code === 1 ? 'denied' : 'error');
          setErrorMessage(msg);
          if (err?.code === 1) {
            stopTracking();
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 3000,
        }
      );

      return true;
    },
    [stopTracking]
  );

  return {
    position,
    status,
    errorMessage,
    isTracking,
    fetchOnce,
    startTracking,
    stopTracking,
  };
}
