import React, { useMemo, useState } from 'react';
import { Calculator, Copy, Check, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SERVICES_CATALOG } from '../data/servicesData';
import {
  PAYOUT_CONSTANTS,
  RATING_TIERS,
  SIMULATOR_PRESETS,
  calculateCooperativePayout,
  getDefaultSimulatorInputs,
  buildPayoutSummaryText,
} from '../utils/payoutSimulator';

function formatInr(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

export function CooperativePayoutSimulator({ worker }) {
  const { t, getServiceNameByRaw } = useLanguage();
  const [inputs, setInputs] = useState(() => getDefaultSimulatorInputs(worker, SERVICES_CATALOG));
  const [activePreset, setActivePreset] = useState('standard');
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copied' | 'error'

  const result = useMemo(
    () => calculateCooperativePayout(inputs, SERVICES_CATALOG),
    [inputs]
  );

  const updateField = (patch) => {
    setActivePreset(null);
    setInputs((prev) => {
      const next = { ...prev, ...patch };
      if (next.emergencyJobs > next.jobsPerDay) {
        next.emergencyJobs = next.jobsPerDay;
      }
      return next;
    });
  };

  const applyPreset = (presetKey) => {
    const preset = SIMULATOR_PRESETS[presetKey];
    if (!preset) return;
    setActivePreset(presetKey);
    setInputs((prev) => ({
      ...prev,
      ...preset,
    }));
  };

  const handleReset = () => {
    setInputs(getDefaultSimulatorInputs(worker, SERVICES_CATALOG));
    setActivePreset('standard');
    setCopyState('idle');
  };

  const handleCopySummary = async () => {
    const summaryText = buildPayoutSummaryText({
      result,
      workerName: worker?.name || '',
      serviceName: getServiceNameByRaw(result.service.name),
    });
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summaryText);
        setCopyState('copied');
      } else {
        setCopyState('error');
      }
    } catch {
      setCopyState('error');
    }
    window.setTimeout(() => setCopyState('idle'), 2400);
  };

  const comparisonMax = Math.max(result.coopDailyNet, result.commercialDailyNet, 1);
  const coopScale = Math.max(0.08, Math.min(1, result.coopDailyNet / comparisonMax));
  const commercialScale = Math.max(0.08, Math.min(1, result.commercialDailyNet / comparisonMax));

  const presetOptions = [
    { key: 'light', label: t('payoutSim.presetLight') },
    { key: 'standard', label: t('payoutSim.presetStandard') },
    { key: 'peak', label: t('payoutSim.presetPeak') },
  ];

  return (
    <section
      aria-labelledby="payout-simulator-heading"
      className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-6"
    >
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
            <h2
              id="payout-simulator-heading"
              className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 font-heading"
            >
              {t('payoutSim.title')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t('payoutSim.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Scenario Presets */}
          <div
            role="group"
            aria-label={t('payoutSim.title')}
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            {presetOptions.map((preset) => (
              <button
                key={preset.key}
                type="button"
                aria-pressed={activePreset === preset.key}
                onClick={() => applyPreset(preset.key)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100 ${
                  activePreset === preset.key
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('payoutSim.resetProfile')}</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3.5 py-1.5 min-h-[40px] rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {copyState === 'copied' ? (
              <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-700" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copyState === 'copied'
                ? t('payoutSim.copiedSummary')
                : t('payoutSim.copySummary')}
            </span>
          </button>
        </div>
      </div>

      {copyState === 'error' && (
        <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-400">
          {t('payoutSim.copyFailed')}
        </p>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Interactive Inputs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Service selector */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="sim-service-select"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                {t('payoutSim.serviceLabel')}
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {t('payoutSim.serviceRateMeta', {
                  rate: result.baseRate,
                  duration: result.service.estimatedDuration,
                })}
              </span>
            </div>
            <select
              id="sim-service-select"
              value={result.inputs.serviceId}
              onChange={(e) => updateField({ serviceId: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
            >
              {SERVICES_CATALOG.map((svc) => (
                <option key={svc.id} value={svc.id} className="bg-white dark:bg-slate-900">
                  {getServiceNameByRaw(svc.name)} — ₹{svc.basePrice}
                </option>
              ))}
            </select>
          </div>

          {/* Sliders */}
          <div className="space-y-5 pt-1">
            {/* Jobs per day */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-jobs-slider"
                  className="font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t('payoutSim.jobsPerDayLabel')}
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {t('payoutSim.jobsUnit', { count: result.inputs.jobsPerDay })}
                </span>
              </div>
              <input
                id="sim-jobs-slider"
                type="range"
                min={PAYOUT_CONSTANTS.MIN_JOBS_PER_DAY}
                max={PAYOUT_CONSTANTS.MAX_JOBS_PER_DAY}
                step={1}
                value={result.inputs.jobsPerDay}
                onChange={(e) => updateField({ jobsPerDay: Number(e.target.value) })}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-slate-900 dark:accent-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100"
              />
              <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                <span>{PAYOUT_CONSTANTS.MIN_JOBS_PER_DAY}</span>
                <span>{PAYOUT_CONSTANTS.MAX_JOBS_PER_DAY}</span>
              </div>
            </div>

            {/* Emergency dispatches */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-emergency-slider"
                  className="font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t('payoutSim.emergencyJobsLabel')}
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {t('payoutSim.jobsUnit', { count: result.inputs.emergencyJobs })}
                </span>
              </div>
              <input
                id="sim-emergency-slider"
                type="range"
                min={0}
                max={result.inputs.jobsPerDay}
                step={1}
                value={result.inputs.emergencyJobs}
                onChange={(e) => updateField({ emergencyJobs: Number(e.target.value) })}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-emerald-700 dark:accent-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {t('payoutSim.emergencyHint')}
              </p>
            </div>

            {/* Working days per month */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-days-slider"
                  className="font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t('payoutSim.workingDaysLabel')}
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {t('payoutSim.daysUnit', { count: result.inputs.workingDaysPerMonth })}
                </span>
              </div>
              <input
                id="sim-days-slider"
                type="range"
                min={PAYOUT_CONSTANTS.MIN_WORKING_DAYS}
                max={PAYOUT_CONSTANTS.MAX_WORKING_DAYS}
                step={1}
                value={result.inputs.workingDaysPerMonth}
                onChange={(e) => updateField({ workingDaysPerMonth: Number(e.target.value) })}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-slate-900 dark:accent-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100"
              />
            </div>

            {/* Commercial fee benchmark */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-fee-slider"
                  className="font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t('payoutSim.commercialFeeLabel')}
                </label>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {result.inputs.commercialFeePercent}%
                </span>
              </div>
              <input
                id="sim-fee-slider"
                type="range"
                min={PAYOUT_CONSTANTS.MIN_COMMERCIAL_FEE_PERCENT}
                max={PAYOUT_CONSTANTS.MAX_COMMERCIAL_FEE_PERCENT}
                step={1}
                value={result.inputs.commercialFeePercent}
                onChange={(e) => updateField({ commercialFeePercent: Number(e.target.value) })}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-slate-600 dark:accent-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 dark:focus-visible:ring-slate-200"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {t('payoutSim.commercialFeeHint')}
              </p>
            </div>
          </div>

          {/* Cooperative Bonus Toggles */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {t('payoutSim.bonusesHeading')}
            </h3>

            <label
              htmlFor="sim-standby-toggle"
              className="flex items-start justify-between gap-3 py-2 cursor-pointer"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t('payoutSim.standbyToggleTitle')}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  {t('payoutSim.standbyToggleSub')}
                </span>
              </div>
              <input
                id="sim-standby-toggle"
                type="checkbox"
                checked={result.inputs.standbyShift}
                onChange={(e) => updateField({ standbyShift: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-emerald-700 dark:accent-emerald-400 shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-600"
              />
            </label>

            <label
              htmlFor="sim-proof-toggle"
              className="flex items-start justify-between gap-3 py-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t('payoutSim.proofToggleTitle')}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  {t('payoutSim.proofToggleSub')}
                </span>
              </div>
              <input
                id="sim-proof-toggle"
                type="checkbox"
                checked={result.inputs.verifiedProofBonus}
                onChange={(e) => updateField({ verifiedProofBonus: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-emerald-700 dark:accent-emerald-400 shrink-0 focus-visible:ring-2 focus-visible:ring-emerald-600"
              />
            </label>

            {/* Rating surplus tier segmented control */}
            <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                {t('payoutSim.ratingTierLabel')}
              </span>
              <div
                role="group"
                aria-label={t('payoutSim.ratingTierLabel')}
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {RATING_TIERS.map((tier) => {
                  const isActive = result.inputs.ratingTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => updateField({ ratingTier: tier.id })}
                      className={`px-2 py-2 min-h-[40px] rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100 ${
                        isActive
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {t(`payoutSim.tiers.${tier.labelKey}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Live Payout Readout, Comparison & Transparent Breakdown */}
        <div className="lg:col-span-7 lg:pl-8 lg:border-l border-slate-200 dark:border-slate-800 space-y-6">
          {/* Primary Focal Anchor */}
          <div className="space-y-2 pb-5 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('payoutSim.dailyTakeHomeLabel')}
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div
                aria-live="polite"
                className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums"
              >
                {formatInr(result.coopDailyNet)}
              </div>
              <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {t('payoutSim.advantagePill', {
                  amount: result.dailyAdvantage.toLocaleString('en-IN'),
                })}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {t('payoutSim.zeroCommissionMeta', {
                bonuses: result.totalBonuses.toLocaleString('en-IN'),
              })}
            </p>
          </div>

          {/* 4-Column Projection Strip (clean dividers, no nested cards) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t('payoutSim.weeklyLabel')}
              </span>
              <span className="block text-lg font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
                {formatInr(result.weeklyCoopNet)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t('payoutSim.monthlyLabel', { days: result.inputs.workingDaysPerMonth })}
              </span>
              <span className="block text-lg font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
                {formatInr(result.monthlyCoopNet)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t('payoutSim.commissionSavedLabel')}
              </span>
              <span className="block text-lg font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
                {formatInr(result.monthlyCommissionSaved)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {t('payoutSim.hourlyRateLabel')}
              </span>
              <span className="block text-lg font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
                {formatInr(result.estimatedHourlyRate)}
              </span>
              <span className="block text-[10px] text-slate-400 tabular-nums">
                {t('payoutSim.hoursMeta', { hours: result.totalShiftHours })}
              </span>
            </div>
          </div>

          {/* Cooperative vs Commercial App Bar Comparison (compositor scaleX) */}
          <div className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {t('payoutSim.compareHeading')}
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {t('payoutSim.compareCoop')}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatInr(result.coopDailyNet)}
                  </span>
                </div>
                <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full w-full rounded bg-emerald-700 dark:bg-emerald-500 origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${coopScale})` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {t('payoutSim.compareCommercial', {
                      fee: result.inputs.commercialFeePercent,
                    })}
                  </span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    {formatInr(result.commercialDailyNet)}
                  </span>
                </div>
                <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full w-full rounded bg-slate-400 dark:bg-slate-500 origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${commercialScale})` }}
                  />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {t('payoutSim.compareDiffNote', {
                saved: result.commissionSavedDaily.toLocaleString('en-IN'),
                bonuses: result.totalBonuses.toLocaleString('en-IN'),
              })}
            </p>
          </div>

          {/* Itemized Transparent Breakdown Table */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {t('payoutSim.breakdownHeading')}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">{t('payoutSim.breakdownHeading')}</th>
                    <th className="py-2 px-3 font-semibold">{t('payoutSim.breakdownFormulaHeader')}</th>
                    <th className="py-2 pl-3 text-right font-semibold">{t('payoutSim.breakdownAmountHeader')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.lineItems.map((item) => {
                    const isCommission = item.type === 'commission';
                    const isBonusActive = item.type === 'bonus' && item.amount > 0;
                    return (
                      <tr key={item.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200 font-medium">
                          {t(`payoutSim.items.${item.key}`)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {item.formula}
                        </td>
                        <td
                          className={`py-2.5 pl-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                            isCommission
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : isBonusActive
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.type === 'bonus' && item.amount > 0
                            ? `+${formatInr(item.amount)}`
                            : formatInr(item.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="border-t-2 border-slate-200 dark:border-slate-700">
                  <tr>
                    <td
                      colSpan={2}
                      className="py-3 pr-3 font-bold text-slate-900 dark:text-slate-100"
                    >
                      {t('payoutSim.breakdownTotalLabel')}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatInr(result.coopDailyNet)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              {t('payoutSim.disclaimer')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
