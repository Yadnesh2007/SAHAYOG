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
                ? 'bg-rose-50 border-rose-300 text-rose-900'
                : isSuccess
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : isWarning
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {isEmergency && <Zap className="w-5 h-5 text-rose-600 animate-bounce" />}
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              {isWarning && <AlertCircle className="w-5 h-5 text-amber-600" />}
              {!isEmergency && !isSuccess && !isWarning && <Info className="w-5 h-5 text-brand-600" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold truncate">{notif.title}</h4>
                <span className="text-[10px] text-slate-500 ml-2">{notif.timestamp}</span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{notif.message}</p>
            </div>

            <button
              onClick={() => dismissNotification(notif.id)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
