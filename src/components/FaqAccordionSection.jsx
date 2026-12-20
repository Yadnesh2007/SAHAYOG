import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const CATEGORY_KEYS = ['all', 'booking', 'emergency', 'pricing', 'safety'];

export function FaqAccordionSection({ onNavigateToBook }) {
  const { t, currentLang } = useLanguage();

  const rawItems = t('sections.faq.items');
  const items = useMemo(() => (Array.isArray(rawItems) ? rawItems : []), [rawItems]);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState(() => ['faq-coop-model']);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const categoryLabel = String(t(`sections.faq.categories.${item.category}`) || '').toLowerCase();
      return (
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery) ||
        categoryLabel.includes(normalizedQuery)
      );
    });
  }, [items, selectedCategory, normalizedQuery, t]);

  const allFilteredOpen =
    filteredItems.length > 0 && filteredItems.every((item) => openIds.includes(item.id));

  const toggleItem = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allFilteredOpen) {
      const filteredSet = new Set(filteredItems.map((item) => item.id));
      setOpenIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      setOpenIds((prev) => {
        const merged = new Set(prev);
        filteredItems.forEach((item) => merged.add(item.id));
        return Array.from(merged);
      });
    }
  };

  const whatsappUrl = buildWhatsAppUrl(buildGeneralWhatsAppMessage(currentLang));

  return (
    <section
      id="dashboard-faq"
      aria-labelledby="faq-section-heading"
      className="scroll-mt-24 pt-6 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: editorial intro, support links */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('sections.faq.kicker')}
            </p>
            <h2
              id="faq-section-heading"
              className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 font-heading leading-tight [text-wrap:balance]"
            >
              {t('sections.faq.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[44ch]">
              {t('sections.faq.subtitle')}
            </p>
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t('sections.faq.stillNeedHelp')}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('sections.faq.stillNeedHelpBody')}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {onNavigateToBook && (
                <button
                  type="button"
                  onClick={() => onNavigateToBook('normal')}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-200 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
                >
                  <span>{t('sections.faq.bookServiceBtn')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-slate-300 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{t('sections.faq.askWhatsAppBtn')}</span>
              </a>
            </div>

            <a
              href="#dashboard-contact"
              className="inline-block text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 pt-1"
            >
              {t('sections.faq.contactDeskLink')}
            </a>
          </div>
        </div>

        {/* Right column: search, category tabs, accordion */}
        <div className="lg:col-span-8 space-y-4">
          {/* Controls toolbar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('sections.faq.searchPlaceholder')}
                  aria-label={t('sections.faq.searchPlaceholder')}
                  className="w-full pl-9 pr-8 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-800/15 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('sections.faq.clearSearch')}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {t('sections.faq.resultCount', {
                    shown: filteredItems.length,
                    total: items.length,
                  })}
                </span>
                {filteredItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className="font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    {allFilteredOpen ? t('sections.faq.collapseAll') : t('sections.faq.expandAll')}
                  </button>
                )}
              </div>
            </div>

            {/* Interactive category filter segmented bar */}
            <div
              role="tablist"
              aria-label={t('sections.faq.kicker')}
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              {CATEGORY_KEYS.map((key) => {
                const isActive = selectedCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 dark:focus-visible:ring-slate-200 ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {t(`sections.faq.categories.${key}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accordion list */}
          {filteredItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-1.5">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t('sections.faq.emptyTitle')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('sections.faq.emptyHint')}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
              {filteredItems.map((item, idx) => {
                const isOpen = openIds.includes(item.id);
                const panelId = `${item.id}-panel`;
                const buttonId = `${item.id}-trigger`;
                const indexLabel = String(idx + 1).padStart(2, '0');

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="w-full text-left px-5 sm:px-6 py-4 sm:py-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-800 dark:focus-visible:ring-slate-200"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                              {indexLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{t(`sections.faq.categories.${item.category}`)}</span>
                          </div>
                          <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                            {item.question}
                          </span>
                        </div>

                        <ChevronDown
                          aria-hidden="true"
                          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-slate-900 dark:text-slate-100' : ''
                          }`}
                        />
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!isOpen}
                      className="px-5 sm:px-6 pb-5 pt-0"
                    >
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[68ch] pl-0 sm:pl-6">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
