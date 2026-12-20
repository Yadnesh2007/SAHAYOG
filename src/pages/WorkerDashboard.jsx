import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  FileText,
  Camera,
  PlayCircle,
  UploadCloud,
  DollarSign,
  TrendingUp,
  BarChart3,
  Calendar
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from '../components/StatusBadge';
import { WorkerEarningsLedger } from '../components/WorkerEarningsLedger';
import { WorkTimeline } from '../components/WorkTimeline';
import { SAMPLE_WORK_PROOFS } from '../data/mockData';

export function WorkerDashboard() {
  const { 
    currentUser, 
    activeRole, 
    setActiveRole, 
    workers,
    bookings, 
    acceptBooking, 
    declineBooking, 
    startService, 
    completeService 
  } = useAppState();
  const { t, getServiceNameByRaw } = useLanguage();

  const [activeProofBooking, setActiveProofBooking] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'earnings'
  const [beforeImageUrl, setBeforeImageUrl] = useState(SAMPLE_WORK_PROOFS.electrical.before);
  const [afterImageUrl, setAfterImageUrl] = useState(SAMPLE_WORK_PROOFS.electrical.after);
  const [materialsUsed, setMaterialsUsed] = useState('16A Modular Socket + 2.5sqmm Copper Cable (₹180)');
  const [workerNotes, setWorkerNotes] = useState('Replaced scorched terminal screws, insulated copper core, and tested load with 1500W iron.');

  const isRahul = activeRole === 'WORKER_RAHUL';
  const isAmit = activeRole === 'WORKER_AMIT';

  const myAssignedBookings = bookings.filter(b => {
    if (b.status === 'REASSIGNED') {
      return b.backupWorker?.id === currentUser?.id;
    }
    return b.primaryWorker?.id === currentUser?.id;
  });

  const handleOpenProofModal = (booking) => {
    setActiveProofBooking(booking);
    if (booking.serviceCategory === 'Plumbing') {
      setBeforeImageUrl(SAMPLE_WORK_PROOFS.plumbing.before);
      setAfterImageUrl(SAMPLE_WORK_PROOFS.plumbing.after);
      setMaterialsUsed(SAMPLE_WORK_PROOFS.plumbing.materials);
      setWorkerNotes(SAMPLE_WORK_PROOFS.plumbing.notes);
    } else {
      setBeforeImageUrl(SAMPLE_WORK_PROOFS.electrical.before);
      setAfterImageUrl(SAMPLE_WORK_PROOFS.electrical.after);
      setMaterialsUsed(SAMPLE_WORK_PROOFS.electrical.materials);
      setWorkerNotes(SAMPLE_WORK_PROOFS.electrical.notes);
    }
  };

  const handleSaveProofAndComplete = () => {
    if (!activeProofBooking) return;
    completeService(activeProofBooking.id, {
      beforeImageUrl,
      afterImageUrl,
      materialsUsed,
      workerNotes,
    });
    setActiveProofBooking(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Worker Header & Daily Stats */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-7 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
              alt={currentUser?.name}
              className="w-14 h-14 rounded-lg object-cover border border-slate-700 shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold font-heading">
                  {t('worker.title', { name: currentUser?.name || '' })}
                </h1>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {t('worker.memberSub', { skills: currentUser?.skills?.join(' • ') || '' })}
              </p>
            </div>
          </div>

          {/* Persona selector */}
          <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400 font-medium px-2">{t('worker.personaLabel')}</span>
            <button
              onClick={() => setActiveRole('WORKER_RAHUL')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                isRahul ? 'bg-slate-700 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t('worker.rahulBtn')}
            </button>
            <button
              onClick={() => setActiveRole('WORKER_AMIT')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                isAmit ? 'bg-slate-700 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t('worker.amitBtn')}
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statJobs')}</span>
            <div className="text-xl font-bold text-white mt-0.5">
              {currentUser?.current_workload || 2} / 5
            </div>
            <span className="text-[10px] text-emerald-400">{t('worker.statJobsSub')}</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statCompleted')}</span>
            <div className="text-xl font-bold text-white mt-0.5">
              {currentUser?.totalCompletedJobs || 48}
            </div>
            <span className="text-[10px] text-slate-400">{t('worker.statCompletedSub')}</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statRating')}</span>
            <div className="text-xl font-bold text-amber-400 mt-0.5">
              {currentUser?.rating || 4.8} ⭐
            </div>
            <span className="text-[10px] text-slate-400">{t('worker.statReviews', { count: currentUser?.totalRatingsCount || 48 })}</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statEarnings')}</span>
            <div className="text-xl font-bold text-white mt-0.5">
              ₹{currentUser?.earningsToday || 1850}
            </div>
            <span className="text-[10px] text-slate-400">{t('worker.statEarningsSub')}</span>
          </div>
        </div>
      </div>

      {/* Tabs: Active Assignments vs Payment & Earnings Ledger */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'jobs'
              ? 'border-slate-900 text-slate-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{t('worker.tabQueue', { count: myAssignedBookings.length })}</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'earnings'
              ? 'border-slate-900 text-slate-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{t('worker.tabEarnings')}</span>
        </button>
      </div>

      {/* TAB 1: FIELD QUEUE & TIMELINE */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 font-heading">
              {t('worker.queueTitle')}
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {t('worker.queueSub', { name: currentUser?.name || '' })}
            </span>
          </div>

          {myAssignedBookings.length === 0 ? (
            <div className="p-8 rounded-xl bg-white border border-slate-200 text-center text-slate-500">
              <p className="text-xs font-medium">{t('worker.emptyQueue')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myAssignedBookings.map((booking) => {
                const isMatched = booking.status === 'MATCHED';
                const isAccepted = booking.status === 'ACCEPTED';
                const isReassigned = booking.status === 'REASSIGNED';
                const isInProgress = booking.status === 'IN_PROGRESS';
                const isCompleted = booking.status === 'COMPLETED' || booking.status === 'RATED';

                return (
                  <div
                    key={booking.id}
                    className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{getServiceNameByRaw(booking.serviceName)}</span>
                        <StatusBadge status={booking.status} isEmergency={booking.priority === 'EMERGENCY'} />
                      </div>
                      <div className="text-xs text-slate-500">
                        {t('customer.refLabel')} <span className="font-mono text-slate-700">{booking.id}</span> • {t('worker.compensation')} <strong className="text-slate-900">₹{booking.estimatedPrice}</strong>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>
                        <span className="text-slate-400 text-[10px] block font-semibold uppercase">{t('worker.reportedIssue')}</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{booking.problemDescription}</p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-semibold uppercase">{t('worker.location')}</span>
                        <p className="font-medium text-slate-800 mt-0.5">{booking.customerAddress}</p>
                        <span className="text-slate-600 font-semibold text-[11px]">{t('worker.proximity', { dist: booking.matchingScore ? '1.8 km' : '2.4 km' })}</span>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="text-xs text-slate-500">
                        {isMatched && t('worker.msgMatched')}
                        {isReassigned && t('worker.msgReassigned')}
                        {isAccepted && t('worker.msgAccepted')}
                        {isInProgress && t('worker.msgInProgress')}
                        {isCompleted && t('worker.msgCompleted')}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* MATCHED: Accept / Decline */}
                        {isMatched && (
                          <>
                            <button
                              onClick={() => declineBooking(booking.id, currentUser.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-red-50 text-red-700 border border-red-300 text-xs font-semibold transition-colors"
                            >
                              <span>{t('worker.declineFailover')}</span>
                            </button>

                            <button
                              onClick={() => acceptBooking(booking.id, currentUser.id)}
                              className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold border border-emerald-700 shadow-xs transition-colors"
                            >
                              <span>{t('worker.acceptAssignment')}</span>
                            </button>
                          </>
                        )}

                        {/* REASSIGNED: Backup Worker Accepts */}
                        {isReassigned && (
                          <button
                            onClick={() => acceptBooking(booking.id, currentUser.id)}
                            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold border border-slate-900 shadow-xs transition-colors"
                          >
                            <span>{t('worker.confirmStandby', { name: currentUser?.name?.split(' ')[0] || 'Amit' })}</span>
                          </button>
                        )}

                        {/* ACCEPTED: Start Service */}
                        {isAccepted && (
                          <button
                            onClick={() => startService(booking.id)}
                            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold border border-slate-900 shadow-xs transition-colors"
                          >
                            <span>{t('worker.arrivedStart')}</span>
                          </button>
                        )}

                        {/* IN PROGRESS: Upload Proof */}
                        {isInProgress && (
                          <button
                            onClick={() => handleOpenProofModal(booking)}
                            className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold border border-emerald-700 shadow-xs transition-colors flex items-center gap-1.5"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>{t('worker.submitProof')}</span>
                          </button>
                        )}

                        {/* COMPLETED: View logged proof */}
                        {isCompleted && (
                          <button
                            onClick={() => handleOpenProofModal(booking)}
                            className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                          >
                            <span>{t('worker.viewProofLog')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* EMBEDDED WORK LIFECYCLE TIMELINE FOR TECHNICIAN */}
                    <div className="pt-2">
                      <WorkTimeline booking={booking} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DETAILED EARNINGS & PAYMENT LEDGER WITH BAR GRAPHS */}
      {activeTab === 'earnings' && (
        <WorkerEarningsLedger worker={currentUser} workers={workers} />
      )}

      {/* Service Proof Upload Modal */}
      {activeProofBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">{t('worker.proofModalTitle')}</h3>
              </div>
              <button
                onClick={() => setActiveProofBooking(null)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Photo Previews */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 uppercase">{t('worker.beforeLabel')}</label>
                <div className="relative h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={beforeImageUrl} alt="Before" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-slate-900/80 text-white text-[9px] font-semibold">
                    {t('worker.preWorkBadge')}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 uppercase">{t('worker.afterLabel')}</label>
                <div className="relative h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={afterImageUrl} alt="After" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-emerald-800/90 text-white text-[9px] font-semibold">
                    {t('worker.completedBadge')}
                  </span>
                </div>
              </div>
            </div>

            {/* Materials Used */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase block">{t('worker.materialsLabel')}</label>
              <input
                type="text"
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-700 focus:outline-none"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 uppercase block">{t('worker.notesLabel')}</label>
              <textarea
                rows={2}
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-700 focus:outline-none"
              />
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500">
              📍 <strong>{t('worker.geostampLabel')}</strong> {activeProofBooking.customerAddress}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActiveProofBooking(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                {t('worker.cancel')}
              </button>
              <button
                onClick={handleSaveProofAndComplete}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs border border-emerald-700 shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t('worker.submitAudit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
