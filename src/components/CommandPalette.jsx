import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Zap, 
  Wrench, 
  Sparkles, 
  Wind, 
  Users, 
  ArrowRight, 
  Mic, 
  AlertTriangle, 
  BarChart3, 
  MessageSquare,
  ShieldCheck,
  X,
  CornerDownLeft
} from 'lucide-react';
import { SERVICES_CATALOG } from '../data/servicesData';
import { useLanguage } from '../context/LanguageContext';

export function CommandPalette({ isOpen, onClose, onSelectService, onNavigate, onOpenVoice, onOpenChat }) {
  const [query, setQuery] = useState('');
  const { t, getServiceText } = useLanguage();

  // Keyboard shortcut listener (Cmd+K / Ctrl+K / Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(true); // Toggle
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = query.toLowerCase();
  const filteredServices = SERVICES_CATALOG
    .map((service) => getServiceText(service))
    .filter((s) =>
      s.name.toLowerCase().includes(normalizedQuery) ||
      s.category.toLowerCase().includes(normalizedQuery) ||
      s.description.toLowerCase().includes(normalizedQuery) ||
      s.localizedName.toLowerCase().includes(normalizedQuery) ||
      s.localizedCategory.toLowerCase().includes(normalizedQuery) ||
      s.localizedDescription.toLowerCase().includes(normalizedQuery)
    );

  const ACTIONS = [
    {
      id: 'voice',
      label: t('command.actions.voiceLabel'),
      desc: t('command.actions.voiceDesc'),
      icon: Mic,
      action: () => { onClose(); onOpenVoice(); }
    },
    {
      id: 'emergency',
      label: t('command.actions.emergencyLabel'),
      desc: t('command.actions.emergencyDesc'),
      icon: AlertTriangle,
      action: () => { onClose(); onNavigate('emergency'); }
    },
    {
      id: 'chat',
      label: t('command.actions.chatLabel'),
      desc: t('command.actions.chatDesc'),
      icon: MessageSquare,
      action: () => { onClose(); onOpenChat(); }
    },
    {
      id: 'admin',
      label: t('command.actions.adminLabel'),
      desc: t('command.actions.adminDesc'),
      icon: BarChart3,
      action: () => { onClose(); onNavigate('admin'); }
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-slate-50/70 dark:bg-slate-800/60">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('command.placeholder')}
            className="w-full text-xs sm:text-sm bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
          />
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            ESC
          </span>
          <button 
            onClick={() => onClose()}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-3 text-xs">
          {/* Quick Actions */}
          {!query && (
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-1">
                {t('command.shortcuts')}
              </span>
              <div className="space-y-1">
                {ACTIONS.map(act => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      onClick={act.action}
                      className="w-full p-2.5 rounded-lg flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100 block">{act.label}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{act.desc}</span>
                        </div>
                      </div>
                      <CornerDownLeft className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Service Categories */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-1">
              {query ? t('command.matchingServices') : t('command.popularServices')}
            </span>
            <div className="space-y-1">
              {filteredServices.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  {t('command.noResults', { query })}
                </div>
              ) : (
                filteredServices.map(service => (
                  <button
                    key={service.id}
                    onClick={() => {
                      onClose();
                      onSelectService(service);
                    }}
                    className="w-full p-2.5 rounded-lg flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-slate-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300">
                        {service.category === 'Electrical' && <Zap className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                        {service.category === 'Plumbing' && <Wrench className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                        {service.category === 'Cleaning' && <Sparkles className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                        {service.category === 'Appliance Repair' && <Wind className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                        {service.category === 'Gardening' && <ShieldCheck className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                        {service.category === 'Cooking' && <Users className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{service.localizedName}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {service.localizedCategory}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{service.localizedDescription}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">₹{service.basePrice}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span><kbd className="font-mono bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[10px]">↑</kbd> <kbd className="font-mono bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[10px]">↓</kbd> {t('command.navHint')}</span>
            <span>•</span>
            <span><kbd className="font-mono bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[10px]">↵</kbd> {t('command.selectHint')}</span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-300">{t('command.footerBrand')}</span>
        </div>
      </div>
    </div>
  );
}
