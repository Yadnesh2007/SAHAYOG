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
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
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
 * Estimates arrival time based on distance in Pune traffic (avg 18 km/h city speed)
 */
export function estimateArrivalTimeMinutes(distanceKm) {
  const baseMinutes = 5; // dispatch setup
  const travelMinutes = Math.round((distanceKm / 20) * 60);
  return Math.max(8, baseMinutes + travelMinutes);
}
