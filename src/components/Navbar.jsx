import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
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
  Moon,
  Sun
} from 'lucide-react';

export function Navbar({ 
  currentView, 
  setCurrentView, 
  onOpenVoiceModal, 
  onOpenChat,
  onOpenCommandPalette 
}) {
  const { activeRole, setActiveRole, resetDemoData } = useAppState();
  const { currentLang, setCurrentLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const ROLES = [
    { id: 'CUSTOMER', label: t('nav.roleCustomer') },
    { id: 'WORKER_RAHUL', label: t('nav.roleRahul') },
    { id: 'WORKER_AMIT', label: t('nav.roleAmit') },
    { id: 'ADMIN', label: t('nav.roleAdmin') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 shadow-2xs transition-colors duration-200">
      {/* Municipal Context Bar */}
      <div className="bg-slate-900 dark:bg-slate-950 text-slate-200 text-xs px-4 py-1 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-800 text-slate-200 border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {t('nav.badge')}
          </span>
          <span className="text-slate-400 text-[11px] hidden sm:inline">
            {t('nav.bannerText')}
          </span>
        </div>

        {/* Global Persona Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[11px] mr-0.5 hidden md:inline">{t('nav.viewingAs')}</span>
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
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-100 flex items-center justify-center text-white dark:text-slate-900 font-black text-xs tracking-tight shadow-xs">
            सह
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-slate-100 font-heading">
                {t('appName')}
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {t('appNativeTag')}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-none hidden sm:block">
              {t('tagline')}
            </p>
          </div>
        </div>

        {/* Quick Search & Command Palette Pill */}
        <button
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 text-xs font-medium transition-colors max-w-xs w-full"
          title={t('nav.searchTitle')}
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="flex-1 text-left text-slate-500 dark:text-slate-400 text-xs">{t('nav.searchPlaceholder')}</span>
          <div className="flex items-center gap-0.5 text-[10px] font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            <span>⌘K</span>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium">
          <button
            onClick={() => setCurrentView('landing')}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'landing' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{t('nav.overview')}</span>
          </button>

          <button
            onClick={() => {
              setActiveRole('CUSTOMER');
              setCurrentView('customer');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'customer' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t('nav.citizenHub')}</span>
          </button>

          <button
            onClick={() => {
              if (activeRole !== 'WORKER_RAHUL' && activeRole !== 'WORKER_AMIT') {
                setActiveRole('WORKER_RAHUL');
              }
              setCurrentView('worker');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'worker' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{t('nav.technicianHub')}</span>
          </button>

          <button
            onClick={() => {
              setActiveRole('ADMIN');
              setCurrentView('admin');
            }}
            className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              currentView === 'admin' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t('nav.council')}</span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Support Chat Button */}
          <button
            onClick={onOpenChat}
            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-300 dark:border-slate-700 shadow-2xs flex items-center gap-1.5 transition-colors"
            title={t('nav.support')}
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
            <span className="hidden sm:inline">{t('nav.support')}</span>
          </button>

          {/* Voice Booking Button */}
          <button
            onClick={onOpenVoiceModal}
            className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xs border border-slate-900 dark:border-slate-100 flex items-center gap-1.5 transition-colors active:scale-[0.98]"
            title={t('nav.voiceRequest')}
          >
            <Mic className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700" />
            <span className="hidden sm:inline">{t('nav.voiceRequest')}</span>
          </button>

          {/* Sign In Link */}
          <button
            onClick={() => setCurrentView('login')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
              currentView === 'login'
                ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-100 shadow-xs'
                : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 shadow-2xs'
            }`}
            title={t('nav.signIn')}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t('nav.signIn')}</span>
          </button>

          {/* Accessible Dark Mode Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? t('nav.switchToLight') : t('nav.switchToDark')}
            title={isDark ? t('nav.switchToLight') : t('nav.switchToDark')}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition-colors inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
            )}
            <span className="hidden xl:inline text-slate-700 dark:text-slate-200">
              {isDark ? t('nav.lightModeLabel') : t('nav.darkModeLabel')}
            </span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-0.5 text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mr-1" aria-hidden="true" />
            <select
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value)}
              aria-label="Language Selector"
              className="bg-transparent border-none text-slate-800 dark:text-slate-100 font-medium focus:outline-none cursor-pointer text-xs py-0.5"
            >
              <option value="en" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">EN</option>
              <option value="hi" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">हिन्दी</option>
              <option value="mr" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">मराठी</option>
            </select>
          </div>

          {/* Reset Demo State */}
          <button
            onClick={resetDemoData}
            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title={t('nav.resetTooltip')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
