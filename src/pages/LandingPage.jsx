import React from 'react';
import { 
  ShieldCheck, 
  Zap, 
  Wrench, 
  Sparkles, 
  Users, 
  ArrowRight, 
  Mic,
  AlertCircle,
  Check,
  X,
  Building2,
  Wind
} from 'lucide-react';
import { SERVICES_CATALOG } from '../data/servicesData';
import { MapView } from '../components/MapView';
import { DashboardInfoSections } from '../components/DashboardInfoSections';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';

export function LandingPage({ onSelectService, onOpenVoiceModal, onNavigate, onOpenChat }) {
  const { workers } = useAppState();
  const { t, getServiceText } = useLanguage();

  const WORKFLOW_STEPS = t('landing.steps');
  const COMPARISON = t('landing.compRows');

  return (
    <div className="space-y-12 pb-16 bg-slate-100 dark:bg-slate-950 animate-fadeIn transition-colors duration-200">
      {/* 1. TOPIC: TRUST & COOPERATIVE CITIZEN BOND (Hero Banner with community_trust_technician.jpg) */}
      <section className="relative overflow-hidden border-b border-slate-800 text-white min-h-[480px] flex items-center">
        {/* Background Image: Indian Technician & Senior Citizen Handshake */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('/images/community_trust_technician.jpg')` }}
        />
        {/* Dark Slate & Navy Gradient Overlay for high-contrast legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/92 to-slate-900/70" />
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-slate-950/40 to-slate-950/80" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800/90 text-slate-200 text-xs font-semibold border border-slate-700/80 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('landing.utilityBadge')}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight font-heading leading-tight drop-shadow-sm">
              {t('landing.heroLine1')}<br />
              <span className="text-slate-300 font-bold">
                {t('landing.heroLine2')}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl font-normal drop-shadow-xs">
              {t('landing.heroBody')}
            </p>

            {/* High-Efficiency Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                onClick={() => onNavigate('book')}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs tracking-wide shadow-md flex items-center gap-2 transition-all active:scale-[0.99]"
              >
                <span>{t('landing.requestService')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
              </button>

              <button
                onClick={onOpenVoiceModal}
                className="px-4 py-2.5 rounded-lg bg-slate-800/90 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-700 shadow-sm flex items-center gap-2 transition-colors backdrop-blur-xs"
              >
                <Mic className="w-3.5 h-3.5 text-slate-300" />
                <span>{t('landing.voiceBtn')}</span>
              </button>

              <button
                onClick={() => onNavigate('emergency')}
                className="px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold text-xs border border-red-600 shadow-sm flex items-center gap-2 transition-colors"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{t('landing.emergencyDispatch')}</span>
              </button>
            </div>

            {/* Credibility Key Metrics */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl text-left">
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-white font-mono block">12 mins</span>
                <span className="text-[10px] text-slate-300">{t('landing.metricArrivalLabel')}</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-emerald-400 block">100%</span>
                <span className="text-[10px] text-slate-300">{t('landing.metricFailoverLabel')}</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-amber-400 font-mono block">4.85 / 5.0</span>
                <span className="text-[10px] text-slate-300">{t('landing.metricSatLabel')}</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-white block">{t('landing.metricFeeValue')}</span>
                <span className="text-[10px] text-slate-300">{t('landing.metricFeeLabel')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TOPIC: MULTI-CATEGORY TRADES (Banner with services_multicategory_montage.jpg) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Visual Topic Header Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-xs">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('/images/services_multicategory_montage.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/60" />

          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
            <div className="max-w-xl space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800/80 text-[11px] font-semibold text-slate-200 border border-slate-700">
                <span>{t('landing.catalogBadge')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {t('landing.catalogTitle')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {t('landing.catalogDesc')}
              </p>
            </div>

            <button 
              onClick={() => onNavigate('book')}
              className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-xs flex items-center gap-1.5 self-start md:self-auto transition-colors"
            >
              <span>{t('landing.exploreRates')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
            </button>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SERVICES_CATALOG.map((serv) => {
            const loc = getServiceText(serv);
            return (
              <div
                key={serv.id}
                onClick={() => onSelectService(serv)}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs hover:border-slate-400 dark:hover:border-slate-600 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                      {serv.category === 'Electrical' && <Zap className="w-4 h-4" />}
                      {serv.category === 'Plumbing' && <Wrench className="w-4 h-4" />}
                      {serv.category === 'Cleaning' && <Sparkles className="w-4 h-4" />}
                      {serv.category === 'Appliance Repair' && <Wind className="w-4 h-4" />}
                      {serv.category === 'Gardening' && <ShieldCheck className="w-4 h-4" />}
                      {serv.category === 'Cooking' && <Users className="w-4 h-4" />}
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {loc.localizedCategory}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{loc.localizedName}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {loc.localizedDescription}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                    ₹{serv.basePrice} <span className="font-normal text-slate-400 dark:text-slate-500 text-[10px]">{t('landing.base')}</span>
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <span>{t('landing.bookNow')}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. TOPIC: PREVENTIVE UPKEEP & HOME HYGIENE (Dual Feature Cards with ac_technician_repair.jpg and home_cleaning_sanitization.jpg) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card A: AC & Appliance Upkeep */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-xs min-h-[220px] flex items-end">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('/images/ac_technician_repair.jpg')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-slate-900/25" />

            <div className="relative p-5 text-white space-y-1.5 w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700 text-slate-200 inline-block">
                {t('landing.upkeepBadge')}
              </span>
              <h3 className="text-base font-bold font-heading">
                {t('landing.upkeepTitle')}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                {t('landing.upkeepDesc')}
              </p>
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('customer')}
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-slate-200 flex items-center gap-1"
                >
                  <span>{t('landing.viewUpkeep')}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Card B: Deep Cleaning & Sanitization */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-xs min-h-[220px] flex items-end">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url('/images/home_cleaning_sanitization.jpg')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-slate-900/25" />

            <div className="relative p-5 text-white space-y-1.5 w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800/90 border border-slate-700 text-slate-200 inline-block">
                {t('landing.hygieneBadge')}
              </span>
              <h3 className="text-base font-bold font-heading">
                {t('landing.hygieneTitle')}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                {t('landing.hygieneDesc')}
              </p>
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('book')}
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-slate-200 flex items-center gap-1"
                >
                  <span>{t('landing.bookCleaning')}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cooperative Comparison Table */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
              {t('landing.compareTitle')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('landing.compareSub')}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase text-[10px] font-semibold border-y border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2.5 px-3">{t('landing.thMetric')}</th>
                  <th className="py-2.5 px-3 text-slate-900 dark:text-slate-100 font-bold bg-slate-100/80 dark:bg-slate-800">{t('landing.thCoop')}</th>
                  <th className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{t('landing.thCorp')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {COMPARISON.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{row.feature}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>{row.coop}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <X className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
                        <span>{row.corporate}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5-Step Transparent Workflow */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
            {t('landing.workflowTitle')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('landing.workflowSub')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-2 relative"
            >
              <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 block">{step.num}</span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">{step.title}</h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. TOPIC: SMART CITY TOWNSHIP & GEOGRAPHIC COVERAGE (Section with smart_city_township_aerial.jpg) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {/* Township Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-xs mb-3">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('/images/smart_city_township_aerial.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/50" />

          <div className="relative p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
            <div className="max-w-xl space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800/80 text-[11px] font-semibold text-slate-200 border border-slate-700">
                <Building2 className="w-3.5 h-3.5 text-slate-300" />
                <span>{t('landing.mapBadge')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {t('landing.mapTitle')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {t('landing.mapDesc')}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/80 px-3.5 py-2 rounded-lg border border-slate-700/80 backdrop-blur-xs text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-semibold text-slate-200">{t('landing.liveActive')}</span>
            </div>
          </div>
        </div>

        {/* Leaflet Map Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-xs">
          <MapView
            workers={workers}
            center={[18.6298, 73.7997]}
            selectedWorkerId={null}
          />
        </div>
      </section>

      {/* About, Services & Contact Sections below the Map */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <DashboardInfoSections
          onSelectService={onSelectService}
          onNavigateToBook={() => onNavigate('book')}
          onOpenChat={onOpenChat}
        />
      </div>
    </div>
  );
}
