import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, PlayCircle, Star, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function StatusBadge({ status, isEmergency }) {
  const { t } = useLanguage();
  const configs = {
    REQUESTED: {
      bg: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300',
      icon: Clock,
      label: t('status.REQUESTED'),
    },
    MATCHED: {
      bg: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/60 dark:border-blue-800 dark:text-blue-300',
      icon: Clock,
      label: t('status.MATCHED'),
    },
    ACCEPTED: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300',
      icon: CheckCircle2,
      label: t('status.ACCEPTED'),
    },
    REASSIGNED: {
      bg: 'bg-purple-50 border-purple-200 text-purple-800 dark:bg-purple-950/60 dark:border-purple-800 dark:text-purple-300 animate-pulse',
      icon: RefreshCw,
      label: t('status.REASSIGNED'),
    },
    IN_PROGRESS: {
      bg: 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/60 dark:border-indigo-800 dark:text-indigo-300',
      icon: PlayCircle,
      label: t('status.IN_PROGRESS'),
    },
    COMPLETED: {
      bg: 'bg-teal-50 border-teal-200 text-teal-800 dark:bg-teal-950/60 dark:border-teal-800 dark:text-teal-300',
      icon: CheckCircle2,
      label: t('status.COMPLETED'),
    },
    RATED: {
      bg: 'bg-slate-100 border-slate-300 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200',
      icon: Star,
      label: t('status.RATED'),
    },
    DECLINED: {
      bg: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-300',
      icon: AlertTriangle,
      label: t('status.DECLINED'),
    },
  };

  const current = configs[status] || configs.REQUESTED;
  const Icon = current.icon;

  return (
    <div className="inline-flex items-center gap-1.5">
      {isEmergency && (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white animate-pulse shadow-sm">
          {t('status.emergency')}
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
