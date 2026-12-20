import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, MapPin, Clock, Wrench, FileText, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function WorkVerificationModal({ isOpen, onClose, booking, onVerifyAndRate }) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isCustomerApproved, setIsCustomerApproved] = useState(false);
  const { t, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

  if (!isOpen || !booking) return null;

  const localizedService = getServiceNameByRaw(booking.serviceName);
  const localizedArea = getNeighborhoodLabel('Pimpri', 'Pimpri Colony');

  const proof = booking.proof || {
    beforeImageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
    afterImageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
    materialsUsed: '16A Modular Switch + Copper Heat-Shrink Sleeving (₹180)',
    workerNotes: 'Replaced scorched terminal screws, insulated copper core, and tested load with 1500W iron.',
    uploadedAt: new Date().toISOString(),
    geostampLat: booking.customerLat,
    geostampLon: booking.customerLon,
  };

  const handleSliderMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percent);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-xl max-w-xl w-full p-5 shadow-xl border border-slate-200 flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{t('verify.title')}</h3>
              <p className="text-[11px] text-slate-500">
                {t('verify.subtitle', { service: localizedService, id: booking.id })}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Split Comparison Slider */}
        <div className="my-4">
          <div className="flex items-center justify-between mb-1.5 text-xs font-medium text-slate-600">
            <span className="text-slate-700 font-semibold">{t('verify.beforeLabel')}</span>
            <span className="text-slate-400 text-[11px]">{t('verify.slideHint')}</span>
            <span className="text-emerald-800 font-semibold">{t('verify.afterLabel')}</span>
          </div>

          <div
            className="relative h-60 w-full rounded-lg overflow-hidden cursor-ew-resize select-none border border-slate-300 bg-slate-100"
            onMouseMove={(e) => {
              if (e.buttons === 1) handleSliderMove(e);
            }}
            onTouchMove={handleSliderMove}
            onClick={handleSliderMove}
          >
            {/* After Image */}
            <img
              src={proof.afterImageUrl}
              alt="Work Completed"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />

            {/* Before Image */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={proof.beforeImageUrl}
                alt="Work Pre-repair"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{ width: '100%', maxWidth: 'none' }}
              />
            </div>

            {/* Divider Handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white text-slate-800 shadow-md border border-slate-300 flex items-center justify-center text-[10px] font-bold">
                ↔
              </div>
            </div>

            {/* Labels */}
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-medium">
              {t('verify.beforeChip')}
            </span>
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-medium">
              {t('verify.afterChip')}
            </span>
          </div>
        </div>

        {/* Audit Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4 text-xs">
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.materialsLabel')}</span>
            <p className="font-semibold text-slate-800 mt-0.5">{proof.materialsUsed || 'Standard repair consumables'}</p>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.timestampLabel')}</span>
            <p className="font-semibold text-slate-800 mt-0.5">
              {new Date(proof.uploadedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {localizedArea}
            </p>
          </div>

          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 sm:col-span-2">
            <span className="text-slate-400 text-[10px] block font-semibold">{t('verify.notesLabel')}</span>
            <p className="font-medium text-slate-800 mt-0.5">{proof.workerNotes || 'All checks passed safely.'}</p>
          </div>
        </div>

        {/* Citizen Sign-off Checkbox */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 mb-4">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isCustomerApproved}
              onChange={(e) => setIsCustomerApproved(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-slate-900 rounded border-slate-300 focus:ring-slate-700"
            />
            <span className="text-xs text-slate-700 font-medium leading-normal">
              {t('verify.checkboxText')}
            </span>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-[11px] text-slate-400">
            {t('verify.warranty')}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
            >
              {t('verify.close')}
            </button>
            <button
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
          </div>
        </div>
      </div>
    </div>
  );
}
