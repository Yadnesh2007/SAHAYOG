import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  Camera,
  BarChart3,
  Upload,
  RotateCcw,
  FileDown,
  Navigation,
  Radio,
  LocateFixed,
  Calculator,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { calculateHaversineDistance, formatCoords } from '../utils/distance';
import { StatusBadge } from '../components/StatusBadge';
import { WorkerEarningsLedger } from '../components/WorkerEarningsLedger';
import { CooperativePayoutSimulator } from '../components/CooperativePayoutSimulator';
import { WorkTimeline } from '../components/WorkTimeline';
import { WorkVerificationModal } from '../components/WorkVerificationModal';
import { ReceiptModal } from '../components/ReceiptModal';
import { LiveTrackingModal } from '../components/LiveTrackingModal';
import { SAMPLE_WORK_PROOFS } from '../data/mockData';

/**
 * Compresses an uploaded image file to a reasonably sized JPEG data URL
 * so Before/After proofs persist safely inside localStorage.
 */
function compressImageFile(file, maxWidth = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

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
    completeService,
    updateWorkerLiveLocation,
  } = useAppState();
  const { t, getServiceNameByRaw } = useLanguage();
  const {
    isTracking: isWorkerGpsLive,
    status: workerGpsStatus,
    errorMessage: workerGpsError,
    startTracking: startWorkerGps,
    stopTracking: stopWorkerGps,
    fetchOnce: captureGeostampOnce,
  } = useLiveLocation();

  const [activeProofBooking, setActiveProofBooking] = useState(null);
  const [viewProofBooking, setViewProofBooking] = useState(null);
  const [activeReceiptBooking, setActiveReceiptBooking] = useState(null);
  const [activeTrackingBooking, setActiveTrackingBooking] = useState(null);
  const [proofGeostamp, setProofGeostamp] = useState(null);
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'earnings' | 'simulator'

  const [beforeImageUrl, setBeforeImageUrl] = useState(SAMPLE_WORK_PROOFS.electrical.before);
  const [afterImageUrl, setAfterImageUrl] = useState(SAMPLE_WORK_PROOFS.electrical.after);
  const [beforeFileName, setBeforeFileName] = useState('');
  const [afterFileName, setAfterFileName] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [materialsUsed, setMaterialsUsed] = useState(
    '16A Modular Socket + 2.5sqmm Copper Cable (₹180)'
  );
  const [workerNotes, setWorkerNotes] = useState(
    'Replaced scorched terminal screws, insulated copper core, and tested load with 1500W iron.'
  );

  const isRahul = activeRole === 'WORKER_RAHUL';
  const isAmit = activeRole === 'WORKER_AMIT';

  // Single source of truth: assignedWorkerId handles normal, failover, and auto-standby assignments
  const myAssignedBookings = bookings.filter((b) => {
    if (b.assignedWorkerId) {
      return b.assignedWorkerId === currentUser?.id;
    }
    if (b.status === 'REASSIGNED') {
      return b.backupWorker?.id === currentUser?.id;
    }
    return b.primaryWorker?.id === currentUser?.id;
  });

  const applySamplePreset = (booking) => {
    const preset =
      booking?.serviceCategory === 'Plumbing'
        ? SAMPLE_WORK_PROOFS.plumbing
        : SAMPLE_WORK_PROOFS.electrical;
    setBeforeImageUrl(preset.before);
    setAfterImageUrl(preset.after);
    setBeforeFileName('');
    setAfterFileName('');
    setUploadError('');
    setMaterialsUsed(preset.materials);
    setWorkerNotes(preset.notes);
  };

  const handleOpenProofModal = (booking) => {
    setActiveProofBooking(booking);
    setProofGeostamp(
      booking.proof?.geostampLat
        ? {
            lat: booking.proof.geostampLat,
            lng: booking.proof.geostampLon,
            accuracy: booking.proof.geostampAccuracy ?? null,
            source: booking.proof.locationSource || 'booking',
          }
        : null
    );
    if (booking.proof) {
      setBeforeImageUrl(booking.proof.beforeImageUrl || SAMPLE_WORK_PROOFS.electrical.before);
      setAfterImageUrl(booking.proof.afterImageUrl || SAMPLE_WORK_PROOFS.electrical.after);
      setMaterialsUsed(booking.proof.materialsUsed || '');
      setWorkerNotes(booking.proof.workerNotes || '');
      setBeforeFileName('');
      setAfterFileName('');
      setUploadError('');
    } else {
      applySamplePreset(booking);
    }
  };

  const handleToggleWorkerLiveGps = () => {
    if (isWorkerGpsLive) {
      stopWorkerGps();
      return;
    }
    if (!currentUser?.id) return;
    startWorkerGps((coords) => {
      updateWorkerLiveLocation(currentUser.id, coords);
    });
  };

  const handleCaptureProofGeostamp = async () => {
    try {
      const coords = await captureGeostampOnce();
      setProofGeostamp(coords);
      if (currentUser?.id) {
        updateWorkerLiveLocation(currentUser.id, coords);
      }
    } catch {
      // Inline workerGpsError displays feedback
    }
  };

  const handlePhotoUpload = async (e, slot) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError(t('worker.uploadInvalidType'));
      return;
    }
    setUploadError('');
    try {
      const dataUrl = await compressImageFile(file);
      if (slot === 'before') {
        setBeforeImageUrl(dataUrl);
        setBeforeFileName(file.name);
      } else {
        setAfterImageUrl(dataUrl);
        setAfterFileName(file.name);
      }
    } catch {
      setUploadError(t('worker.uploadFailed'));
    }
  };

  const handleSaveProofAndComplete = () => {
    if (!activeProofBooking) return;
    completeService(activeProofBooking.id, {
      beforeImageUrl,
      afterImageUrl,
      materialsUsed,
      workerNotes,
      geostampLat: proofGeostamp?.lat ?? activeProofBooking.customerLat,
      geostampLon: proofGeostamp?.lng ?? activeProofBooking.customerLon,
      geostampAccuracy: proofGeostamp?.accuracy ?? null,
      locationSource: proofGeostamp?.source || 'booking',
    });
    setActiveProofBooking(null);
    setProofGeostamp(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Worker Header & Daily Stats */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-7 text-white shadow-xs border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={
                currentUser?.avatar ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
              }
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

          {/* Live GPS Broadcast + Persona selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleWorkerLiveGps}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                isWorkerGpsLive
                  ? 'bg-emerald-700 text-white border-emerald-500'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${isWorkerGpsLive ? 'animate-pulse text-emerald-200' : 'text-slate-300'}`} />
              <span>
                {isWorkerGpsLive
                  ? t('location.broadcastingGps')
                  : t('location.shareLiveGps')}
              </span>
            </button>

            <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-lg border border-slate-700">
              <span className="text-xs text-slate-400 font-medium px-2">
                {t('worker.personaLabel')}
              </span>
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
        </div>

        {(workerGpsError || currentUser?.lastLocationAt) && (
          <div className="mt-3 text-[11px] flex flex-wrap items-center gap-2">
            {currentUser?.lastLocationAt && (
              <span className="px-2.5 py-1 rounded-md bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 font-mono">
                {t('location.gpsLocked')}: {formatCoords(currentUser.latitude, currentUser.longitude)}
                {currentUser.liveAccuracy ? ` (±${currentUser.liveAccuracy}m)` : ''}
              </span>
            )}
            {workerGpsError && (
              <span className="text-amber-300 font-medium">{workerGpsError}</span>
            )}
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statJobs')}</span>
            <div className="text-xl font-bold text-white mt-0.5">
              {currentUser?.current_workload ?? 0} / 5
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
            <span className="text-[10px] text-slate-400">
              {t('worker.statReviews', { count: currentUser?.totalRatingsCount || 48 })}
            </span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700">
            <span className="text-xs text-slate-400">{t('worker.statEarnings')}</span>
            <div className="text-xl font-bold text-white mt-0.5">
              ₹{currentUser?.earningsToday || 0}
            </div>
            <span className="text-[10px] text-slate-400">{t('worker.statEarningsSub')}</span>
          </div>
        </div>
      </div>

      {/* Tabs: Active Assignments, Payment Ledger & Payout Simulator */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 gap-4 sm:gap-6 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'jobs'
              ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-bold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{t('worker.tabQueue', { count: myAssignedBookings.length })}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('earnings')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'earnings'
              ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-bold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>{t('worker.tabEarnings')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('simulator')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'simulator'
              ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-bold'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>{t('worker.tabSimulator')}</span>
        </button>
      </div>

      {/* TAB 1: FIELD QUEUE & TIMELINE */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
              {t('worker.queueTitle')}
            </h2>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('worker.queueSub', { name: currentUser?.name || '' })}
            </span>
          </div>

          {myAssignedBookings.length === 0 ? (
            <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400">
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
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {getServiceNameByRaw(booking.serviceName)}
                        </span>
                        <StatusBadge
                          status={booking.status}
                          isEmergency={booking.priority === 'EMERGENCY'}
                        />
                        {booking.autoAssignedToStandby && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            {t('score.standbyAutoBadge')}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {t('customer.refLabel')}{' '}
                        <span className="font-mono text-slate-700 dark:text-slate-300">{booking.id}</span> •{' '}
                        {t('worker.compensation')}{' '}
                        <strong className="text-slate-900 dark:text-slate-100">₹{booking.estimatedPrice}</strong>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div>
                        <span className="text-slate-400 text-[10px] block font-semibold uppercase">
                          {t('worker.reportedIssue')}
                        </span>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                          {booking.problemDescription}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block font-semibold uppercase">
                          {t('worker.location')}
                        </span>
                        <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                          {booking.customerAddress}
                        </p>
                        <span className="text-slate-600 dark:text-slate-400 font-semibold text-[11px]">
                          {t('worker.proximity', {
                            dist: `${calculateHaversineDistance(
                              currentUser?.latitude ?? booking.customerLat,
                              currentUser?.longitude ?? booking.customerLon,
                              booking.customerLat,
                              booking.customerLon
                            )} km`,
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isMatched && t('worker.msgMatched')}
                        {isReassigned && t('worker.msgReassigned')}
                        {isAccepted && t('worker.msgAccepted')}
                        {isInProgress && t('worker.msgInProgress')}
                        {isCompleted && t('worker.msgCompleted')}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Live Map Route Tracking for Active Jobs */}
                        {!isCompleted && (
                          <button
                            type="button"
                            onClick={() => setActiveTrackingBooking(booking)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>{t('location.liveTrackBtn')}</span>
                          </button>
                        )}

                        {/* Downloadable Receipt trigger on every job */}
                        <button
                          type="button"
                          onClick={() => setActiveReceiptBooking(booking)}
                          className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <FileDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                          <span>{t('customer.downloadReceipt')}</span>
                        </button>

                        {/* MATCHED: Accept / Decline */}
                        {isMatched && (
                          <>
                            <button
                              onClick={() => declineBooking(booking.id, currentUser.id)}
                              className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/50 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 text-xs font-semibold transition-colors"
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
                            className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold border border-slate-900 dark:border-slate-100 shadow-xs transition-colors"
                          >
                            <span>
                              {t('worker.confirmStandby', {
                                name: currentUser?.name?.split(' ')[0] || 'Amit',
                              })}
                            </span>
                          </button>
                        )}

                        {/* ACCEPTED: Start Service */}
                        {isAccepted && (
                          <button
                            onClick={() => startService(booking.id)}
                            className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold border border-slate-900 dark:border-slate-100 shadow-xs transition-colors"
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

                        {/* COMPLETED: View logged interactive before/after proof slider */}
                        {isCompleted && (
                          <button
                            onClick={() => setViewProofBooking(booking)}
                            className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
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
        <WorkerEarningsLedger
          worker={currentUser}
          workers={workers}
          onOpenSimulator={() => setActiveTab('simulator')}
        />
      )}

      {/* TAB 3: COOPERATIVE PAYOUT & ZERO-COMMISSION BONUS SIMULATOR */}
      {activeTab === 'simulator' && (
        <CooperativePayoutSimulator
          key={currentUser?.id || 'worker-payout-sim'}
          worker={currentUser}
        />
      )}

      {/* Service Proof Upload Modal (real file upload + sample presets) */}
      {activeProofBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProofBooking(null);
          }}
        >
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-5 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('worker.proofModalTitle')}</h3>
              </div>
              <button
                onClick={() => setActiveProofBooking(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium">
                {uploadError}
              </div>
            )}

            {/* Photo Previews + Real File Upload Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase block">
                  {t('worker.beforeLabel')}
                </label>
                <div className="relative h-32 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={beforeImageUrl}
                    alt="Before"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[9px] font-semibold">
                    {t('worker.preWorkBadge')}
                  </span>
                </div>
                <label className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[11px] font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  <span className="truncate">
                    {beforeFileName || t('worker.uploadBeforeBtn')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'before')}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase block">
                  {t('worker.afterLabel')}
                </label>
                <div className="relative h-32 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={afterImageUrl}
                    alt="After"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-emerald-800/90 text-white text-[9px] font-semibold">
                    {t('worker.completedBadge')}
                  </span>
                </div>
                <label className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-[11px] font-semibold cursor-pointer transition-colors">
                  <Upload className="w-3 h-3" />
                  <span className="truncate">
                    {afterFileName || t('worker.uploadAfterBtn')}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'after')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => applySamplePreset(activeProofBooking)}
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t('worker.useSamplePreset')}</span>
              </button>
            </div>

            {/* Materials Used */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase block">
                {t('worker.materialsLabel')}
              </label>
              <input
                type="text"
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 focus:outline-none"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase block">
                {t('worker.notesLabel')}
              </label>
              <textarea
                rows={2}
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                className="w-full p-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 focus:outline-none"
              />
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <div>
                📍 <strong>{t('worker.geostampLabel')}</strong> {activeProofBooking.customerAddress}
                {proofGeostamp && (
                  <span className="block font-mono text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {formatCoords(proofGeostamp.lat, proofGeostamp.lng)}
                    {proofGeostamp.accuracy ? ` (±${proofGeostamp.accuracy}m)` : ''} · GPS
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleCaptureProofGeostamp}
                disabled={workerGpsStatus === 'locating'}
                className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-semibold inline-flex items-center gap-1"
              >
                <LocateFixed className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                <span>
                  {workerGpsStatus === 'locating'
                    ? t('location.locating')
                    : t('location.captureGeostamp')}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setActiveProofBooking(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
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

      {/* Read-only interactive Before/After Proof Viewer */}
      <WorkVerificationModal
        key={viewProofBooking?.id || 'worker-proof-view'}
        isOpen={Boolean(viewProofBooking)}
        onClose={() => setViewProofBooking(null)}
        booking={viewProofBooking}
        readOnly={true}
        onDownloadReceipt={(b) => setActiveReceiptBooking(b)}
      />

      {/* Receipt Preview & Download Modal */}
      <ReceiptModal
        isOpen={Boolean(activeReceiptBooking)}
        onClose={() => setActiveReceiptBooking(null)}
        booking={activeReceiptBooking}
      />

      {/* Real-Time Live Location Tracking Modal */}
      <LiveTrackingModal
        isOpen={Boolean(activeTrackingBooking)}
        onClose={() => setActiveTrackingBooking(null)}
        booking={
          activeTrackingBooking
            ? bookings.find((b) => b.id === activeTrackingBooking.id) || activeTrackingBooking
            : null
        }
      />
    </div>
  );
}
