import { calculateHaversineDistance, getDistanceScore, estimateArrivalTimeMinutes } from './distance.js';

export const ACTIVE_BOOKING_STATUSES = ['MATCHED', 'ACCEPTED', 'REASSIGNED', 'IN_PROGRESS'];

/**
 * Collects IDs of workers who currently hold an active assigned booking.
 */
export function getBusyWorkerIds(bookings) {
  const busyIds = new Set();
  if (!Array.isArray(bookings)) return busyIds;

  for (const booking of bookings) {
    if (!booking || !ACTIVE_BOOKING_STATUSES.includes(booking.status)) continue;
    const assignedId =
      booking.assignedWorkerId ||
      (booking.status === 'REASSIGNED' ? booking.backupWorker?.id : booking.primaryWorker?.id);
    if (assignedId) {
      busyIds.add(assignedId);
    }
  }
  return busyIds;
}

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
 *
 * Standby Auto-Assignment:
 * - Workers listed in `busyWorkerIds` already hold an active booking.
 * - Their availability score is penalized and any free, available standby worker
 *   is automatically ranked ahead so tasks are dispatched without stalling.
 */
export function rankWorkersForBooking(workers, bookingRequest) {
  const {
    serviceCategory,
    customerLat,
    customerLon,
    isEmergency = false,
    busyWorkerIds = [],
  } = bookingRequest;

  const busySet = busyWorkerIds instanceof Set ? busyWorkerIds : new Set(busyWorkerIds);

  const weights = isEmergency
    ? {
        distance: 0.35,
        availability: 0.25,
        skill: 0.25,
        rating: 0.10,
        workload: 0.05,
      }
    : {
        skill: 0.40,
        distance: 0.25,
        availability: 0.15,
        rating: 0.10,
        workload: 0.10,
      };

  const evaluateWorker = (worker, ignoreBusy = false) => {
    // 1. Skill Match Score (0 - 100)
    const hasDirectSkill = worker.skills.some(
      (s) =>
        s.toLowerCase().includes(serviceCategory.toLowerCase()) ||
        serviceCategory.toLowerCase().includes(s.toLowerCase())
    );
    const skillScore = hasDirectSkill ? 100 : worker.skills.length > 0 ? 50 : 20;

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
    const isBusy = !ignoreBusy && busySet.has(worker.id);
    let availabilityScore = worker.is_available ? 100 : 0;
    if (isBusy) {
      availabilityScore = 10;
    } else if (isEmergency && !worker.emergency_eligible) {
      availabilityScore = 30;
    }

    // 4. Rating Score (0 - 100)
    const ratingScore = Math.min(100, Math.round((worker.rating / 5.0) * 100));

    // 5. Cooperative Workload Balance Score (0 - 100)
    let workloadScore = 100 - worker.current_workload * 12;
    workloadScore = Math.max(20, Math.min(100, workloadScore));

    const compositeScore = Math.round(
      weights.skill * skillScore +
        weights.distance * distanceScore +
        weights.availability * availabilityScore +
        weights.rating * ratingScore +
        weights.workload * workloadScore
    );

    return {
      worker,
      compositeScore,
      distanceKm,
      etaMinutes,
      isEmergency,
      isBusy: busySet.has(worker.id),
      breakdown: {
        skillScore,
        distanceScore,
        availabilityScore,
        ratingScore,
        workloadScore,
        weights,
      },
    };
  };

  // Baseline ranking without busy penalty to identify if the ideal worker was skipped
  const baseline = workers.map((w) => evaluateWorker(w, true));
  baseline.sort((a, b) => b.compositeScore - a.compositeScore);
  const idealPrimary = baseline[0] || null;

  const evaluated = workers.map((w) => evaluateWorker(w, false));

  // Free & available workers strictly rank ahead of workers with an active booking
  evaluated.sort((a, b) => {
    const aFree = !a.isBusy && a.worker.is_available ? 1 : 0;
    const bFree = !b.isBusy && b.worker.is_available ? 1 : 0;
    if (aFree !== bFree) return bFree - aFree;
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    return (a.worker.current_workload || 0) - (b.worker.current_workload || 0);
  });

  const primary = evaluated[0] || null;

  const autoAssignedToStandby = Boolean(
    primary &&
      idealPrimary &&
      primary.worker.id !== idealPrimary.worker.id &&
      busySet.has(idealPrimary.worker.id) &&
      !primary.isBusy
  );

  const busyWorkerNames = evaluated
    .filter((entry) => entry.isBusy)
    .map((entry) => entry.worker.name);

  const enriched = evaluated.map((entry) => ({
    ...entry,
    reason: generateCooperativeReason(
      entry,
      isEmergency,
      autoAssignedToStandby && entry.worker.id === primary?.worker.id,
      idealPrimary?.worker?.name || ''
    ),
  }));

  return {
    rankedList: enriched,
    primaryWorker: enriched[0] || null,
    backupWorker: enriched[1] || null,
    autoAssignedToStandby,
    reassignedFromWorkerName: autoAssignedToStandby ? idealPrimary?.worker?.name || '' : '',
    busyWorkerNames,
  };
}

function generateCooperativeReason(entry, isEmergency, isStandbyAutoPick, busyPrimaryName) {
  if (entry.isBusy) {
    return `Currently busy on another active task — held as fallback while a free standby technician is dispatched.`;
  }
  if (isStandbyAutoPick && busyPrimaryName) {
    return `Standby Auto-Assigned: ${busyPrimaryName} already has an active task, so this job was routed directly to you (${entry.distanceKm} km away).`;
  }
  if (isEmergency) {
    return `Immediate Emergency Dispatch: Only ${entry.distanceKm} km away with rapid on-call readiness.`;
  }
  return `Optimal Cooperative Balance: Top skill match, close proximity (${entry.distanceKm} km), and fair daily workload allocation.`;
}
