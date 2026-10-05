import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, PlayCircle, Star, RefreshCw } from 'lucide-react';

export function StatusBadge({ status, isEmergency }) {
  const configs = {
    REQUESTED: {
      bg: 'bg-amber-50 border-amber-200 text-amber-800',
      icon: Clock,
      label: 'Matching Engine Active',
    },
    MATCHED: {
      bg: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: Clock,
      label: 'Worker Matched (Pending Confirm)',
    },
    ACCEPTED: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      icon: CheckCircle2,
      label: 'Confirmed & En Route',
    },
    REASSIGNED: {
      bg: 'bg-purple-50 border-purple-200 text-purple-800 animate-pulse',
      icon: RefreshCw,
      label: 'Reassigned to Backup Worker',
    },
    IN_PROGRESS: {
      bg: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      icon: PlayCircle,
      label: 'Service In Progress',
    },
    COMPLETED: {
      bg: 'bg-teal-50 border-teal-200 text-teal-800',
      icon: CheckCircle2,
      label: 'Work Completed (Proof Ready)',
    },
    RATED: {
      bg: 'bg-slate-100 border-slate-300 text-slate-800',
      icon: Star,
      label: 'Verified & Rated ⭐',
    },
    DECLINED: {
      bg: 'bg-rose-50 border-rose-200 text-rose-800',
      icon: AlertTriangle,
      label: 'Declined (Failover Active)',
    },
  };

  const current = configs[status] || configs.REQUESTED;
  const Icon = current.icon;

  return (
    <div className="inline-flex items-center gap-1.5">
      {isEmergency && (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse shadow-sm">
          🚨 EMERGENCY
        </span>
      )}
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${current.bg}`}
      >
        <Icon className="w-3.5 h-3.5" />
        {current.label}
      </span>
    </div>
  );
}
