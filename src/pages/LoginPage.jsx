import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Mail, 
  ArrowRight
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';

export function LoginPage({ onLoginSuccess }) {
  const { setActiveRole } = useAppState();
  const { t } = useLanguage();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState('CUSTOMER'); // 'CUSTOMER' | 'WORKER' | 'ADMIN'
  const [email, setEmail] = useState('krishna@sih.gov.in');
  const [password, setPassword] = useState('demo1234');
  const [name, setName] = useState('');

  const handleRoleSelect = (roleKey) => {
    setSelectedRole(roleKey);
    if (roleKey === 'CUSTOMER') {
      setEmail('krishna@sih.gov.in');
    } else if (roleKey === 'WORKER') {
      setEmail('rahul.worker@coop.org');
    } else {
      setEmail('admin@coopgig.gov.in');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedRole === 'WORKER') {
      setActiveRole('WORKER_RAHUL');
    } else if (selectedRole === 'ADMIN') {
      setActiveRole('ADMIN');
    } else {
      setActiveRole('CUSTOMER');
    }

    if (onLoginSuccess) {
      onLoginSuccess(selectedRole);
    }
  };

  const handleQuickDemoLogin = (roleKey) => {
    if (roleKey === 'CUSTOMER') {
      setActiveRole('CUSTOMER');
      if (onLoginSuccess) onLoginSuccess('CUSTOMER');
    } else if (roleKey === 'WORKER_RAHUL') {
      setActiveRole('WORKER_RAHUL');
      if (onLoginSuccess) onLoginSuccess('WORKER');
    } else if (roleKey === 'WORKER_AMIT') {
      setActiveRole('WORKER_AMIT');
      if (onLoginSuccess) onLoginSuccess('WORKER');
    } else {
      setActiveRole('ADMIN');
      if (onLoginSuccess) onLoginSuccess('ADMIN');
    }
  };

  return (
    <div className="relative min-h-[88vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Image: Smart City Township with Subtle Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('/images/smart_city_township_aerial.jpg')` }}
      />
      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs" />

      {/* Login Box */}
      <div className="relative max-w-md w-full space-y-6 animate-fadeIn">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-white text-slate-900 font-extrabold text-lg flex items-center justify-center mx-auto shadow-md">
            सह
          </div>
          <h2 className="text-2xl font-bold text-white font-heading drop-shadow-sm">
            {isRegisterMode ? t('login.joinTitle') : t('login.signInTitle')}
          </h2>
          <p className="text-xs text-slate-300">
            {t('login.subtitle')}
          </p>
        </div>

        {/* 1-Click Demo Evaluation Profiles */}
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-white/60 dark:border-slate-800 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              {t('login.presetHeading')}
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800">
              {t('login.demoBadge')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('CUSTOMER')}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
            >
              <strong className="text-slate-900 dark:text-slate-100 block font-semibold">Krishna Patel</strong>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('login.citizenSub')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('WORKER_RAHUL')}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
            >
              <strong className="text-slate-900 dark:text-slate-100 block font-semibold">Rahul Kumar</strong>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('login.rahulSub')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('WORKER_AMIT')}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
            >
              <strong className="text-slate-900 dark:text-slate-100 block font-semibold">Amit Sharma</strong>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('login.amitSub')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('ADMIN')}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-800 dark:hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
            >
              <strong className="text-slate-900 dark:text-slate-100 block font-semibold">{t('nav.roleAdmin')}</strong>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('login.adminSub')}</span>
            </button>
          </div>
        </div>

        {/* Credentials Form Box */}
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-6 rounded-xl border border-white/60 dark:border-slate-800 shadow-xl space-y-4">
          {/* Role selector tabs */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleRoleSelect('CUSTOMER')}
              className={`flex-1 py-1.5 rounded-md transition-colors ${
                selectedRole === 'CUSTOMER' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('login.tabCitizen')}
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('WORKER')}
              className={`flex-1 py-1.5 rounded-md transition-colors ${
                selectedRole === 'WORKER' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('login.tabTechnician')}
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('ADMIN')}
              className={`flex-1 py-1.5 rounded-md transition-colors ${
                selectedRole === 'ADMIN' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('login.tabAdmin')}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {isRegisterMode && (
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t('login.fullName')}</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('login.namePlaceholder')}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t('login.email')}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t('login.password')}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs border border-slate-900 dark:border-slate-100 shadow-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>{isRegisterMode ? t('login.submitRegister') : t('login.submitLogin')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Toggle Register / Login */}
          <div className="pt-2 text-center border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium"
            >
              {isRegisterMode ? t('login.toLogin') : t('login.toRegister')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
