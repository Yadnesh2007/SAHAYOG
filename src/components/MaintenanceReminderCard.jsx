import React from 'react';
import { Calendar, CheckCircle, ArrowRight, Wind, Wrench, Zap } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';

export function MaintenanceReminderCard({ reminder }) {
  const { bookMaintenanceReminder } = useAppState();
  const { t, getReminderText } = useLanguage();

  const localized = getReminderText(reminder);
  const isScheduled = reminder.status === 'SCHEDULED';

  const renderServiceIcon = (name) => {
    if (name.includes('AC')) return <Wind className="w-4 h-4" />;
    if (name.includes('Plumbing') || name.includes('RO')) return <Wrench className="w-4 h-4" />;
    return <Zap className="w-4 h-4" />;
  };

  return (
    <div
      className={`p-4 rounded-xl border transition-colors ${
        isScheduled
          ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-300 dark:border-slate-700'
          : reminder.daysRemaining <= 7
          ? 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700 shadow-xs ring-1 ring-amber-200 dark:ring-amber-900/60'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-xs'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300">
            {renderServiceIcon(reminder.serviceName)}
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">{localized.localizedTitle}</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{localized.localizedServiceName}</p>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          {isScheduled ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <CheckCircle className="w-3 h-3 text-slate-600 dark:text-slate-400" />
              {t('maintenance.scheduled')}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                reminder.daysRemaining <= 7
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Calendar className="w-3 h-3" />
              {t('maintenance.dueIn', { days: reminder.daysRemaining })}
            </span>
          )}
        </div>
      </div>

      <p className="text-[11px] text-slate-600 dark:text-slate-300 mb-3 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-700 leading-relaxed">
        {localized.localizedAction}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span className="text-slate-500 dark:text-slate-400 text-[11px]">
          {t('maintenance.estCost')} <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{reminder.estimatedCost}</strong>
        </span>

        {isScheduled ? (
          <span className="text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center gap-1">
            {t('maintenance.confirmed')}
          </span>
        ) : (
          <button
            onClick={() => bookMaintenanceReminder(reminder.id)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs border border-slate-900 dark:border-slate-100 shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <span>{t('maintenance.scheduleBtn')}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
