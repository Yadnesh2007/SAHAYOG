import React, { useState } from 'react';
import {
  X,
  FileDown,
  FileText,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  buildReceiptText,
  downloadBookingReceiptPdf,
  downloadBookingReceiptTxt,
} from '../utils/exportReceipt';

export function ReceiptModal({ isOpen, onClose, booking }) {
  const { t, currentLang, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !booking) return null;

  const activeWorker = booking.status === 'REASSIGNED' ? booking.backupWorker : booking.primaryWorker;
  const localizedService = getServiceNameByRaw(booking.serviceName);
  const localizedNeighborhood = getNeighborhoodLabel(booking.neighborhood);
  const splitShares = Array.isArray(booking.billSplit)
    ? booking.billSplit
    : Array.isArray(booking.splitShares)
    ? booking.splitShares
    : [];
  const ratingNotes = booking.rating?.review || booking.rating?.comment || '';

  const receiptLabels = {
    title: t('customer.receipt.title'),
    refLabel: t('customer.receipt.refLabel'),
    dateLabel: t('customer.receipt.dateLabel'),
    statusLabel: t('customer.receipt.statusLabel'),
    priorityLabel: t('customer.receipt.priorityLabel'),
    customerLabel: t('customer.receipt.customerLabel'),
    addressLabel: t('customer.receipt.addressLabel'),
    technicianLabel: t('customer.receipt.technicianLabel'),
    issueLabel: t('customer.receipt.issueLabel'),
    chargeLabel: t('customer.receipt.chargeLabel'),
    splitTitle: t('customer.receipt.splitTitle'),
    ratingTitle: t('customer.receipt.ratingTitle'),
    footerNote: t('customer.receipt.footerNote'),
    printHint: t('customer.receipt.printHint'),
    localizedServiceName: localizedService,
    localizedNeighborhood,
    lang: currentLang,
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      await downloadBookingReceiptPdf(booking, receiptLabels);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadTxt = () => {
    downloadBookingReceiptTxt(booking, receiptLabels);
  };

  const handleCopyText = () => {
    const text = buildReceiptText(booking, receiptLabels);
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold font-heading">{receiptLabels.title}</h3>
            </div>
            <p className="text-[11px] text-slate-300">{receiptLabels.footerNote}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('customer.receipt.closeBtn')}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Body Preview */}
        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {receiptLabels.refLabel}
              </span>
              <span className="font-mono font-bold text-slate-900 text-sm">{booking.id}</span>
            </div>
            <div className="text-right">
              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800 text-[10px] font-bold">
                {booking.status}
              </span>
              <span className="block text-[10px] text-slate-500 mt-0.5">
                {booking.priority || 'NORMAL'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {receiptLabels.customerLabel}
              </span>
              <span className="font-semibold text-slate-900 mt-0.5 block">
                {booking.customerName || 'Resident'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {receiptLabels.dateLabel}
              </span>
              <span className="font-semibold text-slate-900 mt-0.5 block tabular-nums">
                {booking.bookingDate} {booking.bookingTime}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {receiptLabels.technicianLabel}
              </span>
              <span className="font-semibold text-slate-900 mt-0.5 block">
                {activeWorker?.name || 'Pending assignment'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {receiptLabels.addressLabel}
              </span>
              <span className="font-medium text-slate-800 mt-0.5 block">
                {booking.customerAddress} ({localizedNeighborhood})
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="font-bold text-slate-900">{localizedService}</div>
            <p className="text-slate-600 leading-relaxed">
              <strong className="text-slate-700">{receiptLabels.issueLabel}:</strong>{' '}
              {booking.problemDescription}
            </p>
          </div>

          {splitShares.length > 0 && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                {receiptLabels.splitTitle}
              </div>
              <div className="divide-y divide-slate-200/80">
                {splitShares.map((s, idx) => (
                  <div key={idx} className="py-1 flex items-center justify-between">
                    <span className="text-slate-700">
                      {s.name || s.flat || s.label || `Member ${idx + 1}`}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      ₹{s.share ?? s.amount ?? 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {booking.rating && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                {receiptLabels.ratingTitle}
              </div>
              <div className="font-semibold text-slate-900">
                {booking.rating.stars} / 5 ⭐ · {booking.rating.tag}
              </div>
              {ratingNotes && <p className="text-slate-600">{ratingNotes}</p>}
            </div>
          )}

          <div className="pt-3 border-t-2 border-slate-900 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">{receiptLabels.chargeLabel}</span>
            <span className="text-xl font-extrabold font-mono text-slate-900 tabular-nums">
              ₹{booking.estimatedPrice ?? 0}
            </span>
          </div>
        </div>

        {/* Download Actions Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="px-3 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? t('customer.receipt.copiedBtn') : t('customer.receipt.copyBtn')}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-slate-700" />
              <span>{t('customer.receipt.downloadTxt')}</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>
                {isGeneratingPdf
                  ? t('customer.receipt.generatingPdf')
                  : t('customer.receipt.downloadPdf')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
