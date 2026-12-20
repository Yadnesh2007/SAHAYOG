import { calculateHaversineDistance, getDistanceScore, estimateArrivalTimeMinutes } from './distance.js';

/**
 * Intelligent Cooperative Worker Matching Engine
 * 
 * Standard Weights:
 * - Skill Match: 40%
 * - Proximity Distance: 25%
 * - Immediate Availability: 15%
 * - Rating Score: 10%
 * - Workload Balance: 10% (Cooperative fairness factor)
 * 
 * Emergency Mode Weights:
 * - Proximity Distance: 35%
 * - Availability: 25%
 * - Skill Match: 25%
 * - Rating Score: 10%
 * - Workload Balance: 5%
 */
export function rankWorkersForBooking(workers, bookingRequest) {
  const {
    serviceCategory,
    customerLat,
    customerLon,
    isEmergency = false,
  } = bookingRequest;

  const evaluated = workers.map(worker => {
    // 1. Skill Match Score (0 - 100)
    const hasDirectSkill = worker.skills.some(s => 
      s.toLowerCase().includes(serviceCategory.toLowerCase()) ||
      serviceCategory.toLowerCase().includes(s.toLowerCase())
    );
    const skillScore = hasDirectSkill ? 100 : (worker.skills.length > 0 ? 50 : 20);

    // 2. Distance & Proximity Score (0 - 100)
    const distanceKm = calculateHaversineDistance(
      customerLat,
      customerLon,
      worker.latitude,
      worker.longitude
    );
    const distanceScore = getDistanceScore(distanceKm);
    const etaMinutes = estimateArrivalTimeMinutes(distanceKm);

    // 3. Availability Score (0 - 100)
    let availabilityScore = worker.is_available ? 100 : 0;
    if (isEmergency && !worker.emergency_eligible) {
      availabilityScore = 30;
    }

    // 4. Rating Score (0 - 100)
    // Ratings are out of 5.0 (e.g. 4.8 -> 96%)
    const ratingScore = Math.min(100, Math.round((worker.rating / 5.0) * 100));

    // 5. Cooperative Workload Balance Score (0 - 100)
    // Fewer active jobs today -> Higher fairness score
    // 0 jobs: 100, 1 job: 90, 2 jobs: 80, 4+ jobs: 50
    let workloadScore = 100 - (worker.current_workload * 12);
    workloadScore = Math.max(20, Math.min(100, workloadScore));

    // Calculate composite score based on mode
    let compositeScore = 0;
    let weights = {};

    if (isEmergency) {
      weights = {
        distance: 0.35,
        availability: 0.25,
        skill: 0.25,
        rating: 0.10,
        workload: 0.05,
      };
      compositeScore =
        weights.distance * distanceScore +
        weights.availability * availabilityScore +
        weights.skill * skillScore +
        weights.rating * ratingScore +
        weights.workload * workloadScore;
    } else {
      weights = {
        skill: 0.40,
        distance: 0.25,
        availability: 0.15,
        rating: 0.10,
        workload: 0.10,
      };
      compositeScore =
        weights.skill * skillScore +
        weights.distance * distanceScore +
        weights.availability * availabilityScore +
        weights.rating * ratingScore +
        weights.workload * workloadScore;
    }

    compositeScore = Math.round(compositeScore);

    return {
      worker,
      compositeScore,
      distanceKm,
      etaMinutes,
      isEmergency,
      breakdown: {
        skillScore,
        distanceScore,
        availabilityScore,
        ratingScore,
        workloadScore,
        weights,
      },
      reason: generateCooperativeReason(worker, distanceKm, compositeScore, isEmergency)
    };
  });

  // Sort descending by matching score
  evaluated.sort((a, b) => b.compositeScore - a.compositeScore);

  const primary = evaluated[0] || null;
  const backup = evaluated[1] || null;

  return {
    rankedList: evaluated,
    primaryWorker: primary,
    backupWorker: backup,
  };
}

function generateCooperativeReason(worker, distanceKm, score, isEmergency) {
  if (isEmergency) {
    return `Immediate Emergency Dispatch: Only ${distanceKm} km away with rapid on-call readiness.`;
  }
  return `Optimal Cooperative Balance: Top skill match, close proximity (${distanceKm} km), and fair daily workload allocation.`;
}
