import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  Wrench, 
  Sparkles, 
  Calendar,
  Share2,
  FileCheck2,
  MessageSquare,
  Search,
  ChevronRight,
  Download,
  FileDown,
  FileText,
  Wind,
  Navigation
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from '../components/StatusBadge';
import { MaintenanceReminderCard } from '../components/MaintenanceReminderCard';
import { WorkVerificationModal } from '../components/WorkVerificationModal';
import { BillSplitModal } from '../components/BillSplitModal';
import { WorkTimeline } from '../components/WorkTimeline';
import { ReceiptModal } from '../components/ReceiptModal';
import { LiveTrackingModal } from '../components/LiveTrackingModal';
import { SERVICES_CATALOG } from '../data/servicesData';
import {
  downloadBookingsSummaryCsv,
  downloadBookingsSummaryPdf,
  downloadBookingsSummaryTxt,
} from '../utils/exportReceipt';
import confetti from 'canvas-confetti';

export function CustomerDashboard({ onNavigateToBook, onSelectService, onOpenChat }) {
  const { 
    currentUser, 
    bookings, 
    maintenanceReminders, 
    rateService, 
    splitBookingBill 
  } = useAppState();
  const { t, currentLang, getServiceText, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

  // Search & Filter state for high efficiency
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'COMPLETED' | 'EMERGENCY'

  // Modals state
  const [activeVerificationBooking, setActiveVerificationBooking] = useState(null);
  const [activeSplitBooking, setActiveSplitBooking] = useState(null);
  const [activeReceiptBooking, setActiveReceiptBooking] = useState(null);
  const [activeTrackingBooking, setActiveTrackingBooking] = useState(null);
  const [ratingModalBooking, setRatingModalBooking] = useState(null);

  // Rating input state
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('Excellent work! Punctual and fixed the socket perfectly.');
  const [cooperativeTag, setCooperativeTag] = useState('Fair & Punctual');

  const handleOpenRating = (booking) => {
    setRatingModalBooking(booking);
  };

  const handleSubmitRating = () => {
    if (!ratingModalBooking) return;
    rateService(ratingModalBooking.id, ratingStars, reviewComment, cooperativeTag);
    setRatingModalBooking(null);

    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch {
      // Ignore confetti errors in headless or reduced-motion browsers
    }
  };

  const summaryExportOptions = {
    title: t('customer.receipt.summaryTitle'),
    footerNote: t('customer.receipt.footerNote'),
    lang: currentLang,
    formatService: (name) => getServiceNameByRaw(name),
    formatNeighborhood: (area) => getNeighborhoodLabel(area),
  };

  const handleExportSummaryPdf = () => {
    downloadBookingsSummaryPdf(filteredBookings, summaryExportOptions);
  };

  const handleExportSummaryTxt = () => {
    downloadBookingsSummaryTxt(filteredBookings, summaryExportOptions);
  };

  const handleExportCsv = () => {
    downloadBookingsSummaryCsv(filteredBookings, summaryExportOptions);
  };

  // Filter bookings efficiently
  const filteredBookings = bookings.filter(b => {
    const query = searchQuery.toLowerCase();
    const matchesQuery =
      b.serviceName.toLowerCase().includes(query) ||
      b.id.toLowerCase().includes(query) ||
      (b.primaryWorker?.name || '').toLowerCase().includes(query) ||
      b.problemDescription.toLowerCase().includes(query);

    if (!matchesQuery) return false;

    if (statusFilter === 'ACTIVE') {
      return ['REQUESTED', 'MATCHED', 'ACCEPTED', 'REASSIGNED', 'IN_PROGRESS'].includes(b.status);
    }
    if (statusFilter === 'COMPLETED') {
      return ['COMPLETED', 'RATED'].includes(b.status);
    }
    if (statusFilter === 'EMERGENCY') {
      return b.priority === 'EMERGENCY';
    }
    return true;
  });

  const activeCount = bookings.filter(b => ['REQUESTED', 'MATCHED', 'ACCEPTED', 'REASSIGNED', 'IN_PROGRESS'].includes(b.status)).length;
  const completedCount = bookings.filter(b => ['COMPLETED', 'RATED'].includes(b.status)).length;
  const emergencyCount = bookings.filter(b => b.priority === 'EMERGENCY').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7 animate-fadeIn">
      {/* 1. TOPIC: SMART CITY TOWNSHIP & CITIZEN RESIDENCE (Header with smart_city_township_aerial.jpg) */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-md">
        {/* Background Image: Aerial Smart City Township */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/images/smart_city_township_aerial.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/65" />

        <div className="relative p-6 sm:p-7 text-white space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-slate-800/90 text-slate-200 border border-slate-700 backdrop-blur-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t('customer.badge')}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white drop-shadow-xs">
                {t('customer.welcome', { name: currentUser?.name || 'Krishna' })}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                {t('customer.heroDesc')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onNavigateToBook('normal')}
                className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
              >
                <span>{t('customer.newRequest')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
              </button>

              <button
                onClick={() => onNavigateToBook('emergency')}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold text-xs border border-red-600 shadow-sm transition-colors flex items-center gap-1.5"
              >
                <span>{t('customer.emergencyDispatch')}</span>
              </button>

              <button
                onClick={onOpenChat}
                className="px-3.5 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-700 shadow-sm transition-colors flex items-center gap-1.5 backdrop-blur-xs"
              >
                <MessageSquare className="w-3.5 h-3.5 text-slate-300" />
                <span>{t('customer.directSupport')}</span>
              </button>
            </div>
          </div>

          {/* High-Efficiency Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800 text-xs">
            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">{t('customer.statActiveLabel')}</span>
              <div className="text-lg font-bold text-white mt-0.5">{t('customer.statActiveVal', { count: activeCount })}</div>
              <span className="text-[10px] text-slate-400">{t('customer.statActiveSub')}</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">{t('customer.statStandbyLabel')}</span>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">{t('customer.statStandbyVal')}</div>
              <span className="text-[10px] text-slate-400">{t('customer.statStandbySub')}</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">{t('customer.statUpkeepLabel')}</span>
              <div className="text-lg font-bold text-white mt-0.5">{t('customer.statUpkeepVal')}</div>
              <span className="text-[10px] text-slate-400">{t('customer.statUpkeepSub')}</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">{t('customer.statBrokerageLabel')}</span>
              <div className="text-lg font-bold text-white mt-0.5">{t('customer.statBrokerageVal')}</div>
              <span className="text-[10px] text-slate-400">{t('customer.statBrokerageSub')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Services Carousel / Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            {t('customer.popularCategories')}
          </h2>
          <button 
            onClick={() => onNavigateToBook('normal')}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
          >
            <span>{t('customer.browseAll')}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SERVICES_CATALOG.map((s) => {
            const loc = getServiceText(s);
            return (
              <button
                key={s.id}
                onClick={() => onSelectService(s)}
                className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:shadow-xs transition-all text-left flex flex-col items-start group"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 group-hover:bg-slate-900 dark:group-hover:bg-slate-100 group-hover:text-white dark:group-hover:text-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 mb-2 transition-colors">
                  {s.category === 'Electrical' && <Zap className="w-4 h-4" />}
                  {s.category === 'Plumbing' && <Wrench className="w-4 h-4" />}
                  {s.category === 'Cleaning' && <Sparkles className="w-4 h-4" />}
                  {s.category === 'Appliance Repair' && <Wind className="w-4 h-4" />}
                  {s.category === 'Gardening' && <ShieldCheck className="w-4 h-4" />}
                  {s.category === 'Cooking' && <Users className="w-4 h-4" />}
                </div>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">{loc.localizedName}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">₹{s.basePrice} {t('customer.base')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active & Historical Bookings Section with Filter Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700 dark:text-slate-300" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 font-heading">
                {t('customer.historyTitle')}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('customer.historySub')}
            </p>
          </div>

          {/* Search & Status Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('customer.filterPlaceholder')}
                className="pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 w-48 sm:w-56"
              />
            </div>

            {/* Filter Pills */}
            <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'ALL' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('customer.filterAll', { count: bookings.length })}
              </button>
              <button
                onClick={() => setStatusFilter('ACTIVE')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'ACTIVE' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('customer.filterActive', { count: activeCount })}
              </button>
              <button
                onClick={() => setStatusFilter('COMPLETED')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'COMPLETED' ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xs font-bold' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t('customer.filterDone', { count: completedCount })}
              </button>
              {emergencyCount > 0 && (
                <button
                  onClick={() => setStatusFilter('EMERGENCY')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    statusFilter === 'EMERGENCY' ? 'bg-red-700 text-white shadow-2xs font-bold' : 'text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60'
                  }`}
                >
                  {t('customer.filterEmergency', { count: emergencyCount })}
                </button>
              )}
            </div>

            {filteredBookings.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportSummaryPdf}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>{t('customer.exportSummaryPdf')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportSummaryTxt}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                  <span>{t('customer.exportSummaryTxt')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                  <span>{t('customer.exportCsv')}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filtered Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400">
            <p className="text-xs font-medium">{t('customer.emptyRecords')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const isEmergency = booking.priority === 'EMERGENCY';
              const isCompleted = booking.status === 'COMPLETED' || booking.status === 'RATED';
              const isRated = booking.status === 'RATED';
              const isReassigned = booking.status === 'REASSIGNED';

              const activeWorker = isReassigned ? booking.backupWorker : booking.primaryWorker;

              return (
                <div
                  key={booking.id}
                  className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-xs transition-all space-y-4 ${
                    isReassigned 
                      ? 'border-purple-300 dark:border-purple-700 ring-1 ring-purple-300 dark:ring-purple-700' 
                      : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {/* Booking Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{getServiceNameByRaw(booking.serviceName)}</h3>
                        <StatusBadge status={booking.status} isEmergency={isEmergency} />
                        {isReassigned && (
                          <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                            {t('customer.failoverBadge')}
                          </span>
                        )}
                        {booking.autoAssignedToStandby && !isReassigned && (
                          <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            {t('score.standbyAutoBadge')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {t('customer.refLabel')} <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{booking.id}</span> • {booking.bookingDate} {t('customer.at')} {booking.bookingTime}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[11px] text-slate-400 block font-medium">{t('customer.estimatedCharge')}</span>
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono">₹{booking.estimatedPrice}</span>
                    </div>
                  </div>

                  {/* Problem & Address Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('customer.reportedIssue')}</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{booking.problemDescription}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('customer.dispatchLocation')}</span>
                      <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{booking.customerAddress} ({getNeighborhoodLabel(booking.neighborhood)})</p>
                    </div>
                  </div>

                  {/* Worker Row & Actions */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      <img
                        src={activeWorker?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                        alt={activeWorker?.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-300 dark:border-slate-700 shadow-2xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{activeWorker?.name}</span>
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">⭐ {activeWorker?.rating}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {activeWorker?.skills?.slice(0, 2).join(', ')} • {t('customer.eta', { mins: booking.etaMinutes || 12 })}
                          {typeof booking.liveDistanceKm === 'number' && (
                            <span className="ml-1.5 font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                              ({booking.liveDistanceKm} km)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Quick Interactive Actions */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      {/* Live GPS Location Tracking for Active Bookings */}
                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={() => setActiveTrackingBooking(booking)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>{t('location.liveTrackBtn')}</span>
                        </button>
                      )}

                      {/* Direct Message Worker */}
                      <button
                        onClick={onOpenChat}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title={t('customer.chatTechnician')}
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                        <span>{t('customer.chatTechnician')}</span>
                      </button>

                      {/* Before/After Work Verification */}
                      {isCompleted && (
                        <button
                          onClick={() => setActiveVerificationBooking(booking)}
                          className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                          <span>{t('customer.inspectProof')}</span>
                        </button>
                      )}

                      {/* Bill Splitting */}
                      <button
                        onClick={() => setActiveSplitBooking(booking)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <Share2 className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                        <span>{t('customer.splitBill')}</span>
                      </button>

                      {/* Downloadable PDF / TXT Receipt Modal Trigger */}
                      <button
                        type="button"
                        onClick={() => setActiveReceiptBooking(booking)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                        title={t('customer.downloadReceipt')}
                      >
                        <FileDown className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                        <span>{t('customer.downloadReceipt')}</span>
                      </button>

                      {/* Rate Worker Button */}
                      {booking.status === 'COMPLETED' && (
                        <button
                          onClick={() => handleOpenRating(booking)}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>{t('customer.signOffRate')}</span>
                        </button>
                      )}

                      {/* Rated confirmation */}
                      {isRated && (
                        <div className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium flex items-center gap-1 border border-slate-200 dark:border-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{t('customer.ratedSummary', { stars: booking.rating?.stars, tag: booking.rating?.tag })}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* EMBEDDED WORK LIFECYCLE TIMELINE */}
                  <div className="pt-2">
                    <WorkTimeline booking={booking} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. TOPIC: PREVENTIVE UPKEEP (Header with ac_technician_repair.jpg) */}
      <div className="space-y-4 pt-2">
        <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-xs">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('/images/ac_technician_repair.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/50" />

          <div className="relative p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
            <div className="max-w-xl space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-300" />
                <h2 className="text-base font-bold text-white font-heading">
                  {t('customer.remindersTitle')}
                </h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {t('customer.remindersDesc')}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{t('customer.systemsProtected')}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {maintenanceReminders.map((reminder) => (
            <MaintenanceReminderCard key={reminder.id} reminder={reminder} />
          ))}
        </div>
      </div>

      {/* Work Verification Modal */}
      <WorkVerificationModal
        key={activeVerificationBooking?.id || 'customer-verify-modal'}
        isOpen={Boolean(activeVerificationBooking)}
        onClose={() => setActiveVerificationBooking(null)}
        booking={activeVerificationBooking}
        onDownloadReceipt={(b) => setActiveReceiptBooking(b)}
        onVerifyAndRate={() => {
          if (activeVerificationBooking) {
            handleOpenRating(activeVerificationBooking);
          }
        }}
      />

      {/* Bill Splitting Modal */}
      <BillSplitModal
        key={activeSplitBooking?.id || 'bill-split-modal'}
        isOpen={Boolean(activeSplitBooking)}
        onClose={() => setActiveSplitBooking(null)}
        booking={activeSplitBooking}
        onSaveSplit={(splitShares, billBreakdown) => {
          if (activeSplitBooking) {
            splitBookingBill(activeSplitBooking.id, splitShares, billBreakdown);
          }
        }}
      />

      {/* Formatted Receipt Preview & PDF / TXT Download Modal */}
      <ReceiptModal
        isOpen={Boolean(activeReceiptBooking)}
        onClose={() => setActiveReceiptBooking(null)}
        booking={activeReceiptBooking}
      />

      {/* Real-Time Live Location Tracking Modal */}
      <LiveTrackingModal
        isOpen={Boolean(activeTrackingBooking)}
        onClose={() => setActiveTrackingBooking(null)}
        booking={
          activeTrackingBooking
            ? bookings.find((b) => b.id === activeTrackingBooking.id) || activeTrackingBooking
            : null
        }
      />

      {/* Customer Rating Modal */}
      {ratingModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-md w-full p-5 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('customer.ratingModalTitle')}</h3>
              </div>
              <button
                onClick={() => setRatingModalBooking(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="text-center py-1">
              <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                {t('customer.ratePrompt')}{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {(ratingModalBooking.status === 'REASSIGNED'
                    ? ratingModalBooking.backupWorker?.name
                    : ratingModalBooking.primaryWorker?.name) || ''}
                </strong>
                :
              </p>
              <div className="flex items-center justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRatingStars(star)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= ratingStars ? 'text-amber-500 fill-amber-500' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mt-1">
                {ratingStars === 5 ? t('customer.verifiedSatisfactory') : t('customer.starsLabel', { stars: ratingStars })}
              </span>
            </div>

            {/* Cooperative Tags */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                {t('customer.tagsLabel')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {t('customer.tags').map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setCooperativeTag(tag)}
                    className={`text-xs px-2.5 py-1 rounded-md border font-medium transition-colors ${
                      cooperativeTag === tag
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                {t('customer.remarksLabel')}
              </label>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full p-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-slate-700 dark:focus:ring-slate-400 focus:outline-none"
              />
            </div>

            <button
              onClick={handleSubmitRating}
              className="w-full py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs border border-slate-900 dark:border-slate-100 shadow-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t('customer.submitReview')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
