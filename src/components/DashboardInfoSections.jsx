import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  LocateFixed,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { formatCoords } from '../utils/distance';
import { SERVICES_CATALOG } from '../data/servicesData';
import { CustomerReviewsSection } from './CustomerReviewsSection';
import { FaqAccordionSection } from './FaqAccordionSection';
import {
  buildContactWhatsAppMessage,
  buildGeneralWhatsAppMessage,
  buildServiceWhatsAppMessage,
  buildWhatsAppUrl,
  sanitizePhoneDigits,
} from '../utils/whatsapp';
import aboutCooperativeImg from '../assets/images/about_cooperative_team_1797774008113.jpg';
import contactOfficeImg from '../assets/images/contact_helpdesk_office_1797774009137.jpg';

const INQUIRIES_STORAGE_KEY = 'sahayog_contact_inquiries';
const NEIGHBORHOOD_KEYS = ['Pimpri', 'Chinchwad', 'Nigdi', 'Hinjewadi', 'Wakad', 'Baner', 'Kothrud'];

const LANG_NAMES = {
  en: 'English',
  hi: 'हिन्दी',
  mr: 'मराठी',
};

function ServiceCategoryIcon({ category }) {
  if (category === 'Electrical') return <Zap className="w-4 h-4" />;
  if (category === 'Plumbing') return <Wrench className="w-4 h-4" />;
  if (category === 'Cleaning') return <Sparkles className="w-4 h-4" />;
  if (category === 'Appliance Repair') return <Wind className="w-4 h-4" />;
  if (category === 'Gardening') return <ShieldCheck className="w-4 h-4" />;
  return <Users className="w-4 h-4" />;
}

