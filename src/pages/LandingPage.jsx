import React from 'react';
import { 
  ShieldCheck, 
  Zap, 
  Wrench, 
  Sparkles, 
  Clock, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  Star, 
  Scale, 
  PhoneCall,
  MapPin,
  Mic,
  AlertCircle,
  TrendingUp,
  Check,
  X,
  Building2,
  Wind
} from 'lucide-react';
import { SERVICES_CATALOG } from '../data/servicesData';
import { MapView } from '../components/MapView';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';

export function LandingPage({ onSelectService, onOpenVoiceModal, onNavigate }) {
  const { workers } = useAppState();
  const { t } = useLanguage();

  const WORKFLOW_STEPS = [
    { 
      num: '01', 
      title: '1. Citizen Request', 
      desc: 'Submit problem details via text or voice in Marathi, Hindi, or English. Normal or emergency priority.' 
    },
    { 
      num: '02', 
      title: '2. Multi-Factor Allocation', 
      desc: 'Transparent formula computes Skill (40%), Distance (25%), Readiness (15%), Rating (10%), and Workload (10%).' 
    },
    { 
      num: '03', 
      title: '3. Guaranteed Standby', 
      desc: 'Primary technician dispatched while a standby backup technician is auto-reserved to prevent service cancellation.' 
    },
    { 
      num: '04', 
      title: '4. Verified Work Audit', 
      desc: 'Technician uploads geo-tagged Before & After photos with materials used audit log.' 
    },
    { 
      num: '05', 
      title: '5. Direct Settlement & Rating', 
      desc: 'Citizen inspects work, pays directly with 0% platform fee, and workload quota updates to protect workers.' 
    }
  ];

  const COMPARISON = [
    { feature: 'Worker Commission Fee', coop: '0% (100% Direct to Worker)', corporate: '20% - 30% Platform Cut' },
    { feature: 'Service Reliability Guarantee', coop: 'Automated Standby Backup Failover', corporate: 'Frequent Cancellation & Re-booking' },
    { feature: 'Quality Verification', coop: 'Mandatory Before/After Geostamped Audit', corporate: 'Self-Reported / Minimal Proof' },
    { feature: 'Workload & Anti-Burnout', coop: 'Balanced Quotas across Local Wards', corporate: 'Surge-driven Exploitation' },
    { feature: 'Citizen Bill Splitting', coop: 'Instant Direct UPI Split for Flatmates', corporate: 'Single Card Only' },
    { feature: 'Language Access', coop: 'Multilingual Voice (मराठी, हिन्दी, EN)', corporate: 'English-Centric Menus' },
  ];

  return (
    <div className="space-y-12 pb-16 bg-slate-100 animate-fadeIn">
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
              <span>Pimpri-Chinchwad Cooperative Public Utility</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight font-heading leading-tight drop-shadow-sm">
              Dignified Work. Reliable Repairs.<br />
              <span className="text-slate-300 font-bold">
                Governed by the Community.
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl font-normal drop-shadow-xs">
              Sahayog replaces predatory commercial brokerages with an open, non-profit cooperative model. Connect with verified local technicians, enjoy guaranteed standby backup failover, and view verified digital work logs.
            </p>

            {/* High-Efficiency Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                onClick={() => onNavigate('book')}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs tracking-wide shadow-md flex items-center gap-2 transition-all active:scale-[0.99]"
              >
                <span>Request a Service</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
              </button>

              <button
                onClick={onOpenVoiceModal}
                className="px-4 py-2.5 rounded-lg bg-slate-800/90 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-700 shadow-sm flex items-center gap-2 transition-colors backdrop-blur-xs"
              >
                <Mic className="w-3.5 h-3.5 text-slate-300" />
                <span>Voice Request (EN / हिन्दी / मराठी)</span>
              </button>

              <button
                onClick={() => onNavigate('emergency')}
                className="px-4 py-2.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold text-xs border border-red-600 shadow-sm flex items-center gap-2 transition-colors"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Emergency Dispatch</span>
              </button>
            </div>

            {/* Credibility Key Metrics */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl text-left">
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-white font-mono block">12 mins</span>
                <span className="text-[10px] text-slate-300">Average PCMC Arrival</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-emerald-400 block">100%</span>
                <span className="text-[10px] text-slate-300">Standby Failover Rate</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-amber-400 font-mono block">4.85 / 5.0</span>
                <span className="text-[10px] text-slate-300">Citizen Satisfaction</span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
                <span className="text-base font-bold text-white block">0% Fee</span>
                <span className="text-[10px] text-slate-300">Direct Worker Payout</span>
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
                <span>Certified Core Trades • Painting, Electrical, Plumbing, Landscaping</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                Cooperative Standardized Service Catalog
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                Standardized hourly rates established by PCMC Ward Committees. All technicians are background-cleared and equipped with safety gear.
              </p>
            </div>

            <button 
              onClick={() => onNavigate('book')}
              className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold shadow-xs flex items-center gap-1.5 self-start md:self-auto transition-colors"
            >
              <span>Explore All Rates</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
            </button>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SERVICES_CATALOG.map((serv) => (
            <div
              key={serv.id}
              onClick={() => onSelectService(serv)}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-slate-400 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                    {serv.category === 'Electrical' && <Zap className="w-4 h-4" />}
                    {serv.category === 'Plumbing' && <Wrench className="w-4 h-4" />}
                    {serv.category === 'Cleaning' && <Sparkles className="w-4 h-4" />}
                    {serv.category === 'Appliance Repair' && <Wind className="w-4 h-4" />}
                    {serv.category === 'Gardening' && <ShieldCheck className="w-4 h-4" />}
                    {serv.category === 'Cooking' && <Users className="w-4 h-4" />}
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {serv.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900">{serv.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                    {serv.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 font-mono">
                  ₹{serv.basePrice} <span className="font-normal text-slate-400 text-[10px]">base</span>
                </span>
                <span className="font-semibold text-slate-700 flex items-center gap-1">
                  <span>Book Now</span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                </span>
              </div>
            </div>
          ))}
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
                Appliance Upkeep & Diagnostics
              </span>
              <h3 className="text-base font-bold font-heading">
                Preventive AC & Electrical Maintenance
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                Automated seasonal reminders for air conditioner gas checks, RO filter flushes, and circuit breaker inspections.
              </p>
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('customer')}
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-slate-200 flex items-center gap-1"
                >
                  <span>View Scheduled Upkeep</span>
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
                Deep Sanitization & Hygiene
              </span>
              <h3 className="text-base font-bold font-heading">
                Professional Full-Home Disinfection
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                Eco-safe hospital-grade floor scrubbing, upholstery steam treatment, and wardrobe pest prevention.
              </p>
              <div className="pt-1">
                <button
                  onClick={() => onNavigate('book')}
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-slate-200 flex items-center gap-1"
                >
                  <span>Book Cleaning Crew</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cooperative Comparison Table */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading">
              Why Cooperative Gig Platforms Outperform Commercial Apps
            </h3>
            <p className="text-xs text-slate-500">
              Fairness for workers translates directly to higher service quality and reliability for households.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 uppercase text-[10px] font-semibold border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Evaluation Metric</th>
                  <th className="py-2.5 px-3 text-slate-900 font-bold bg-slate-100/80">Sahayog Cooperative Model</th>
                  <th className="py-2.5 px-3 text-slate-500">Commercial Corporate Aggregators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{row.feature}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900 bg-slate-50/50 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{row.coop}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <X className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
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
          <h2 className="text-base font-bold text-slate-900 font-heading">
            The 5-Step Guaranteed Delivery Workflow
          </h2>
          <p className="text-xs text-slate-500">
            Engineered to eliminate worker cancellations and ensure verifiable service quality.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs space-y-2 relative"
            >
              <span className="text-xs font-mono font-bold text-slate-400 block">{step.num}</span>
              <h4 className="text-xs font-bold text-slate-900 leading-tight">{step.title}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">{step.desc}</p>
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
                <span>Pimpri-Chinchwad Smart City Societies & Townships</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                Hyperlocal Ward Proximity Grid
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                Technicians are geo-clustered across Pimpri, Chinchwad, Nigdi, Wakad, and Hinjewadi housing societies to ensure sub-15-minute response times.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/80 px-3.5 py-2 rounded-lg border border-slate-700/80 backdrop-blur-xs text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-semibold text-slate-200">Live Ward Dispatch Active</span>
            </div>
          </div>
        </div>

        {/* Leaflet Map Card */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs">
          <MapView
            workers={workers}
            center={[18.6298, 73.7997]}
            selectedWorkerId={null}
          />
        </div>
      </section>
    </div>
  );
}
