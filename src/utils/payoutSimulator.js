import { SERVICES_CATALOG } from '../data/servicesData.js';

export const PAYOUT_CONSTANTS = {
  EMERGENCY_BONUS_PER_JOB: 100,
  STANDBY_READINESS_CREDIT: 150,
  VERIFIED_PROOF_BONUS_PER_JOB: 40,
  TRAVEL_BUFFER_MINUTES: 15,
  MIN_JOBS_PER_DAY: 1,
  MAX_JOBS_PER_DAY: 8,
  MIN_COMMERCIAL_FEE_PERCENT: 15,
  MAX_COMMERCIAL_FEE_PERCENT: 30,
  DEFAULT_COMMERCIAL_FEE_PERCENT: 22,
  MIN_WORKING_DAYS: 10,
  MAX_WORKING_DAYS: 28,
  DEFAULT_WORKING_DAYS: 24,
  DAYS_PER_WEEK: 6,
};

export const RATING_TIERS = [
  { id: 'standard', minRating: 0, rate: 0, labelKey: 'standard' },
  { id: 'verified', minRating: 4.5, rate: 0.05, labelKey: 'verified' },
  { id: 'top', minRating: 4.8, rate: 0.08, labelKey: 'top' },
];

export const SIMULATOR_PRESETS = {
  light: {
    jobsPerDay: 2,
    emergencyJobs: 0,
    standbyShift: false,
    verifiedProofBonus: true,
    workingDaysPerMonth: 20,
  },
  standard: {
    jobsPerDay: 4,
    emergencyJobs: 1,
    standbyShift: false,
    verifiedProofBonus: true,
    workingDaysPerMonth: 24,
  },
  peak: {
    jobsPerDay: 6,
    emergencyJobs: 2,
    standbyShift: true,
    verifiedProofBonus: true,
    workingDaysPerMonth: 26,
  },
};

function clamp(value, min, max, fallback) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, Math.round(numeric)));
}

export function parseEstimatedMinutes(durationStr) {
  const match = String(durationStr || '').match(/(\d+)/);
  const parsed = match ? Number(match[1]) : 60;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 60;
}

export function getRatingTierForScore(rating) {
  const numeric = Number(rating);
  if (!Number.isFinite(numeric)) return 'standard';
  if (numeric >= 4.8) return 'top';
  if (numeric >= 4.5) return 'verified';
  return 'standard';
}

export function getDefaultServiceForWorker(worker, catalog = SERVICES_CATALOG) {
  const skills = Array.isArray(worker?.skills) ? worker.skills : [];
  for (const skill of skills) {
    const normalized = String(skill).toLowerCase();
    const match = catalog.find(
      (s) =>
        s.category.toLowerCase().includes(normalized) ||
        normalized.includes(s.category.toLowerCase()) ||
        s.name.toLowerCase().includes(normalized)
    );
    if (match) return match;
  }
  return catalog[0];
}

export function getDefaultSimulatorInputs(worker, catalog = SERVICES_CATALOG) {
  const defaultService = getDefaultServiceForWorker(worker, catalog);
  return {
    serviceId: defaultService?.id || 's1',
    jobsPerDay: SIMULATOR_PRESETS.standard.jobsPerDay,
    emergencyJobs: SIMULATOR_PRESETS.standard.emergencyJobs,
    standbyShift: SIMULATOR_PRESETS.standard.standbyShift,
    verifiedProofBonus: SIMULATOR_PRESETS.standard.verifiedProofBonus,
    ratingTier: getRatingTierForScore(worker?.rating),
    commercialFeePercent: PAYOUT_CONSTANTS.DEFAULT_COMMERCIAL_FEE_PERCENT,
    workingDaysPerMonth: PAYOUT_CONSTANTS.DEFAULT_WORKING_DAYS,
  };
}

