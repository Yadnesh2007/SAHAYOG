import React from 'react';
import { Award, MapPin, CheckCircle, Star, Scale, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function WorkerScoreCard({ workerMatch, isPrimary = true, isAutoStandby = false }) {
  const { t, getCategoryLabel } = useLanguage();
  if (!workerMatch) return null;

  const { worker, compositeScore, distanceKm, etaMinutes, breakdown, reason, isBusy } = workerMatch;

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isPrimary
          ? 'bg-white dark:bg-slate-900 border-slate-800 dark:border-slate-200 shadow-xs ring-1 ring-slate-800 dark:ring-slate-200'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-2xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={worker.avatar}
            alt={worker.name}
            className="w-12 h-12 rounded-lg object-cover border border-slate-300 dark:border-slate-700"
          />
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{worker.name}</h3>
              {worker.is_verified && (
                <ShieldCheck className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" title="Cooperative Certified" />
              )}
              {isPrimary && (
                <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
                  {t('score.primary')}
                </span>
              )}
              {!isPrimary && (
                <span className="px-2 py-0.2 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {t('score.backup')}
                </span>
              )}
              {isAutoStandby && (
                <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  {t('score.standbyAutoBadge')}
                </span>
              )}
              {isBusy && (
                <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                  {t('score.busyBadge')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {worker.skills.map((sk) => getCategoryLabel(sk)).join(', ')} • {t('score.yrsExp', { yrs: worker.experienceYears })}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100">
            <span className="text-base font-bold font-mono">{compositeScore}%</span>
          </div>
          <p className="text-[9px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wider">
            {t('score.allocationScore')}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-4 gap-2 my-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[10px] mb-0.5">
            <MapPin className="w-3 h-3 text-slate-700 dark:text-slate-300" />
            <span>{t('score.distance')}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">{distanceKm} km</span>
          <span className="block text-[9px] text-slate-400">~{etaMinutes}m ETA</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[10px] mb-0.5">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>{t('score.rating')}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">{worker.rating} ⭐</span>
          <span className="block text-[9px] text-slate-400">{t('score.reviews', { count: worker.totalRatingsCount })}</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[10px] mb-0.5">
            <Scale className="w-3 h-3 text-slate-700 dark:text-slate-300" />
            <span>{t('score.workload')}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">{t('score.activeCount', { count: worker.current_workload })}</span>
          <span className="block text-[9px] text-slate-400">{t('score.balanced')}</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[10px] mb-0.5">
            <Award className="w-3 h-3 text-slate-700 dark:text-slate-300" />
            <span>{t('score.rate')}</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-slate-100">₹{worker.hourlyRate}/hr</span>
          <span className="block text-[9px] text-slate-400">{t('score.standard')}</span>
        </div>
      </div>

      {/* Breakdown */}
      {breakdown && (
        <div className="space-y-1.5 mt-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
          <div className="flex justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1 text-[11px]">
            <span>{t('score.breakdownTitle')}</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              {t('score.stdLabel')}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600 dark:text-slate-400">{t('score.skillMatch', { wt: Math.round(breakdown.weights?.skill * 100) })}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{breakdown.skillScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-800 dark:bg-slate-200 h-full rounded-full" style={{ width: `${breakdown.skillScore}%` }} />
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600 dark:text-slate-400">{t('score.proximityMatch', { wt: Math.round(breakdown.weights?.distance * 100) })}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{breakdown.distanceScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-700 dark:bg-slate-300 h-full rounded-full" style={{ width: `${breakdown.distanceScore}%` }} />
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600 dark:text-slate-400">{t('score.workloadMatch', { wt: Math.round(breakdown.weights?.workload * 100) })}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{breakdown.workloadScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-600 dark:bg-slate-400 h-full rounded-full" style={{ width: `${breakdown.workloadScore}%` }} />
            </div>
          </div>
        </div>
      )}

      {reason && (
        <div className="mt-2.5 flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
          <CheckCircle className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300 flex-shrink-0 mt-0.5" />
          <span className="leading-tight">{reason}</span>
        </div>
      )}
    </div>
  );
}