function ResilientPhoto({ src, alt, className, fallbackIcon: FallbackIcon, fallbackTitle }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 text-slate-200 p-6 text-center ${className}`}
      >
        <FallbackIcon className="w-8 h-8 mb-2 text-slate-300" />
        <span className="text-xs font-medium text-slate-300 max-w-xs">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function loadSavedInquiries() {
  try {
    const raw = localStorage.getItem(INQUIRIES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DashboardInfoSections({ onSelectService, onNavigateToBook, onOpenChat }) {
  const { t, currentLang, getServiceText, getNeighborhoodLabel } = useLanguage();

  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    email: '',
    ward: 'Pimpri',
    topicIndex: 0,
    channel: 'whatsapp', // 'whatsapp' | 'phone' | 'email'
    message: '',
  });
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [savedInquiries, setSavedInquiries] = useState(() => loadSavedInquiries());
  const { fetchOnce: fetchLiveWard, status: gpsStatus, errorMessage: gpsError } = useLiveLocation();
  const [detectedCoords, setDetectedCoords] = useState(null);

  const handleDetectContactLocation = async () => {
    try {
      const coords = await fetchLiveWard();
      setDetectedCoords(coords);
      setFormState((prev) => ({ ...prev, ward: coords.wardKey }));
    } catch {
      // Inline gpsError displays feedback
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(savedInquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedInquiries]);

  const pillars = Array.isArray(t('sections.about.pillars')) ? t('sections.about.pillars') : [];
  const stats = Array.isArray(t('sections.about.stats')) ? t('sections.about.stats') : [];
  const topics = Array.isArray(t('sections.contact.topics')) ? t('sections.contact.topics') : [];
  const whatsappPresets = Array.isArray(t('sections.contact.whatsappPresets'))
    ? t('sections.contact.whatsappPresets')
    : [];

  const getChannelLabel = (channel) => {
    if (channel === 'phone') return t('sections.contact.channels.phone');
    if (channel === 'email') return t('sections.contact.channels.email');
    return t('sections.contact.channels.whatsapp');
  };

  const validateAndBuildRecord = () => {
    const trimmedName = formState.name.trim();
    const trimmedPhone = formState.phone.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedMessage = formState.message.trim();

    if (!trimmedName || !trimmedPhone || !trimmedMessage) {
      setFormError(t('sections.contact.errorRequired'));
      return null;
    }

    const digits = sanitizePhoneDigits(trimmedPhone);
    if (digits.length !== 10) {
      setFormError(t('sections.contact.errorPhone'));
      return null;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError(t('sections.contact.errorEmail'));
      return null;
    }

    const refId = `INQ-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const topicText = topics[formState.topicIndex] || topics[0] || '';
    const wardLabel = getNeighborhoodLabel(formState.ward, formState.ward);
    const channelLabel = getChannelLabel(formState.channel);

    const record = {
      refId,
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      ward: formState.ward,
      wardLabel,
      topicIndex: formState.topicIndex,
      topic: topicText,
      channel: formState.channel,
      channelLabel,
      message: trimmedMessage,
      lang: currentLang,
      langLabel: LANG_NAMES[currentLang] || 'English',
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    record.whatsappText = buildContactWhatsAppMessage({
      refId: record.refId,
      name: record.name,
      phone: record.phone,
      email: record.email,
      ward: record.wardLabel,
      topic: record.topic,
      channel: record.channelLabel,
      message: record.message,
      lang: currentLang,
    });
    record.whatsappUrl = buildWhatsAppUrl(record.whatsappText);

    return record;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const record = validateAndBuildRecord();
    if (!record) return;

    setFormError('');
    setSubmittedRecord(record);
    setSavedInquiries((prev) => [record, ...prev].slice(0, 5));
    setFormState({
      name: '',
      phone: '',
      email: '',
      ward: 'Pimpri',
      topicIndex: 0,
      channel: 'whatsapp',
      message: '',
    });
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleRemoveInquiry = (refId) => {
    setSavedInquiries((prev) => prev.filter((item) => item.refId !== refId));
  };

  const handleClearInquiries = () => {
    setSavedInquiries([]);
  };

  const draftWhatsAppMessage = buildContactWhatsAppMessage({
    name: formState.name.trim(),
    phone: formState.phone.trim(),
    email: formState.email.trim(),
    ward: getNeighborhoodLabel(formState.ward, formState.ward),
    topic: topics[formState.topicIndex] || '',
    channel: getChannelLabel(formState.channel),
    message: formState.message.trim() || buildGeneralWhatsAppMessage(currentLang),
    lang: currentLang,
  });
  const draftWhatsAppUrl = buildWhatsAppUrl(draftWhatsAppMessage);
  const directWhatsAppUrl = buildWhatsAppUrl(buildGeneralWhatsAppMessage(currentLang));

  return (
    <div className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800 space-y-12">
      {/* Subtle Section Jump Bar */}
      <nav
        aria-label={t('sections.jumpNavLabel')}
        className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800"
      >
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t('appName')} · {t('tagline')}
        </span>
        <div className="flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <a href="#dashboard-about" className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            {t('sections.jumpAbout')}
          </a>
          <a href="#dashboard-services" className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            {t('sections.jumpServices')}
          </a>
          <a href="#dashboard-reviews" className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            {t('sections.jumpReviews')}
          </a>
          <a href="#dashboard-faq" className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            {t('sections.jumpFaq')}
          </a>
          <a href="#dashboard-contact" className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0">
            {t('sections.jumpContact')}
          </a>
        </div>
      </nav>

      {/* 1. ABOUT SECTION */}
      <section id="dashboard-about" className="scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[280px] lg:min-h-[380px]">
            <ResilientPhoto
              src={aboutCooperativeImg}
              alt={t('sections.about.imageAlt')}
              fallbackIcon={Users}
              fallbackTitle={t('sections.about.title')}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
            <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-100 leading-relaxed font-medium">
              {t('sections.about.imageCaption')}
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('sections.about.kicker')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 font-heading leading-tight [text-wrap:balance]">
                {t('sections.about.title')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[68ch]">
                {t('sections.about.body')}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[68ch]">
                {t('sections.about.body2')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              {pillars.map((pillar, idx) => (
                <div key={idx} className="space-y-1.5">
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
              {stats.map((item, idx) => (
                <div key={idx}>
                  <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 font-heading tabular-nums">
                    {item.value}
                  </div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICES SECTION */}
      <section id="dashboard-services" className="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('sections.services.kicker')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 font-heading leading-tight [text-wrap:balance]">
              {t('sections.services.title')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('sections.services.subtitle')}
            </p>
          </div>

          {onNavigateToBook && (
            <button
              onClick={() => onNavigateToBook('normal')}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>{t('sections.services.viewAllBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Visual Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 h-44 sm:h-52">
          <ResilientPhoto
            src="/images/services_multicategory_montage.jpg"
            alt={t('sections.services.bannerAlt')}
            fallbackIcon={Wrench}
            fallbackTitle={t('sections.services.bannerTitle')}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7 max-w-xl">
            <h3 className="text-lg sm:text-xl font-bold text-white font-heading">
              {t('sections.services.bannerTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
              {t('sections.services.bannerSub')}
            </p>
          </div>
        </div>

        {/* Standardized 6-Service Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICES_CATALOG.map((service) => {
            const loc = getServiceText(service);
            const serviceWaUrl = buildWhatsAppUrl(
              buildServiceWhatsAppMessage({
                serviceName: loc.localizedName,
                category: loc.localizedCategory,
                basePrice: service.basePrice,
                lang: currentLang,
              })
            );

            return (
              <div
                key={service.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                      <ServiceCategoryIcon category={service.category} />
                      <span>{loc.localizedCategory}</span>
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      ₹{service.basePrice} · {t('sections.services.baseLabel')}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {loc.localizedName}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {loc.localizedDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  {onSelectService && (
                    <button
                      onClick={() => onSelectService(service)}
                      className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1.5 group whitespace-nowrap"
                    >
                      <span>{t('sections.services.bookBtn')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  )}

                  <a
                    href={serviceWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t('sections.services.whatsappBook')}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. VERIFIED CUSTOMER REVIEWS & TESTIMONIALS */}
      <CustomerReviewsSection onNavigateToBook={onNavigateToBook} />

      {/* 4. FREQUENTLY ASKED QUESTIONS */}
      <FaqAccordionSection onNavigateToBook={onNavigateToBook} />

      {/* 5. CONTACT & WHATSAPP SECTION */}
      <section id="dashboard-contact" className="scroll-mt-24 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Visual + Office Details + WhatsApp Direct */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('sections.contact.kicker')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 font-heading leading-tight [text-wrap:balance]">
                {t('sections.contact.title')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('sections.contact.subtitle')}
              </p>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 h-52 sm:h-56">
              <ResilientPhoto
                src={contactOfficeImg}
                alt={t('sections.contact.imageAlt')}
                fallbackIcon={Building2}
                fallbackTitle={t('sections.contact.officeTitle')}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-sm font-semibold">{t('sections.contact.officeTitle')}</p>
                <p className="text-xs text-slate-200 mt-0.5">{t('sections.contact.hours')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400 font-medium inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {t('sections.contact.officeAddressLabel')}
                </span>
                <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {t('sections.contact.officeAddress')}
                </p>
              </div>

              <div className="space-y-2.5">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 font-medium inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {t('sections.contact.helplineLabel')}
                  </span>
                  <p className="text-slate-900 dark:text-slate-100 font-mono font-semibold tabular-nums mt-0.5">
                    {t('sections.contact.helplineNumber')}
                  </p>
                </div>

                <div>
                  <span className="text-slate-500 dark:text-slate-400 font-medium inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {t('sections.contact.emailLabel')}
                  </span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium mt-0.5 break-all">
                    {t('sections.contact.email')}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp + Live Helpdesk Actions */}
            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('sections.contact.whatsappCta')}</span>
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>

                {onOpenChat && (
                  <button
                    onClick={onOpenChat}
                    className="px-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                    <span>{t('sections.contact.chatCta')}</span>
                  </button>
                )}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('sections.contact.whatsappDeskNote')}
              </p>

              {/* Quick WhatsApp Preset Links */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                  {t('sections.contact.whatsappPresetsLabel')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {whatsappPresets.map((preset, idx) => (
                    <a
                      key={idx}
                      href={buildWhatsAppUrl(preset.msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-[11px] font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                      <span>{preset.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Enhanced Contact Form with WhatsApp Handoff */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-1 pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
                {t('sections.contact.formTitle')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{t('sections.contact.hours')}</span>
              </p>
            </div>

            {submittedRecord ? (
              <div className="py-8 flex flex-col items-start justify-center space-y-5 flex-1">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {t('sections.contact.successTitle')}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {t('sections.contact.successRefLabel')}: <strong className="text-slate-800 dark:text-slate-200">{submittedRecord.refId}</strong> · {submittedRecord.createdAt}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                  {t('sections.contact.successBody', {
                    name: submittedRecord.name,
                    channel: submittedRecord.channelLabel,
                    contact: submittedRecord.phone,
                    lang: submittedRecord.langLabel,
                  })}
                </p>

                <div className="w-full p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {submittedRecord.topic} · {submittedRecord.wardLabel}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {submittedRecord.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={submittedRecord.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t('sections.contact.continueWhatsApp')}</span>
                    <ExternalLink className="w-3 h-3 opacity-80" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyText(submittedRecord.refId, submittedRecord.whatsappText)}
                    className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {copiedId === submittedRecord.refId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedId === submittedRecord.refId
                        ? t('sections.contact.copiedBtn')
                        : t('sections.contact.copyBtn')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {t('sections.contact.sendAnother')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 pt-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="contact-name" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t('sections.contact.nameLabel')} *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={formState.name}
                        onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder={t('sections.contact.namePlaceholder')}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label htmlFor="contact-phone" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                          {t('sections.contact.phoneLabel')} *
                        </label>
                        <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                          {formState.phone.length}/10
                        </span>
                      </div>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        value={formState.phone}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setFormState((prev) => ({ ...prev, phone: digitsOnly }));
                        }}
                        placeholder={t('sections.contact.phonePlaceholder')}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500 tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="contact-email" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t('sections.contact.emailFieldLabel')}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={formState.email}
                        onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder={t('sections.contact.emailFieldPlaceholder')}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="contact-ward" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                          {t('sections.contact.wardLabel')}
                        </label>
                        <button
                          type="button"
                          onClick={handleDetectContactLocation}
                          disabled={gpsStatus === 'locating'}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 whitespace-nowrap"
                        >
                          <LocateFixed className="w-3 h-3" />
                          <span>{gpsStatus === 'locating' ? t('location.locating') : t('location.useLiveGps')}</span>
                        </button>
                      </div>
                      <select
                        id="contact-ward"
                        value={formState.ward}
                        onChange={(e) => {
                          setFormState((prev) => ({ ...prev, ward: e.target.value }));
                          setDetectedCoords(null);
                        }}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500"
                      >
                        {NEIGHBORHOOD_KEYS.map((wardKey) => (
                          <option key={wardKey} value={wardKey}>
                            {getNeighborhoodLabel(wardKey, wardKey)}
                          </option>
                        ))}
                      </select>
                      {detectedCoords && (
                        <p className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                          {formatCoords(detectedCoords.lat, detectedCoords.lng)}
                        </p>
                      )}
                      {gpsError && (
                        <p className="text-[10px] text-red-700 dark:text-red-400 font-medium">{gpsError}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="contact-topic" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t('sections.contact.topicLabel')}
                      </label>
                      <select
                        id="contact-topic"
                        value={formState.topicIndex}
                        onChange={(e) => setFormState((prev) => ({ ...prev, topicIndex: Number(e.target.value) }))}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500"
                      >
                        {topics.map((topic, idx) => (
                          <option key={idx} value={idx}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Preferred Reply Channel */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t('sections.contact.channelLabel')}
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      {['whatsapp', 'phone', 'email'].map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setFormState((prev) => ({ ...prev, channel: ch }))}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                            formState.channel === ch
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                          }`}
                        >
                          {getChannelLabel(ch)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor="contact-message" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t('sections.contact.messageLabel')} *
                      </label>
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                        {formState.message.length}/500
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      rows={4}
                      maxLength={500}
                      value={formState.message}
                      onChange={(e) => setFormState((prev) => ({ ...prev, message: e.target.value }))}
                      placeholder={t('sections.contact.messagePlaceholder')}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-800/20 dark:focus:ring-slate-200/20 focus:border-slate-700 dark:focus:border-slate-500 resize-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
                      {formError}
                    </p>
                  )}
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {LANG_NAMES[currentLang]} · {t('chat.langHint')}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={draftWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t('sections.contact.sendWhatsAppBtn')}</span>
                    </a>

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <span>{t('sections.contact.submitBtn')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Saved Inquiries History */}
        {savedInquiries.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t('sections.contact.recentTitle')} · <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">{savedInquiries.length}</span>
              </h3>
              <button
                type="button"
                onClick={handleClearInquiries}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors"
              >
                {t('sections.contact.recentClear')}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {savedInquiries.map((inq) => (
                <div
                  key={inq.refId}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{inq.refId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{inq.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inq.wardLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{inq.createdAt}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 line-clamp-1">{inq.message}</p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {inq.name} · {inq.phone} · {inq.channelLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={inq.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t('sections.contact.recentFollowUp')}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveInquiry(inq.refId)}
                      aria-label={t('sections.contact.recentRemove')}
                      className="p-1 text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