export function clampSimulatorInputs(raw = {}, catalog = SERVICES_CATALOG) {
  const fallbackService = catalog[0];
  const service = catalog.find((s) => s.id === raw.serviceId) || fallbackService;
  const jobsPerDay = clamp(
    raw.jobsPerDay,
    PAYOUT_CONSTANTS.MIN_JOBS_PER_DAY,
    PAYOUT_CONSTANTS.MAX_JOBS_PER_DAY,
    SIMULATOR_PRESETS.standard.jobsPerDay
  );
  const emergencyJobs = clamp(
    raw.emergencyJobs,
    0,
    jobsPerDay,
    Math.min(SIMULATOR_PRESETS.standard.emergencyJobs, jobsPerDay)
  );
  const commercialFeePercent = clamp(
    raw.commercialFeePercent,
    PAYOUT_CONSTANTS.MIN_COMMERCIAL_FEE_PERCENT,
    PAYOUT_CONSTANTS.MAX_COMMERCIAL_FEE_PERCENT,
    PAYOUT_CONSTANTS.DEFAULT_COMMERCIAL_FEE_PERCENT
  );
  const workingDaysPerMonth = clamp(
    raw.workingDaysPerMonth,
    PAYOUT_CONSTANTS.MIN_WORKING_DAYS,
    PAYOUT_CONSTANTS.MAX_WORKING_DAYS,
    PAYOUT_CONSTANTS.DEFAULT_WORKING_DAYS
  );
  const validTier = RATING_TIERS.find((tier) => tier.id === raw.ratingTier) || RATING_TIERS[0];

  return {
    serviceId: service.id,
    jobsPerDay,
    emergencyJobs,
    standbyShift: Boolean(raw.standbyShift),
    verifiedProofBonus: Boolean(raw.verifiedProofBonus),
    ratingTier: validTier.id,
    commercialFeePercent,
    workingDaysPerMonth,
  };
}

/**
 * Pure transparent calculation of daily cooperative payouts and zero-commission
 * bonuses compared with a typical commercial gig marketplace.
 */
export function calculateCooperativePayout(rawInputs = {}, catalog = SERVICES_CATALOG) {
  const inputs = clampSimulatorInputs(rawInputs, catalog);
  const service = catalog.find((s) => s.id === inputs.serviceId) || catalog[0];
  const tier = RATING_TIERS.find((item) => item.id === inputs.ratingTier) || RATING_TIERS[0];

  const baseRate = Number(service.basePrice) || 0;
  const baseFare = baseRate * inputs.jobsPerDay;
  const emergencyBonus = inputs.emergencyJobs * PAYOUT_CONSTANTS.EMERGENCY_BONUS_PER_JOB;
  const standbyCredit = inputs.standbyShift ? PAYOUT_CONSTANTS.STANDBY_READINESS_CREDIT : 0;
  const proofBonus = inputs.verifiedProofBonus
    ? inputs.jobsPerDay * PAYOUT_CONSTANTS.VERIFIED_PROOF_BONUS_PER_JOB
    : 0;
  const ratingBonus = Math.round(baseFare * tier.rate);

  const totalBonuses = emergencyBonus + standbyCredit + proofBonus + ratingBonus;
  const grossCustomerBill = baseFare + emergencyBonus;
  const coopDailyNet = baseFare + totalBonuses;

  const commercialFeeAmount = Math.round(grossCustomerBill * (inputs.commercialFeePercent / 100));
  const commercialDailyNet = grossCustomerBill - commercialFeeAmount;
  const dailyAdvantage = coopDailyNet - commercialDailyNet;

  const weeklyCoopNet = coopDailyNet * PAYOUT_CONSTANTS.DAYS_PER_WEEK;
  const monthlyCoopNet = coopDailyNet * inputs.workingDaysPerMonth;
  const monthlyCommercialNet = commercialDailyNet * inputs.workingDaysPerMonth;
  const monthlyCommissionSaved = commercialFeeAmount * inputs.workingDaysPerMonth;
  const monthlyAdvantage = dailyAdvantage * inputs.workingDaysPerMonth;

  const jobMinutes = parseEstimatedMinutes(service.estimatedDuration);
  const totalShiftHours = (inputs.jobsPerDay * (jobMinutes + PAYOUT_CONSTANTS.TRAVEL_BUFFER_MINUTES)) / 60;
  const estimatedHourlyRate = totalShiftHours > 0 ? Math.round(coopDailyNet / totalShiftHours) : coopDailyNet;

  const lineItems = [
    {
      key: 'baseFare',
      amount: baseFare,
      formula: `${inputs.jobsPerDay} × ₹${baseRate}`,
      type: 'base',
    },
    {
      key: 'emergencyBonus',
      amount: emergencyBonus,
      formula: `${inputs.emergencyJobs} × ₹${PAYOUT_CONSTANTS.EMERGENCY_BONUS_PER_JOB}`,
      type: 'bonus',
    },
    {
      key: 'standbyCredit',
      amount: standbyCredit,
      formula: inputs.standbyShift ? `₹${PAYOUT_CONSTANTS.STANDBY_READINESS_CREDIT}` : '₹0',
      type: 'bonus',
    },
    {
      key: 'proofBonus',
      amount: proofBonus,
      formula: inputs.verifiedProofBonus
        ? `${inputs.jobsPerDay} × ₹${PAYOUT_CONSTANTS.VERIFIED_PROOF_BONUS_PER_JOB}`
        : '₹0',
      type: 'bonus',
    },
    {
      key: 'ratingBonus',
      amount: ratingBonus,
      formula: `${Math.round(tier.rate * 100)}% × ₹${baseFare}`,
      type: 'bonus',
    },
    {
      key: 'platformCommission',
      amount: 0,
      formula: '0%',
      type: 'commission',
    },
  ];

  return {
    inputs,
    service,
    tier,
    baseRate,
    baseFare,
    emergencyBonus,
    standbyCredit,
    proofBonus,
    ratingBonus,
    totalBonuses,
    grossCustomerBill,
    coopDailyNet,
    platformCommissionRate: 0,
    commercialFeeAmount,
    commercialDailyNet,
    dailyAdvantage,
    commissionSavedDaily: commercialFeeAmount,
    weeklyCoopNet,
    monthlyCoopNet,
    monthlyCommercialNet,
    monthlyCommissionSaved,
    monthlyAdvantage,
    totalShiftHours: Math.round(totalShiftHours * 10) / 10,
    estimatedHourlyRate,
    lineItems,
  };
}

