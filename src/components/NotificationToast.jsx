import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { CheckCircle2, AlertCircle, Info, X, Zap } from 'lucide-react';

export function NotificationToast() {
  const { notifications, dismissNotification } = useAppState();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {notifications.slice(0, 3).map(notif => {
        const isEmergency = notif.type === 'emergency';
        const isSuccess = notif.type === 'success';
        const isWarning = notif.type === 'warning';

        return (
          <div
            key={notif.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-xl border flex items-start gap-3 transition-all duration-300 transform translate-y-0 ${
              isEmergency
                ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
                : isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : isWarning
                ? 'bg-amber-50 dark:bg-amber-950/90 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {isEmergency && <Zap className="w-5 h-5 text-rose-600 dark:text-rose-400 animate-bounce" />}
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
              {isWarning && <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
              {!isEmergency && !isSuccess && !isWarning && <Info className="w-5 h-5 text-brand-600 dark:text-sky-400" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold truncate">{notif.title}</h4>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-2">{notif.timestamp}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{notif.message}</p>
            </div>

            <button
              onClick={() => dismissNotification(notif.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
