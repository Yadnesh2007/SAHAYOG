import React, { useMemo, useState } from 'react';
import { Users, QrCode, Copy, Check, X, RotateCcw, Trash2 } from 'lucide-react';
import {
  SAMPLE_ROOMMATES,
  TAX_PRESETS,
  getDefaultBillBreakdown,
  calculateBillBreakdown,
  calculateEqualSplit,
  formatCurrencyAmount,
  generateUpiDeepLink,
} from '../utils/billSplitter';
import { useLanguage } from '../context/LanguageContext';

export function BillSplitModal({ isOpen, onClose, booking, onSaveSplit }) {
  const { t, getServiceNameByRaw } = useLanguage();

  const [participants, setParticipants] = useState(() =>
    Array.isArray(booking?.billSplit) && booking.billSplit.length > 0
      ? booking.billSplit.map((p) => ({
          id: p.id,
          name: p.name || 'Member',
          phone: p.phone || '+91 98000 00000',
          status: p.status || 'PENDING',
          upiRef: p.upiRef || null,
        }))
      : SAMPLE_ROOMMATES
  );
  const [charges, setCharges] = useState(() => getDefaultBillBreakdown(booking));
  const [newMemberName, setNewMemberName] = useState('');
  const [copiedLinkIndex, setCopiedLinkIndex] = useState(null);

  const breakdown = useMemo(() => calculateBillBreakdown(charges), [charges]);
  const splitShares = useMemo(
    () => calculateEqualSplit(breakdown.totalAmount, participants),
    [breakdown.totalAmount, participants]
  );

  if (!isOpen || !booking) return null;

  const localizedService = getServiceNameByRaw(booking.serviceName);
  const totalAmount = breakdown.totalAmount;
  const perPersonAmount = splitShares.length > 0 ? totalAmount / splitShares.length : 0;

  const handleChargeChange = (field, rawValue) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue);
    setCharges((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? parsed : prev[field],
    }));
  };

  const handleResetCharges = () => {
    setCharges(getDefaultBillBreakdown({ ...booking, billBreakdown: null }));
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    setParticipants((prev) => [
      ...prev,
      { name: newMemberName.trim(), phone: '+91 98000 00000', status: 'PENDING' },
    ]);
    setNewMemberName('');
  };

  const handleRemoveMember = (index) => {
    setParticipants((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleToggleStatus = (index) => {
    setParticipants((prev) =>
      prev.map((p, i) => {
        if (i === index) {
          const nextStatus = p.status === 'PAID' ? 'PENDING' : 'PAID';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  const handleCopyUpiLink = (index, shareAmount) => {
    const link = generateUpiDeepLink({
      payeeName: booking.primaryWorker?.name || 'Cooperative Technician',
      amount: shareAmount,
      note: `${booking.serviceName} Shared Split`,
    });
    navigator.clipboard?.writeText(link);
    setCopiedLinkIndex(index);
    setTimeout(() => setCopiedLinkIndex(null), 2000);
  };

  const paidCount = splitShares.filter((s) => s.status === 'PAID').length;
  const isAllPaid = splitShares.length > 0 && paidCount === splitShares.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl max-w-xl w-full p-5 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('bill.title')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('bill.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Itemized Charge Inputs: Service, Tools, Travelling & Tax */}
        <div className="mt-3.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {t('bill.breakdownTitle')}
            </span>
            <button
              type="button"
              onClick={handleResetCharges}
              className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center gap-1 focus-visible:outline-none focus-visible:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t('bill.resetCharges')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="bill-service-charges"
                className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block"
              >
                {t('bill.serviceChargesLabel')}
              </label>
              <input
                id="bill-service-charges"
                type="number"
                min="0"
                step="10"
                value={charges.serviceCharges}
                onChange={(e) => handleChargeChange('serviceCharges', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bill-tools-charges"
                className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block"
              >
                {t('bill.toolsChargesLabel')}
              </label>
              <input
                id="bill-tools-charges"
                type="number"
                min="0"
                step="10"
                value={charges.toolsCharges}
                onChange={(e) => handleChargeChange('toolsCharges', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bill-travelling-charges"
                className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block"
              >
                {t('bill.travellingChargesLabel')}
              </label>
              <input
                id="bill-travelling-charges"
                type="number"
                min="0"
                step="10"
                value={charges.travellingCharges}
                onChange={(e) => handleChargeChange('travellingCharges', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="bill-tax-percent"
                  className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('bill.taxLabel')}
                </label>
                <div
                  role="group"
                  aria-label={t('bill.taxPresetsLabel')}
                  className="flex items-center gap-1"
                >
                  {TAX_PRESETS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      aria-pressed={breakdown.taxPercent === rate}
                      onClick={() => handleChargeChange('taxPercent', rate)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                        breakdown.taxPercent === rate
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>
              <input
                id="bill-tax-percent"
                type="number"
                min="0"
                max="28"
                step="0.5"
                value={charges.taxPercent}
                onChange={(e) => handleChargeChange('taxPercent', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
              />
            </div>
          </div>

          {/* Live Calculation Rollup */}
          <div className="pt-2.5 border-t border-slate-200 dark:border-slate-700 space-y-1 text-xs">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>{t('bill.subtotalLabel')}</span>
              <span className="font-mono tabular-nums">₹{formatCurrencyAmount(breakdown.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>{t('bill.taxAmountLabel', { rate: breakdown.taxPercent })}</span>
              <span className="font-mono tabular-nums">₹{formatCurrencyAmount(breakdown.taxAmount)}</span>
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-slate-100">
              <span>{t('bill.grandTotalLabel')}</span>
              <span className="font-mono tabular-nums">₹{formatCurrencyAmount(breakdown.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Total Summary */}
        <div className="my-3.5 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {t('bill.totalLabel')}
            </span>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              ₹{formatCurrencyAmount(totalAmount)}
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              {localizedService} · {t('bill.membersCount', { count: splitShares.length })}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {t('bill.perPerson')}
            </span>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              ₹{formatCurrencyAmount(perPersonAmount)}
            </div>
            <span
              className={`text-[10px] font-semibold ${
                isAllPaid ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t('bill.paidCount', { paid: paidCount, total: splitShares.length })}
            </span>
          </div>
        </div>

        {/* UPI Preview Card */}
        <div className="p-3.5 rounded-lg bg-slate-900 dark:bg-slate-950 text-white border border-transparent dark:border-slate-800 flex items-center gap-3.5 mb-3.5">
          <div className="w-16 h-16 bg-white p-1 rounded-md flex-shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
              <path d="M10 10h30v30h-30zM15 15v20h20v-20zM22 22h6v6h-6zM60 10h30v30h-30zM65 15v20h20v-20zM72 22h6v6h-6zM10 60h30v30h-30zM15 65v20h20v-20zM22 72h6v6h-6zM60 60h10v10h-10zM80 60h10v10h-10zM70 70h10v10h-10zM60 80h10v10h-10zM80 80h10v10h-10z" />
            </svg>
          </div>
          <div className="text-xs space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-100">
              <QrCode className="w-3.5 h-3.5" />
              <span>{t('bill.qrTitle')}</span>
            </div>
            <p className="text-slate-300 text-[11px]">{t('bill.qrDesc')}</p>
            <div className="text-[10px] text-slate-400 font-mono">{t('bill.vpa')}</div>
          </div>
        </div>

        {/* Members List */}
        <div className="space-y-1.5 mb-3.5">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
            {t('bill.allocationLabel')}
          </span>
          {splitShares.map((item, index) => {
            const isPaid = item.status === 'PAID';
            return (
              <div
                key={item.id}
                className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {item.name}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] font-mono tabular-nums">
                    {t('bill.shareLabel', { amount: formatCurrencyAmount(item.share) })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyUpiLink(index, item.share)}
                    className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 text-[11px]"
                    title={t('bill.upiLink')}
                  >
                    {copiedLinkIndex === index ? (
                      <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedLinkIndex === index ? t('bill.copied') : t('bill.upiLink')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(index)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                      isPaid
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isPaid ? t('bill.paid') : t('bill.markPaid')}
                  </button>

                  {splitShares.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(index)}
                      aria-label={t('bill.removeMember', { name: item.name })}
                      title={t('bill.removeMember', { name: item.name })}
                      className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Member form */}
        <form onSubmit={handleAddMember} className="flex gap-2 mb-3.5">
          <input
            type="text"
            placeholder={t('bill.addPlaceholder')}
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-200"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 whitespace-nowrap shrink-0"
          >
            {t('bill.addBtn')}
          </button>
        </form>

        {/* Footer */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('bill.footerNote')}
          </span>
          <button
            type="button"
            onClick={() => {
              if (onSaveSplit) onSaveSplit(splitShares, breakdown);
              onClose();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white border border-slate-900 dark:border-slate-100 shadow-xs whitespace-nowrap shrink-0"
          >
            {t('bill.saveBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
