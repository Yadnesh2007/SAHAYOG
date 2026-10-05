import React from 'react';
import { Award, MapPin, CheckCircle, Star, Scale, ShieldCheck } from 'lucide-react';

export function WorkerScoreCard({ workerMatch, isPrimary = true }) {
  if (!workerMatch) return null;

  const { worker, compositeScore, distanceKm, etaMinutes, breakdown, reason } = workerMatch;

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isPrimary
          ? 'bg-white border-slate-800 shadow-xs ring-1 ring-slate-800'
          : 'bg-white border-slate-200/90 shadow-2xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={worker.avatar}
            alt={worker.name}
            className="w-12 h-12 rounded-lg object-cover border border-slate-300"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{worker.name}</h3>
              {worker.is_verified && (
                <ShieldCheck className="w-3.5 h-3.5 text-slate-700" title="Cooperative Certified" />
              )}
              {isPrimary && (
                <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-slate-900 text-white">
                  Primary Match
                </span>
              )}
              {!isPrimary && (
                <span className="px-2 py-0.2 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  Standby Backup
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {worker.skills.join(', ')} • {worker.experienceYears} yrs experience
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-900">
            <span className="text-base font-bold font-mono">{compositeScore}%</span>
          </div>
          <p className="text-[9px] font-semibold text-slate-400 mt-0.5 uppercase tracking-wider">
            Allocation Score
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-4 gap-2 my-3 pt-3 border-t border-slate-100 text-center text-xs">
        <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-1 text-slate-500 text-[10px] mb-0.5">
            <MapPin className="w-3 h-3 text-slate-700" />
            <span>Distance</span>
          </div>
          <span className="font-bold text-slate-900">{distanceKm} km</span>
          <span className="block text-[9px] text-slate-400">~{etaMinutes}m ETA</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-1 text-slate-500 text-[10px] mb-0.5">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>Rating</span>
          </div>
          <span className="font-bold text-slate-900">{worker.rating} ⭐</span>
          <span className="block text-[9px] text-slate-400">{worker.totalRatingsCount} reviews</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-1 text-slate-500 text-[10px] mb-0.5">
            <Scale className="w-3 h-3 text-slate-700" />
            <span>Workload</span>
          </div>
          <span className="font-bold text-slate-900">{worker.current_workload} Active</span>
          <span className="block text-[9px] text-slate-400">Balanced load</span>
        </div>

        <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-1 text-slate-500 text-[10px] mb-0.5">
            <Award className="w-3 h-3 text-slate-700" />
            <span>Rate</span>
          </div>
          <span className="font-bold text-slate-900">₹{worker.hourlyRate}/hr</span>
          <span className="block text-[9px] text-slate-400">Standard</span>
        </div>
      </div>

      {/* Breakdown */}
      {breakdown && (
        <div className="space-y-1.5 mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
          <div className="flex justify-between text-slate-600 font-semibold mb-1 text-[11px]">
            <span>Mathematical Weighting Breakdown:</span>
            <span className="text-[10px] text-slate-500 font-mono">
              Sahayog Standard
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600">Competency Match ({Math.round(breakdown.weights?.skill * 100)}% wt):</span>
              <span className="font-semibold text-slate-800">{breakdown.skillScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-800 h-full rounded-full" style={{ width: `${breakdown.skillScore}%` }} />
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600">Proximity Distance ({Math.round(breakdown.weights?.distance * 100)}% wt):</span>
              <span className="font-semibold text-slate-800">{breakdown.distanceScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-700 h-full rounded-full" style={{ width: `${breakdown.distanceScore}%` }} />
            </div>

            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600">Fair Workload Index ({Math.round(breakdown.weights?.workload * 100)}% wt):</span>
              <span className="font-semibold text-slate-800">{breakdown.workloadScore}/100</span>
            </div>
            <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
              <div className="bg-slate-600 h-full rounded-full" style={{ width: `${breakdown.workloadScore}%` }} />
            </div>
          </div>
        </div>
      )}

      {reason && (
        <div className="mt-2.5 flex items-start gap-2 text-[11px] text-slate-700 bg-slate-100 p-2 rounded-lg border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-slate-700 flex-shrink-0 mt-0.5" />
          <span className="leading-tight">{reason}</span>
        </div>
      )}
    </div>
  );
}
