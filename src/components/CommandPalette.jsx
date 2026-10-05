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

export function CommandPalette({ isOpen, onClose, onSelectService, onNavigate, onOpenVoice, onOpenChat }) {
  const [query, setQuery] = useState('');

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

  const filteredServices = SERVICES_CATALOG.filter(s =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.category.toLowerCase().includes(query.toLowerCase()) ||
    s.description.toLowerCase().includes(query.toLowerCase())
  );

  const ACTIONS = [
    {
      id: 'voice',
      label: 'Multilingual Voice Booking',
      desc: 'Speak in Marathi, Hindi, or English',
      icon: Mic,
      action: () => { onClose(); onOpenVoice(); }
    },
    {
      id: 'emergency',
      label: 'Emergency Rapid Dispatch',
      desc: 'High priority matching for power/water failures',
      icon: AlertTriangle,
      action: () => { onClose(); onNavigate('emergency'); }
    },
    {
      id: 'chat',
      label: 'Open Support & Technician Chat',
      desc: 'Message Rahul Kumar or 24/7 Sahayog bot',
      icon: MessageSquare,
      action: () => { onClose(); onOpenChat(); }
    },
    {
      id: 'admin',
      label: 'Cooperative Council Analytics',
      desc: 'View technician workload balancer & live dispatch grid',
      icon: BarChart3,
      action: () => { onClose(); onNavigate('admin'); }
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="p-3.5 border-b border-slate-200 flex items-center gap-3 bg-slate-50/70">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a service, action, or command (e.g. 'Electrician', 'Voice', 'Plumber')..."
            className="w-full text-xs sm:text-sm bg-transparent border-none outline-none text-slate-900 placeholder:text-slate-400 font-medium"
          />
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 border border-slate-300">
            ESC
          </span>
          <button 
            onClick={() => onClose()}
            className="text-slate-400 hover:text-slate-600 p-0.5"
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
                Quick Shortcuts:
              </span>
              <div className="space-y-1">
                {ACTIONS.map(act => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      onClick={act.action}
                      className="w-full p-2.5 rounded-lg flex items-center justify-between hover:bg-slate-100 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-slate-100 group-hover:bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900 block">{act.label}</span>
                          <span className="text-[11px] text-slate-500">{act.desc}</span>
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
              {query ? 'Matching Services:' : 'Popular Services in Pimpri-Chinchwad:'}
            </span>
            <div className="space-y-1">
              {filteredServices.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  No services matching "{query}". Try "Electrical", "Plumbing", or "Cleaning".
                </div>
              ) : (
                filteredServices.map(service => (
                  <button
                    key={service.id}
                    onClick={() => {
                      onClose();
                      onSelectService(service);
                    }}
                    className="w-full p-2.5 rounded-lg flex items-center justify-between hover:bg-slate-100 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-slate-100 group-hover:bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                        {service.category === 'Electrical' && <Zap className="w-3.5 h-3.5 text-slate-700" />}
                        {service.category === 'Plumbing' && <Wrench className="w-3.5 h-3.5 text-slate-700" />}
                        {service.category === 'Cleaning' && <Sparkles className="w-3.5 h-3.5 text-slate-700" />}
                        {service.category === 'Appliance Repair' && <Wind className="w-3.5 h-3.5 text-slate-700" />}
                        {service.category === 'Gardening' && <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />}
                        {service.category === 'Cooking' && <Users className="w-3.5 h-3.5 text-slate-700" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{service.name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {service.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 line-clamp-1">{service.description}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">₹{service.basePrice}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span>Press <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300 text-[10px]">↑</kbd> <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300 text-[10px]">↓</kbd> to navigate</span>
            <span>•</span>
            <span><kbd className="font-mono bg-white px-1 py-0.5 rounded border border-slate-300 text-[10px]">↵</kbd> to select</span>
          </div>
          <span className="font-semibold text-slate-700">Sahayog Quick Command</span>
        </div>
      </div>
    </div>
  );
}
