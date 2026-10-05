import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Wrench, 
  MapPin, 
  Camera, 
  Star, 
  Scale, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  ShieldCheck,
  Zap
} from 'lucide-react';

export function WorkTimeline({ booking, onAdvanceStatus }) {
  const [isExpanded, setIsExpanded] = useState(true);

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
  const isEmergency = booking.priority === 'EMERGENCY';
  const activeWorker = booking.status === 'REASSIGNED' ? booking.backupWorker : booking.primaryWorker;

  const STAGES = [
    {
      id: 0,
      title: 'Service Request Initiated',
      subtitle: `${booking.bookingDate || 'Today'} at ${booking.bookingTime || '18:30'}`,
      description: `Citizen submitted request for ${booking.serviceName} in ${booking.neighborhood}.`,
      icon: Clock,
      detail: `Reported issue: "${booking.problemDescription}". Priority: ${isEmergency ? 'Emergency Rapid Dispatch' : 'Standard Scheduled'}.`
    },
    {
      id: 1,
      title: 'Multi-Factor Allocation Computed',
      subtitle: 'Algorithmic Matching Engine',
      description: `Primary candidate ${booking.primaryWorker?.name} allocated (${booking.matchingScore || 94}% score). Standby backup ${booking.backupWorker?.name} locked.`,
      icon: Zap,
      detail: `Weighted criteria: Competency (40%) + Proximity (25%) + Readiness (15%) + Citizen Rating (10%) + Fair Workload (10%).`
    },
    {
      id: 2,
      title: booking.status === 'REASSIGNED' ? 'Standby Backup Activated' : 'Technician Confirmed & En Route',
      subtitle: `ETA: ~${booking.etaMinutes || 12} minutes`,
      description: `${activeWorker?.name} confirmed assignment and dispatched with mobile tool kit.`,
      icon: MapPin,
      detail: booking.status === 'REASSIGNED' 
        ? `Primary worker conflict detected. System executed zero-downtime failover to backup worker ${booking.backupWorker?.name}.`
        : `Technician verified route via PCMC live ward map.`
    },
    {
      id: 3,
      title: 'Premises Inspection & Work in Progress',
      subtitle: 'Safety protocols active',
      description: `Technician arrived at premises. Diagnostic test run and repair commenced.`,
      icon: Wrench,
      detail: `Protective insulation verified. Materials recorded to cooperative audit log.`
    },
    {
      id: 4,
      title: 'Work Completed & Digital Proof Uploaded',
      subtitle: 'Verification Pending',
      description: `Before and After photographic proof logged with municipal geostamp.`,
      icon: Camera,
      detail: booking.proof 
        ? `Materials used: ${booking.proof.materialsUsed}. Notes: ${booking.proof.workerNotes}`
        : `Pre-repair and post-repair images uploaded to decentralized registry.`
    },
    {
      id: 5,
      title: 'Citizen Sign-off & Quality Rating',
      subtitle: '30-Day Cooperative Warranty',
      description: booking.rating 
        ? `Citizen verified work and awarded ${booking.rating.stars}⭐ (${booking.rating.tag}).`
        : `Citizen inspection in progress. Sign-off required to finalize ledger.`,
      icon: Star,
      detail: booking.rating?.review || 'Work inspection pending citizen digital signature.'
    },
    {
      id: 6,
      title: 'Settled & Cooperative Balanced',
      subtitle: 'Closed & Re-indexed',
      description: `Direct payment credited (₹${booking.estimatedPrice}). Workload quota re-balanced.`,
      icon: Scale,
      detail: `Anti-burnout algorithm updated worker daily quota: ${activeWorker?.current_workload || 2} jobs today.`
    }
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between cursor-pointer select-none hover:bg-slate-100/70 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Work Lifecycle Timeline
              </h4>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded bg-slate-200 text-slate-800">
                Stage {Math.min(currentIndex + 1, 7)} of 7
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Traceable end-to-end milestone log for Booking #{booking.id}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-500 text-xs">
          <span className="hidden sm:inline text-[11px] font-medium">
            {isExpanded ? 'Collapse' : 'Expand Timeline'}
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </div>

      {/* Timeline Steps */}
      {isExpanded && (
        <div className="p-4 sm:p-5">
          <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {STAGES.map((stage) => {
              const isPast = stage.id < currentIndex;
              const isCurrent = stage.id === currentIndex;
              const isFuture = stage.id > currentIndex;
              const Icon = stage.icon;

              return (
                <div key={stage.id} className="relative group text-xs">
                  {/* Node Circle */}
                  <div
                    className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors ${
                      isPast
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : isCurrent
                        ? 'bg-white border-slate-900 text-slate-900 ring-2 ring-slate-900/20'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    {isPast ? (
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    ) : (
                      <span>{stage.id + 1}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className={`p-3 rounded-lg border transition-colors ${
                    isCurrent 
                      ? 'bg-slate-50 border-slate-800 shadow-2xs' 
                      : isPast 
                      ? 'bg-white border-slate-200' 
                      : 'bg-slate-50/40 border-slate-200/60 opacity-60'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                      <h5 className={`font-bold ${isCurrent ? 'text-slate-900' : 'text-slate-800'}`}>
                        {stage.title}
                      </h5>
                      <span className="text-[10px] font-mono text-slate-500">
                        {stage.subtitle}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {stage.description}
                    </p>

                    {stage.detail && (
                      <div className="mt-2 pt-2 border-t border-slate-200/60 text-[10px] text-slate-500 leading-snug">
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
