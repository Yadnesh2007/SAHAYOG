import React from 'react';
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
  FileText
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { MapView } from '../components/MapView';
import {
  downloadBookingsSummaryCsv,
  downloadBookingsSummaryJson,
  downloadBookingsSummaryPdf,
  downloadBookingsSummaryTxt,
} from '../utils/exportReceipt';

export function AdminDashboard() {
  const { workers, bookings } = useAppState();
  const { t, currentLang, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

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
    { name: getServiceNameByRaw('Electrical Repair'), count: 48, percentage: 38, color: 'bg-slate-800' },
    { name: getServiceNameByRaw('Plumbing Service'), count: 36, percentage: 28, color: 'bg-slate-700' },
    { name: getServiceNameByRaw('AC Servicing & Gas Check'), count: 24, percentage: 19, color: 'bg-slate-600' },
    { name: getServiceNameByRaw('Deep Home Cleaning'), count: 12, percentage: 9, color: 'bg-slate-500' },
    { name: `${t('categories.Gardening')} & ${t('categories.Cooking')}`, count: 8, percentage: 6, color: 'bg-slate-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-800">
              {t('admin.badge')}
            </span>
            <span className="text-xs text-slate-500">{t('admin.ledgerTag')}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-heading mt-1">
            {t('admin.title')}
          </h1>
          <p className="text-xs text-slate-500">
            {t('admin.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadBookingsSummaryPdf(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{t('admin.exportSummaryPdf')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryTxt(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-700" />
            <span>{t('admin.exportSummaryTxt')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryCsv(bookings, summaryOptions)}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-700" />
            <span>{t('admin.exportCsv')}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadBookingsSummaryJson(bookings)}
            className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-700" />
            <span>{t('admin.exportJson')}</span>
          </button>

          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>{t('admin.balancerActive')}</span>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="p-4 bg-white rounded-xl border border-slate-200/90 shadow-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">{stat.label}</span>
                <Icon className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <span className="text-xl font-bold text-slate-900 block">{stat.value}</span>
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
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {t('admin.workloadTitle')}
                </h3>
              </div>
              <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                {t('admin.antiBurnout')}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {t('admin.workloadDesc')}
            </p>

            <div className="space-y-2.5 pt-1">
              {workers.map((w) => {
                const maxDailyCap = 5;
                const percentage = Math.min(100, Math.round((w.current_workload / maxDailyCap) * 100));

                return (
                  <div key={w.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={w.avatar} alt={w.name} className="w-6 h-6 rounded-full object-cover border border-slate-300" />
                        <div>
                          <strong className="text-slate-900 font-semibold">{w.name}</strong>
                          <span className="text-slate-400 text-[10px] ml-1.5">({w.skills[0]})</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-semibold text-slate-800">{t('admin.jobsQuota', { used: w.current_workload, max: maxDailyCap })}</span>
                        <span className="text-[10px] text-slate-400 block">{t('admin.reliability', { score: w.cooperative_score })}</span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-700 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bookings by Service */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">{t('admin.demandTitle')}</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">{t('admin.dailyBreakdown')}</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {SERVICE_BREAKDOWN.map((s, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>{s.name}</span>
                    <span>{t('admin.requestsPct', { count: s.count, pct: s.percentage })}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className={`${s.color} h-full rounded-full`} style={{ width: `${s.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Real-time Map */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  {t('admin.coverageTitle')}
                </h3>
              </div>
              <span className="text-xs text-slate-400">{t('admin.perimeter')}</span>
            </div>

            <MapView
              workers={workers}
              customerLocation={{ lat: 18.6279, lng: 73.8010, label: 'PCMC Central Ward' }}
              height="400px"
            />
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1.5 shadow-2xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-slate-700" />
              <span>{t('admin.complianceTitle')}</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              {t('admin.complianceBody')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
