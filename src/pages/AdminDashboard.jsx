import React, { useState } from 'react';
import { 
  Users, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle, 
  Star, 
  Scale, 
  TrendingUp, 
  ShieldCheck, 
  MapPin, 
  BarChart2,
  Download,
  FileDown,
  FileText,
  Radio,
  Square
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { MapView } from '../components/MapView';
import { ReceiptModal } from '../components/ReceiptModal';
import { StatusBadge } from '../components/StatusBadge';
import {
  downloadBookingsSummaryCsv,
  downloadBookingsSummaryJson,
  downloadBookingsSummaryPdf,
  downloadBookingsSummaryTxt,
} from '../utils/exportReceipt';

export function AdminDashboard() {
  const {
    workers,
    bookings,
    liveCustomerLocation,
    simulatingWorkerIds,
    startWorkerRouteSimulation,
    stopWorkerRouteSimulation,
    updateCustomerLiveLocation,
  } = useAppState();
  const { t, currentLang, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();
  const [activeReceiptBooking, setActiveReceiptBooking] = useState(null);
  const isFleetSimulating = simulatingWorkerIds.length > 0;

  const handleToggleFleetSimulation = () => {
    if (isFleetSimulating) {
      workers.forEach((w) => stopWorkerRouteSimulation(w.id));
    } else {
      const targetLat = liveCustomerLocation?.lat ?? 18.6279;
      const targetLng = liveCustomerLocation?.lng ?? 73.8010;
      workers.forEach((w) => startWorkerRouteSimulation(w.id, targetLat, targetLng));
    }
  };

  const summaryOptions = {
    title: t('customer.receipt.summaryTitle'),
    footerNote: t('customer.receipt.footerNote'),
    lang: currentLang,
    formatService: (name) => getServiceNameByRaw(name),
    formatNeighborhood: (area) => getNeighborhoodLabel(area),
  };

  const completedCount = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'RATED').length;
  const emergencyCount = bookings.filter(b => b.priority === 'EMERGENCY').length;

  const STATS = [
    { label: t('admin.kpiCitizens'), value: '1,248', change: t('admin.kpiCitizensSub'), icon: Users },
    { label: t('admin.kpiTechs'), value: `${workers.length + 183}`, change: t('admin.kpiTechsSub'), icon: Wrench },
    { label: t('admin.kpiDispatches'), value: `${72 + bookings.length}`, change: t('admin.kpiDispatchesSub'), icon: TrendingUp },
    { label: t('admin.kpiCompleted'), value: `${1034 + completedCount}`, change: t('admin.kpiCompletedSub'), icon: CheckCircle2 },
    { label: t('admin.kpiEmergency'), value: `${14 + emergencyCount}`, change: t('admin.kpiEmergencySub'), icon: AlertTriangle },
    { label: t('admin.kpiRating'), value: '4.85 / 5.0', change: t('admin.kpiRatingSub'), icon: Star },
  ];

  const SERVICE_BREAKDOWN = [
    { name: getServiceNameByRaw('Electrical Repair'), count: 48, percentage: 38, color: 'bg-slate-800 dark:bg-slate-200' },
    { name: getServiceNameByRaw('Plumbing Service'), count: 36, percentage: 28, color: 'bg-slate-700 dark:bg-slate-300' },
    { name: getServiceNameByRaw('AC Servicing & Gas Check'), count: 24, percentage: 19, color: 'bg-slate-600 dark:bg-slate-400' },
    { name: getServiceNameByRaw('Deep Home Cleaning'), count: 12, percentage: 9, color: 'bg-slate-500 dark:bg-slate-500' },
    { name: `${t('categories.Gardening')} & ${t('categories.Cooking')}`, count: 8, percentage: 6, color: 'bg-slate-400 dark:bg-slate-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              {t('admin.badge')}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t('admin.ledgerTag')}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-heading mt-1">
            {t('admin.title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('admin.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadBookingsSummaryPdf(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{t('admin.exportSummaryPdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryTxt(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
            <span>{t('admin.exportSummaryTxt')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryCsv(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
            <span>{t('admin.exportCsv')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryJson(bookings)}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
            <span>{t('admin.exportJson')}</span>
          </button>

          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span>{t('admin.balancerActive')}</span>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</span>
                <Icon className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100 block">{stat.value}</span>
              <span className="text-[10px] text-slate-400 block">{stat.change}</span>
            </div>
          );
        })}
      </div>

      {/* Innovation Highlight: Cooperative Workload Balancing Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Workload Balancing & Demand */}
        <div className="lg:col-span-6 space-y-6">
          {/* Workload balancing cards */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t('admin.workloadTitle')}
                </h3>
              </div>
              <span className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                {t('admin.antiBurnout')}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('admin.workloadDesc')}
            </p>

            <div className="space-y-2.5 pt-1">
              {workers.map((w) => {
                const maxDailyCap = 5;
                const percentage = Math.min(100, Math.round((w.current_workload / maxDailyCap) * 100));

                return (
                  <div key={w.id} className="p-3 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={w.avatar} alt={w.name} className="w-6 h-6 rounded-full object-cover border border-slate-300 dark:border-slate-600" />
                        <div>
                          <strong className="text-slate-900 dark:text-slate-100 font-semibold">{w.name}</strong>
                          <span className="text-slate-400 text-[10px] ml-1.5">({w.skills[0]})</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{t('admin.jobsQuota', { used: w.current_workload, max: maxDailyCap })}</span>
                        <span className="text-[10px] text-slate-400 block">{t('admin.reliability', { score: w.cooperative_score })}</span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-700 dark:bg-slate-200 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bookings by Service */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('admin.demandTitle')}</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">{t('admin.dailyBreakdown')}</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {SERVICE_BREAKDOWN.map((s, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                    <span>{s.name}</span>
                    <span>{t('admin.requestsPct', { count: s.count, pct: s.percentage })}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className={`${s.color} h-full rounded-full`} style={{ width: `${s.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Real-time Map */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t('admin.coverageTitle')}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleToggleFleetSimulation}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors border ${
                  isFleetSimulating
                    ? 'bg-red-700 text-white border-red-700 hover:bg-red-800'
                    : 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800'
                }`}
              >
                {isFleetSimulating ? (
                  <>
                    <Square className="w-2.5 h-2.5 fill-white" />
                    <span>{t('location.stopSimBtn')}</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-3 h-3" />
                    <span>{t('location.simFleetBtn')}</span>
                  </>
                )}
              </button>
            </div>

            <MapView
              workers={workers}
              customerLocation={
                liveCustomerLocation
                  ? {
                      lat: liveCustomerLocation.lat,
                      lng: liveCustomerLocation.lng,
                      label: `Live GPS (${liveCustomerLocation.wardName || 'PCMC'})`,
                      accuracy: liveCustomerLocation.accuracy,
                      isLive: true,
                    }
                  : { lat: 18.6279, lng: 73.8010, label: 'PCMC Central Ward' }
              }
              onLocationChange={(coords) => {
                if (coords.source === 'gps') {
                  updateCustomerLiveLocation(coords);
                }
              }}
              height="400px"
            />
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 shadow-2xs">
            <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              <span>{t('admin.complianceTitle')}</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
              {t('admin.complianceBody')}
            </p>
          </div>
        </div>
      </div>
      {/* Bookings & Individual Receipt Reports Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('admin.reportsTableTitle')}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('admin.reportsTableSub')}</p>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {bookings.length} {t('admin.recordsLabel')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">{t('customer.receipt.refLabel')}</th>
                <th className="px-4 py-3 font-bold">{t('admin.colService')}</th>
                <th className="px-4 py-3 font-bold">{t('customer.receipt.statusLabel')}</th>
                <th className="px-4 py-3 font-bold">{t('customer.receipt.technicianLabel')}</th>
                <th className="px-4 py-3 font-bold">{t('admin.colProof')}</th>
                <th className="px-4 py-3 font-bold text-right">{t('admin.colAmount')}</th>
                <th className="px-4 py-3 font-bold text-right">{t('admin.colAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bookings.map((b) => {
                const activeWorker =
                  b.status === 'REASSIGNED' ? b.backupWorker : b.primaryWorker;
                const proofState = b.proof
                  ? b.proof.verifiedByCustomer || b.status === 'RATED'
                    ? 'VERIFIED'
                    : 'SUBMITTED'
                  : 'NONE';

                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {b.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {getServiceNameByRaw(b.serviceName)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={b.status}
                        isEmergency={b.priority === 'EMERGENCY'}
                      />
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      <span>{activeWorker?.name || 'Pending'}</span>
                      {(b.autoAssignedToStandby || b.status === 'REASSIGNED') && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                          {t('score.standbyAutoBadge')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          proofState === 'VERIFIED'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : proofState === 'SUBMITTED'
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {proofState}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      ₹{b.estimatedPrice ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setActiveReceiptBooking(b)}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <FileDown className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                        <span>{t('customer.downloadReceipt')}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Preview & Download Modal */}
      <ReceiptModal
        isOpen={Boolean(activeReceiptBooking)}
        onClose={() => setActiveReceiptBooking(null)}
        booking={activeReceiptBooking}
      />
    </div>
  );
}
