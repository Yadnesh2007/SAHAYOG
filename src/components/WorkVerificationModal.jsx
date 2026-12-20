import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, X, FileDown, Eye } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const FALLBACK_BEFORE_IMG =
  'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80';
const FALLBACK_AFTER_IMG =
  'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80';

export function WorkVerificationModal({
  isOpen,
  onClose,
  booking,
  onVerifyAndRate,
  readOnly = false,
  onDownloadReceipt,
}) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isCustomerApproved, setIsCustomerApproved] = useState(() =>
    Boolean(booking?.proof?.verifiedByCustomer)
  );
  const [beforeImgFailed, setBeforeImgFailed] = useState(false);
  const [afterImgFailed, setAfterImgFailed] = useState(false);
  const { t, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

  if (!isOpen || !booking) return null;

  const localizedService = getServiceNameByRaw(booking.serviceName);
  const localizedArea = getNeighborhoodLabel(booking.neighborhood || 'Pimpri');

  const proof = booking.proof || {
    beforeImageUrl: FALLBACK_BEFORE_IMG,
    afterImageUrl: FALLBACK_AFTER_IMG,
    materialsUsed: '16A Modular Switch + Copper Heat-Shrink Sleeving (₹180)',
    workerNotes:
      'Replaced scorched terminal screws, insulated copper core, and tested load with 1500W iron.',
    uploadedAt: booking.createdAt || '2026-09-03T18:30:00.000Z',
    geostampLat: booking.customerLat,
    geostampLon: booking.customerLon,
    verifiedByCustomer: false,
  };

  const beforeSrc = beforeImgFailed ? FALLBACK_BEFORE_IMG : proof.beforeImageUrl || FALLBACK_BEFORE_IMG;
  const afterSrc = afterImgFailed ? FALLBACK_AFTER_IMG : proof.afterImageUrl || FALLBACK_AFTER_IMG;

  const isAlreadyVerified = Boolean(proof.verifiedByCustomer || booking.status === 'RATED');
  const uploadedTime = (() => {
    const dt = new Date(proof.uploadedAt || booking.createdAt || '2026-09-03T18:30:00.000Z');
    return Number.isNaN(dt.getTime())
      ? ''
      : dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl max-w-xl w-full p-5 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200">
              {readOnly ? <Eye className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{t('verify.title')}</h3>
                {isAlreadyVerified && (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                    {t('verify.verifiedBadge')}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('verify.subtitle', { service: localizedService, id: booking.id })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Split Comparison Slider (clip-path masking keeps both images full-width & undistorted) */}
        <div className="my-4">
          <div className="flex items-center justify-between mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span className="text-slate-700 dark:text-slate-200 font-semibold">{t('verify.beforeLabel')}</span>
            <span className="text-slate-400 text-[11px]">{t('verify.slideHint')}</span>
            <span className="text-emerald-800 dark:text-emerald-400 font-semibold">{t('verify.afterLabel')}</span>
          </div>

          <div className="relative h-64 w-full rounded-lg overflow-hidden select-none border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
            {/* After Image (base full-bleed layer) */}
            <img
              src={afterSrc}
              alt="Work Completed"
              onError={() => setAfterImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />

            {/* Before Image (clipped cleanly with clip-path instead of squishing width) */}
            <img
              src={beforeSrc}
              alt="Work Pre-repair"
              onError={() => setBeforeImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            />

            {/* Divider Handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-slate-800 shadow-md border border-slate-300 flex items-center justify-center text-[11px] font-bold">
                ↔
              </div>
            </div>

            {/* Labels */}
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-semibold pointer-events-none">
              {t('verify.beforeChip')}
            </span>
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-emerald-900/85 text-white text-[10px] font-semibold pointer-events-none">
              {t('verify.afterChip')}
            </span>

            {/* Invisible accessible range slider overlay for smooth mouse, touch & keyboard control */}
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              aria-label={t('verify.slideHint')}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize m-0 z-10"
            />
          </div>

          {/* Visible percentage indicator */}
          <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-400 font-mono">
            <span>{Math.round(sliderPosition)}% {t('verify.beforeChip')}</span>
            <span>{Math.round(100 - sliderPosition)}% {t('verify.afterChip')}</span>
          </div>
        </div>

        {/* Audit Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4 text-xs">
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.materialsLabel')}</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
              {proof.materialsUsed || 'Standard repair consumables'}
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.timestampLabel')}</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
              {uploadedTime ? `${uploadedTime} • ` : ''}
              {localizedArea}
            </p>
            {typeof proof.geostampLat === 'number' && typeof proof.geostampLon === 'number' && (
              <p className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                {proof.geostampLat.toFixed(4)}, {proof.geostampLon.toFixed(4)}
                {proof.geostampAccuracy ? ` (±${proof.geostampAccuracy}m)` : ''}
                {proof.locationSource === 'gps' ? ' · GPS' : ''}
              </p>
            )}
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700 sm:col-span-2">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.notesLabel')}</span>
            <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
              {proof.workerNotes || 'All checks passed safely.'}
            </p>
          </div>
        </div>

        {/* Citizen Sign-off Checkbox or Status Banner */}
        {readOnly || isAlreadyVerified ? (
          <div
            className={`p-3 rounded-lg border mb-4 text-xs font-medium flex items-center gap-2 ${
              isAlreadyVerified
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 flex-shrink-0 ${
                isAlreadyVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
              }`}
            />
            <span>
              {isAlreadyVerified ? t('verify.alreadyVerifiedText') : t('verify.awaitingSignOffText')}
            </span>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700 mb-4">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isCustomerApproved}
                onChange={(e) => setIsCustomerApproved(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-slate-900 rounded border-slate-300 dark:border-slate-600 focus:ring-slate-700"
              />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-medium leading-normal">
                {t('verify.checkboxText')}
              </span>
            </label>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] text-slate-400">{t('verify.warranty')}</span>
          <div className="flex items-center gap-2">
            {onDownloadReceipt && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDownloadReceipt(booking);
                }}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                <span>{t('customer.downloadReceipt')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {t('verify.close')}
            </button>
            {!readOnly && !isAlreadyVerified && onVerifyAndRate && (
              <button
                type="button"
                disabled={!isCustomerApproved}
                onClick={() => {
                  onVerifyAndRate();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed border border-emerald-700 shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t('verify.signOffBtn')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