export function buildPayoutSummaryText({
  result,
  workerName = '',
  serviceName = '',
  generatedAt = new Date().toLocaleString('en-IN'),
}) {
  const { inputs } = result;
  const lines = [
    'SAHAYOG COOPERATIVE PAYOUT SIMULATION',
    '-------------------------------------',
    workerName ? `Technician     : ${workerName}` : null,
    `Service        : ${serviceName || result.service.name}`,
    `Generated      : ${generatedAt}`,
    `Shift Plan     : ${inputs.jobsPerDay} jobs/day (${inputs.emergencyJobs} emergency) · ${inputs.workingDaysPerMonth} days/month`,
    '',
    'DAILY BREAKDOWN (0% COMMISSION)',
    `  Base Fare              : ₹${result.baseFare} (${inputs.jobsPerDay} × ₹${result.baseRate})`,
    `  Emergency Bonus        : ₹${result.emergencyBonus}`,
    `  Standby Readiness      : ₹${result.standbyCredit}`,
    `  Verified Proof Bonus   : ₹${result.proofBonus}`,
    `  Rating Surplus (${Math.round(result.tier.rate * 100)}%)   : ₹${result.ratingBonus}`,
    '  Platform Commission    : ₹0 (0%)',
    `  Daily Take-Home        : ₹${result.coopDailyNet}`,
    '',
    'ZERO-COMMISSION COMPARISON',
    `  Commercial App (-${inputs.commercialFeePercent}%) : ₹${result.commercialDailyNet}/day`,
    `  Commission Retained    : ₹${result.commissionSavedDaily}/day`,
    `  Extra Cooperative Pay  : +₹${result.dailyAdvantage}/day`,
    `  Weekly Projection (6d) : ₹${result.weeklyCoopNet}`,
    `  Monthly Projection     : ₹${result.monthlyCoopNet} (+₹${result.monthlyAdvantage} vs commercial)`,
    `  Est. Effective Hourly  : ₹${result.estimatedHourlyRate}/hr (~${result.totalShiftHours} hrs/day)`,
  ].filter((line) => line !== null);

  return lines.join('\n');
}
