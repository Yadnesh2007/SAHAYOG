import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Wrench, 
  MapPin, 
  Camera, 
  Star, 
  Scale, 
  ChevronDown, 
  ChevronUp, 
  Zap
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';

export function WorkTimeline({ booking }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const { t, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

  if (!booking) return null;

  // Determine stage progression index (0 to 6)
  const getStageIndex = (status) => {
    switch (status) {
      case 'REQUESTED': return 0;
      case 'MATCHED': return 1;
      case 'ACCEPTED': return 2;
      case 'REASSIGNED': return 2;
      case 'IN_PROGRESS': return 3;
      case 'COMPLETED': return 4;
      case 'RATED': return 6;
      default: return 1;
    }
  };

  const currentIndex = getStageIndex(booking.status);
  const activeWorker = booking.status === 'REASSIGNED' ? booking.backupWorker : booking.primaryWorker;

  const localizedService = getServiceNameByRaw(booking.serviceName);
  const localizedArea = getNeighborhoodLabel(booking.neighborhood, booking.neighborhood);

  const STAGES = [
    {
      id: 0,
      title: t('timeline.s0Title'),
      subtitle: `${booking.bookingDate || 'Today'} • ${booking.bookingTime || '18:30'}`,
      description: t('timeline.s0Desc', { service: localizedService, area: localizedArea }),
      icon: Clock,
      detail: `${booking.problemDescription}`
    },
    {
      id: 1,
      title: t('timeline.s1Title'),
      subtitle: t('timeline.s1Sub'),
      description: t('timeline.s1Desc', {
        primary: booking.primaryWorker?.name || '',
        score: booking.matchingScore || 94,
        backup: booking.backupWorker?.name || '',
      }),
      icon: Zap,
      detail: ''
    },
    {
      id: 2,
      title: booking.status === 'REASSIGNED' ? t('timeline.s2TitleReassigned') : t('timeline.s2TitleAccepted'),
      subtitle: t('timeline.s2Sub', { mins: booking.etaMinutes || 12 }),
      description: t('timeline.s2Desc', { name: activeWorker?.name || '' }),
      icon: MapPin,
      detail: ''
    },
    {
      id: 3,
      title: t('timeline.s3Title'),
      subtitle: t('timeline.s3Sub'),
      description: t('timeline.s3Desc'),
      icon: Wrench,
      detail: ''
    },
    {
      id: 4,
      title: t('timeline.s4Title'),
      subtitle: t('timeline.s4Sub'),
      description: t('timeline.s4Desc'),
      icon: Camera,
      detail: booking.proof
        ? `${booking.proof.materialsUsed} • ${booking.proof.workerNotes}`
        : ''
    },
    {
      id: 5,
      title: t('timeline.s5Title'),
      subtitle: t('timeline.s5Sub'),
      description: booking.rating
        ? t('timeline.s5DescDone', { stars: booking.rating.stars, tag: booking.rating.tag })
        : t('timeline.s5DescPending'),
      icon: Star,
      detail: booking.rating?.review || ''
    },
    {
      id: 6,
      title: t('timeline.s6Title'),
      subtitle: t('timeline.s6Sub'),
      description: t('timeline.s6Desc', { price: booking.estimatedPrice }),
      icon: Scale,
      detail: ''
    }
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between cursor-pointer select-none hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                {t('timeline.title')}
              </h4>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                {t('timeline.stageBadge', { curr: Math.min(currentIndex + 1, 7) })}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('timeline.subtitle', { id: booking.id })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs">
          <span className="hidden sm:inline text-[11px] font-medium">
            {isExpanded ? t('timeline.collapse') : t('timeline.expand')}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Timeline Steps */}
      {isExpanded && (
        <div className="p-4 sm:p-5">
          <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
            {STAGES.map((stage) => {
              const isPast = stage.id < currentIndex;
              const isCurrent = stage.id === currentIndex;

              return (
                <div key={stage.id} className="relative group text-xs">
                  {/* Node Circle */}
                  <div
                    className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors ${
                      isPast
                        ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                        : isCurrent
                        ? 'bg-white dark:bg-slate-900 border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 ring-2 ring-slate-900/20 dark:ring-slate-100/20'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    {isPast ? (
                      <CheckCircle2 className="w-3 h-3 text-white dark:text-slate-900" />
                    ) : (
                      <span>{stage.id + 1}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className={`p-3 rounded-lg border transition-colors ${
                    isCurrent 
                      ? 'bg-slate-50 dark:bg-slate-800 border-slate-800 dark:border-slate-200 shadow-2xs' 
                      : isPast 
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800' 
                      : 'bg-slate-50/40 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                      <h5 className={`font-bold ${isCurrent ? 'text-slate-900 dark:text-slate-100' : 'text-slate-800 dark:text-slate-200'}`}>
                        {stage.title}
                      </h5>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {stage.subtitle}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {stage.description}
                    </p>

                    {stage.detail && (
                      <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                        {stage.detail}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
