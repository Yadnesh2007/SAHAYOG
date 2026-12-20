// Haversine Distance Formula & Locality Presets (Pune / Pimpri-Chinchwad Region)

export const NEIGHBORHOODS = {
  Pimpri: { name: 'Pimpri Colony', lat: 18.6279, lng: 73.8010 },
  Chinchwad: { name: 'Chinchwad Gaon', lat: 18.6340, lng: 73.7890 },
  Nigdi: { name: 'Nigdi Pradhikaran', lat: 18.6534, lng: 73.7745 },
  Hinjewadi: { name: 'Hinjewadi IT Park', lat: 18.5912, lng: 73.7389 },
  Wakad: { name: 'Wakad Bridge', lat: 18.6015, lng: 73.7663 },
  Baner: { name: 'Baner High Street', lat: 18.5590, lng: 73.7868 },
  Kothrud: { name: 'Kothrud Depot', lat: 18.5074, lng: 73.8077 },
};

/**
 * Calculates distance between two coordinates in Kilometers using Haversine formula
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // 1 decimal place (e.g. 1.8 km)
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Converts distance into a 0-100 proximity score
 * Distance ≤ 2 km → 100
 * Distance ≤ 5 km → 80
 * Distance ≤ 10 km → 60
 * Distance > 10 km → 30
 */
export function getDistanceScore(distanceKm) {
  if (distanceKm <= 2.0) return 100;
  if (distanceKm <= 5.0) return 80;
  if (distanceKm <= 10.0) return 60;
  return 30;
}

/**
 * Estimates arrival time based on distance in Pune traffic (avg 20 km/h city speed)
 */
export function estimateArrivalTimeMinutes(distanceKm) {
  const baseMinutes = 5; // dispatch setup
  const travelMinutes = Math.round((distanceKm / 20) * 60);
  return Math.max(8, baseMinutes + travelMinutes);
}

/**
 * Finds the nearest configured Pimpri-Chinchwad / Pune neighborhood preset
 * for any live GPS latitude/longitude pair.
 */
export function findNearestNeighborhood(lat, lng) {
  const entries = Object.entries(NEIGHBORHOODS);
  let best = {
    key: entries[0][0],
    ...entries[0][1],
    distanceKm: calculateHaversineDistance(lat, lng, entries[0][1].lat, entries[0][1].lng),
  };

  for (let i = 1; i < entries.length; i += 1) {
    const [key, place] = entries[i];
    const dist = calculateHaversineDistance(lat, lng, place.lat, place.lng);
    if (dist < best.distanceKm) {
      best = { key, ...place, distanceKm: dist };
    }
  }
  return best;
}

/**
 * Formats coordinates safely to 4 decimal places for compact display.
 */
export function formatCoords(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return '';
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

/**
 * Linearly moves a coordinate toward a target coordinate by `fraction` (0 to 1).
 * Used for smooth en-route live tracking preview when real device GPS isn't moving.
 */
export function interpolateCoordinates(fromLat, fromLng, toLat, toLng, fraction = 0.25) {
  const t = Math.max(0, Math.min(1, fraction));
  return {
    lat: Math.round((fromLat + (toLat - fromLat) * t) * 100000) / 100000,
    lng: Math.round((fromLng + (toLng - fromLng) * t) * 100000) / 100000,
  };
}
