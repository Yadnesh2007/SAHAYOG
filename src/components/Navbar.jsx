import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Users, 
  Wrench, 
  BarChart3, 
  Globe, 
  RotateCcw, 
  Mic, 
  Home, 
  MessageSquare, 
  LogIn, 
  Search,
  Command,
  ShieldCheck
} from 'lucide-react';

export function Navbar({ 
  currentView, 
  setCurrentView, 
  onOpenVoiceModal, 
  onOpenChat,
  onOpenCommandPalette 
}) {
  const { activeRole, setActiveRole, resetDemoData } = useAppState();
  const { currentLang, setCurrentLang } = useLanguage();

  const ROLES = [
    { id: 'CUSTOMER', label: 'Citizen (Krishna)', roleTag: 'Customer' },
    { id: 'WORKER_RAHUL', label: 'Technician (Rahul)', roleTag: 'Primary' },
    { id: 'WORKER_AMIT', label: 'Technician (Amit)', roleTag: 'Backup' },
    { id: 'ADMIN', label: 'PCMC Council', roleTag: 'Admin' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      {/* Municipal Context Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-1 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-800 text-slate-200 border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            PCMC Cooperative Model
          </span>
          <span className="text-slate-400 text-[11px] hidden sm:inline">
            Zero-Commission Certified Technician Collective • Pimpri-Chinchwad Smart City Zone
          </span>
        </div>

        {/* Global Persona Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[11px] mr-0.5 hidden md:inline">Viewing As:</span>
          <div className="inline-flex rounded-lg bg-slate-800/90 p-0.5 border border-slate-700">
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setActiveRole(r.id);
                  if (r.id === 'CUSTOMER') setCurrentView('customer');
                  else if (r.id === 'ADMIN') setCurrentView('admin');
                  else setCurrentView('worker');
                }}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition-colors ${
                  activeRole === r.id
                    ? 'bg-slate-700 text-white font-semibold shadow-2xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-3">
        {/* Brand */}
        <div 
          onClick={() => setCurrentView('landing')} 
          className="flex items-center gap-2.5 cursor-pointer select-none flex-shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-black text-xs tracking-tight shadow-xs">
            सह
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 font-heading">
                Sahayog
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                सहयोग
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-normal leading-none hidden sm:block">
              Cooperative Gig Services Network
            </p>
          </div>
        </div>

        {/* Quick Search & Command Palette Pill */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-500 hover:text-slate-800 text-xs font-medium transition-colors max-w-xs w-full"
          title="Press Cmd+K or click to search services & actions"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="flex-1 text-left text-slate-500 text-xs">Search services, workers, actions...</span>
          <div className="flex items-center gap-0.5 text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-500">
            <span>⌘K</span>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            onClick={() => setCurrentView('landing')}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'landing' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => {
              setActiveRole('CUSTOMER');
              setCurrentView('customer');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'customer' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Citizen Hub</span>
          </button>

          <button
            onClick={() => {
              if (activeRole !== 'WORKER_RAHUL' && activeRole !== 'WORKER_AMIT') {
                setActiveRole('WORKER_RAHUL');
              }
              setCurrentView('worker');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'worker' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Technician Hub</span>
          </button>

          <button
            onClick={() => {
              setActiveRole('ADMIN');
              setCurrentView('admin');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'admin' ? 'bg-white text-slate-900 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Council</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Support Chat Button */}
          <button
            onClick={onOpenChat}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-300 shadow-2xs flex items-center gap-1.5 transition-colors"
            title="Direct Technician & Support Chat"
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Support</span>
          </button>

          {/* Voice Booking Button */}
          <button
            onClick={onOpenVoiceModal}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs border border-slate-900 flex items-center gap-1.5 transition-colors active:scale-[0.98]"
            title="Book via Voice (English, Hindi, Marathi)"
          >
            <Mic className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden sm:inline">Voice Request</span>
          </button>

          {/* Sign In Link */}
          <button
            onClick={() => setCurrentView('login')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
              currentView === 'login'
                ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs'
            }`}
            title="Citizen & Technician Sign In / Register"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sign In</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center bg-slate-50 border border-slate-300 rounded-lg px-2 py-0.5 text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-500 mr-1" />
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value)}
              className="bg-transparent border-none text-slate-800 font-medium focus:outline-none cursor-pointer text-xs py-0.5"
            >
              <option value="en">EN</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          {/* Reset Demo State */}
          <button
            onClick={resetDemoData}
            className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
            title="Reset Simulation State"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
