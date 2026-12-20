import React, { useState } from 'react';
import { ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';

export function DemoGuidePanel() {
  const [isOpen, setIsOpen] = useState(false);
  const { activeRole, setActiveRole, resetDemoData } = useAppState();
  const { t } = useLanguage();

  const rawSteps = t('guide.steps');
  const STEPS = Array.isArray(rawSteps) ? rawSteps : [];

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm w-full">
      <div className="bg-slate-900 text-slate-100 rounded-xl shadow-xl border border-slate-700/90 overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-800 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold tracking-wide">{t('guide.title')}</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400 text-xs">
            <span>{isOpen ? t('guide.minimize') : t('guide.expand')}</span>
            {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </div>
        </button>

        {/* Collapsible Content */}
        {isOpen && (
          <div className="p-3.5 border-t border-slate-800 space-y-2.5 max-h-72 overflow-y-auto text-xs">
            <p className="text-[11px] text-slate-400">
              {t('guide.intro')}
            </p>

            <div className="space-y-1.5">
              {STEPS.map((s) => (
                <div
                  key={s.num}
                  className="p-2 rounded-lg bg-slate-800/80 border border-slate-700"
                >
                  <div className="flex items-center justify-between font-semibold mb-0.5">
                    <span className="text-slate-200 text-[11px]">
                      {s.num}. {s.title}
                    </span>
                    <button
                      onClick={() => setActiveRole(s.role)}
                      className={`text-[10px] px-2 py-0.5 rounded font-medium transition-colors ${
                        activeRole === s.role
                          ? 'bg-slate-600 text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {s.role.replace('WORKER_', '')}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px]">
              <button
                onClick={resetDemoData}
                className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t('guide.reset')}</span>
              </button>
              <span className="text-slate-500">Sahayog 2026</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
