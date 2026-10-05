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
  BarChart2
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { MapView } from '../components/MapView';

export function AdminDashboard() {
  const { workers, bookings } = useAppState();

  const completedCount = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'RATED').length;
  const emergencyCount = bookings.filter(b => b.priority === 'EMERGENCY').length;

  const STATS = [
    { label: 'Registered Citizens', value: '1,248', change: '+14% this month', icon: Users },
    { label: 'Active Technicians', value: `${workers.length + 183}`, change: '100% verified', icon: Wrench },
    { label: 'Dispatches Today', value: `${72 + bookings.length}`, change: 'PCMC Urban Zone', icon: TrendingUp },
    { label: 'Completed Jobs', value: `${1034 + completedCount}`, change: 'Digital proof verified', icon: CheckCircle2 },
    { label: 'Emergency Dispatches', value: `${14 + emergencyCount}`, change: 'Avg response: 11.4 min', icon: AlertTriangle },
    { label: 'Citizen Rating', value: '4.85 / 5.0', change: '1,480 audits logged', icon: Star },
  ];

  const SERVICE_BREAKDOWN = [
    { name: 'Electrical Repair', count: 48, percentage: 38, color: 'bg-slate-800' },
    { name: 'Plumbing Service', count: 36, percentage: 28, color: 'bg-slate-700' },
    { name: 'AC Servicing & Gas Check', count: 24, percentage: 19, color: 'bg-slate-600' },
    { name: 'Deep Home Cleaning', count: 12, percentage: 9, color: 'bg-slate-500' },
    { name: 'Gardening & Cooking', count: 8, percentage: 6, color: 'bg-slate-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-800">
              Municipal Cooperative Council
            </span>
            <span className="text-xs text-slate-500">Live Oversight Ledger</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-heading mt-1">
            Operations & Fair Allocation Analytics
          </h1>
          <p className="text-xs text-slate-500">
            Real-time monitoring of gig allocation fairness, automated failover logs, and citizen audit compliance.
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span>Fair Workload Balancer: Active</span>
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
                  Cooperative Workload Distribution
                </h3>
              </div>
              <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                Anti-Burnout Quota
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Unlike commercial aggregators that exhaust top-rated workers, Sahayog distributes jobs equitably among certified members when competency and proximity are equivalent.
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
                        <span className="font-semibold text-slate-800">{w.current_workload} / {maxDailyCap} jobs</span>
                        <span className="text-[10px] text-slate-400 block">Reliability: {w.cooperative_score}%</span>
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
                <h3 className="text-sm font-bold text-slate-900">Demand by Service Category</h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">Daily Breakdown</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {SERVICE_BREAKDOWN.map((s, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>{s.name}</span>
                    <span>{s.count} requests ({s.percentage}%)</span>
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
                  Municipal Coverage & Field Grid
                </h3>
              </div>
              <span className="text-xs text-slate-400">Pimpri Perimeter</span>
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
              <span>Cooperative Regulatory Compliance:</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              All jobs are governed by cooperative transparent pricing with zero middleman deductions. Standby technicians receive cooperative readiness credits.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
