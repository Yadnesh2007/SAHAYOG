import React, { useState } from 'react';
import { 
  CreditCard, 
  CheckCircle2, 
  ArrowUpRight, 
  BarChart3,
  Calculator
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';

export function WorkerEarningsLedger({ worker, workers = [], onOpenSimulator }) {
  const [activeWorkerId, setActiveWorkerId] = useState(worker?.id || 'w1');
  const { t, getServiceNameByRaw } = useLanguage();

  const currentWorker = workers.find(w => w.id === activeWorkerId) || worker;
  const localizedDays = Array.isArray(t('ledger.days')) ? t('ledger.days') : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Weekly data
  const WEEKLY_DATA = [
    { day: 'Mon', amount: 1350, jobs: 3 },
    { day: 'Tue', amount: 1850, jobs: 4 },
    { day: 'Wed', amount: 2250, jobs: 5 },
    { day: 'Thu', amount: 1850, jobs: 4 }, // Today
    { day: 'Fri', amount: 2700, jobs: 6 },
    { day: 'Sat', amount: 3150, jobs: 7 },
    { day: 'Sun', amount: 1400, jobs: 3 },
  ];

  const maxAmount = Math.max(...WEEKLY_DATA.map(d => d.amount));

  // Realistic transaction history
  const TRANSACTIONS = [
    {
      id: 'TXN-8821',
      bookingId: 'b-demo-01',
      date: 'Today, 18:30',
      citizen: 'Krishna Patel',
      neighborhood: 'Pimpri Colony',
      service: 'Electrical Repair',
      paymentMode: 'Direct UPI (PhonePe)',
      status: 'SETTLED',
      gross: 450,
      coopFee: 0,
      net: 450,
    },
    {
      id: 'TXN-8819',
      bookingId: 'b-9023',
      date: 'Today, 15:15',
      citizen: 'Sunita Kulkarni',
      neighborhood: 'Nigdi Pradhikaran',
      service: 'MCB Trip Diagnosis',
      paymentMode: 'Direct UPI (GPay)',
      status: 'SETTLED',
      gross: 650,
      coopFee: 0,
      net: 650,
    },
    {
      id: 'TXN-8815',
      bookingId: 'b-8912',
      date: 'Today, 11:00',
      citizen: 'Vikram Rao',
      neighborhood: 'Chinchwad Station',
      service: 'Ceiling Fan Rewiring',
      paymentMode: 'Cooperative Split UPI',
      status: 'SETTLED',
      gross: 400,
      coopFee: 0,
      net: 400,
    },
    {
      id: 'TXN-8804',
      bookingId: 'b-8734',
      date: 'Yesterday, 17:45',
      citizen: 'Pooja Joshi',
      neighborhood: 'Wakad Bridge',
      service: 'Socket Heat Burn Repair',
      paymentMode: 'Direct UPI (Paytm)',
      status: 'SETTLED',
      gross: 550,
      coopFee: 0,
      net: 550,
    },
    {
      id: 'TXN-8792',
      bookingId: 'b-8621',
      date: 'Yesterday, 13:30',
      citizen: 'Rajesh Mane',
      neighborhood: 'Hinjewadi Phase 1',
      service: 'Inverter Wiring Check',
      paymentMode: 'Cash on Premises',
      status: 'SETTLED',
      gross: 800,
      coopFee: 0,
      net: 800,
    },
  ];

  const totalWeekly = WEEKLY_DATA.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 sm:p-6 space-y-6">
      {/* Header & Worker Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
              {t('ledger.title')}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('ledger.subtitle')}
          </p>
        </div>

        {/* Worker Selector & Simulator Jump */}
        <div className="flex flex-wrap items-center gap-2">
          {workers.length > 1 && (
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium px-1">{t('ledger.technicianLabel')}</span>
              {workers.map(w => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setActiveWorkerId(w.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    currentWorker?.id === w.id
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {w.name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}

          {typeof onOpenSimulator === 'function' && (
            <button
              type="button"
              onClick={onOpenSimulator}
              className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{t('ledger.openSimulator')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{t('ledger.weeklyNet')}</span>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            ₹{totalWeekly.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> {t('ledger.vsLastWeek')}
          </span>
        </div>

        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{t('ledger.brokerage')}</span>
          <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
            ₹0.00
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('ledger.nonProfit')}</span>
        </div>

        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{t('ledger.avgPayout')}</span>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            ₹485
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('ledger.basedOn')}</span>
        </div>

        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{t('ledger.standbyCredits')}</span>
          <div className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            ₹650
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('ledger.backupPay')}</span>
        </div>
      </div>

      {/* Interactive Daily Earnings Bar Graph */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              {t('ledger.dailyTitle')}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('ledger.dailySub')}
            </p>
          </div>

          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
            {t('ledger.total', { amount: totalWeekly })}
          </span>
        </div>

        {/* Bar Chart Container */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-2 px-2">
            {WEEKLY_DATA.map((item, idx) => {
              const heightPercent = Math.max(15, Math.round((item.amount / maxAmount) * 100));
              const isToday = item.day === 'Thu';

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group relative">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-9 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-semibold py-1 px-2 rounded shadow-md whitespace-nowrap z-10">
                    ₹{item.amount} ({t('ledger.jobsShort', { count: item.jobs })})
                  </div>

                  {/* Bar Value */}
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100">
                    ₹{item.amount}
                  </span>

                  {/* Visual Bar */}
                  <div className="w-full bg-slate-200/80 dark:bg-slate-700/80 rounded-t-md h-32 flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        isToday
                          ? 'bg-slate-900 dark:bg-slate-100 group-hover:bg-slate-800 dark:group-hover:bg-white'
                          : 'bg-slate-600 dark:bg-slate-400 group-hover:bg-slate-700 dark:group-hover:bg-slate-300'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>

                  {/* Day Label */}
                  <span className={`text-[11px] font-semibold ${
                    isToday ? 'text-slate-900 dark:text-slate-100 font-bold underline' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {localizedDays[idx] || item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
            {t('ledger.historyTitle')}
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('ledger.historySub')}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px] font-semibold">
              <tr>
                <th className="py-2.5 px-3">{t('ledger.thTxn')}</th>
                <th className="py-2.5 px-3">{t('ledger.thCitizen')}</th>
                <th className="py-2.5 px-3">{t('ledger.thService')}</th>
                <th className="py-2.5 px-3">{t('ledger.thMethod')}</th>
                <th className="py-2.5 px-3 text-right">{t('ledger.thAmount')}</th>
                <th className="py-2.5 px-3 text-center">{t('ledger.thStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {TRANSACTIONS.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-2.5 px-3">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 block">{txn.id}</span>
                    <span className="text-[10px] text-slate-400">{txn.date}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">{txn.citizen}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">{txn.neighborhood}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-medium">
                    {getServiceNameByRaw(txn.service)}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                      <CreditCard className="w-3 h-3 text-slate-400" />
                      {txn.paymentMode}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-slate-100">
                    ₹{txn.net}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                      {t('ledger.cleared')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
