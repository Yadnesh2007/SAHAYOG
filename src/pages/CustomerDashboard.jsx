import React, { useState, useMemo } from 'react';
import { 
  Users, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Star, 
  CheckCircle2, 
  ArrowRight, 
  AlertTriangle, 
  Zap, 
  Wrench, 
  Sparkles, 
  Calendar,
  Share2,
  FileCheck2,
  MessageSquare,
  Search,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  Receipt,
  Download,
  Building2,
  Wind
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { StatusBadge } from '../components/StatusBadge';
import { MaintenanceReminderCard } from '../components/MaintenanceReminderCard';
import { WorkVerificationModal } from '../components/WorkVerificationModal';
import { BillSplitModal } from '../components/BillSplitModal';
import { WorkTimeline } from '../components/WorkTimeline';
import { SERVICES_CATALOG } from '../data/servicesData';
import confetti from 'canvas-confetti';

export function CustomerDashboard({ onNavigateToBook, onSelectService, onOpenChat }) {
  const { 
    currentUser, 
    bookings, 
    maintenanceReminders, 
    rateService, 
    splitBookingBill 
  } = useAppState();

  // Search & Filter state for high efficiency
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'COMPLETED' | 'EMERGENCY'
  const [activeCardTab, setActiveCardTab] = useState({}); // { [bookingId]: 'timeline' | 'proof' | 'split' }

  // Modals state
  const [activeVerificationBooking, setActiveVerificationBooking] = useState(null);
  const [activeSplitBooking, setActiveSplitBooking] = useState(null);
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
    } catch (e) {}
  };

  // Filter bookings efficiently
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const matchesQuery = 
        b.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.primaryWorker?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.problemDescription.toLowerCase().includes(searchQuery.toLowerCase());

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
  }, [bookings, searchQuery, statusFilter]);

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
                <span>Ward 14 • Pimpri Colony Society Cluster • Citizen Portal</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white drop-shadow-xs">
                Welcome back, {currentUser?.name || 'Krishna'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                Manage your household service dispatches, inspect verified before/after proof logs, and track cooperative technicians across your residential township.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onNavigateToBook('normal')}
                className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
              >
                <span>+ New Service Request</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
              </button>

              <button
                onClick={() => onNavigateToBook('emergency')}
                className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold text-xs border border-red-600 shadow-sm transition-colors flex items-center gap-1.5"
              >
                <span>Emergency Dispatch</span>
              </button>

              <button
                onClick={onOpenChat}
                className="px-3.5 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-700 shadow-sm transition-colors flex items-center gap-1.5 backdrop-blur-xs"
              >
                <MessageSquare className="w-3.5 h-3.5 text-slate-300" />
                <span>Direct Support</span>
              </button>
            </div>
          </div>

          {/* High-Efficiency Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800 text-xs">
            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">Active Dispatches</span>
              <div className="text-lg font-bold text-white mt-0.5">{activeCount} ongoing</div>
              <span className="text-[10px] text-slate-400">Live technician tracking</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">Standby Security Guarantee</span>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">Active (100%)</div>
              <span className="text-[10px] text-slate-400">Zero cancellation risk</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">Cooperative Upkeep Status</span>
              <div className="text-lg font-bold text-white mt-0.5">3 Protected</div>
              <span className="text-[10px] text-slate-400">Scheduled maintenance</span>
            </div>

            <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="text-[11px] text-slate-400 font-medium">Platform Brokerage</span>
              <div className="text-lg font-bold text-white mt-0.5">₹0.00 (0%)</div>
              <span className="text-[10px] text-slate-400">Direct-to-technician</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Services Carousel / Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Popular Service Categories
          </h2>
          <button 
            onClick={() => onNavigateToBook('normal')}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
          >
            <span>Browse Full Catalog</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SERVICES_CATALOG.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelectService(s)}
              className="p-3.5 bg-white rounded-xl border border-slate-200/90 hover:border-slate-400 hover:shadow-xs transition-all text-left flex flex-col items-start group"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-slate-900 group-hover:text-white border border-slate-200 flex items-center justify-center text-slate-700 mb-2 transition-colors">
                {s.category === 'Electrical' && <Zap className="w-4 h-4" />}
                {s.category === 'Plumbing' && <Wrench className="w-4 h-4" />}
                {s.category === 'Cleaning' && <Sparkles className="w-4 h-4" />}
                {s.category === 'Appliance Repair' && <Wind className="w-4 h-4" />}
                {s.category === 'Gardening' && <ShieldCheck className="w-4 h-4" />}
                {s.category === 'Cooking' && <Users className="w-4 h-4" />}
              </div>
              <span className="text-xs font-semibold text-slate-900 group-hover:text-slate-900 line-clamp-1">{s.name}</span>
              <span className="text-[11px] text-slate-500 mt-0.5 font-mono">₹{s.basePrice} base</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active & Historical Bookings Section with Filter Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700" />
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Service Dispatches & Work History
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Track lifecycle milestones, before/after proof logs, and flatmate bill splitting.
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
                placeholder="Filter by name or Ref ID..."
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 w-48 sm:w-56"
              />
            </div>

            {/* Filter Pills */}
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({bookings.length})
              </button>
              <button
                onClick={() => setStatusFilter('ACTIVE')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'ACTIVE' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Active ({activeCount})
              </button>
              <button
                onClick={() => setStatusFilter('COMPLETED')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  statusFilter === 'COMPLETED' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Done ({completedCount})
              </button>
              {emergencyCount > 0 && (
                <button
                  onClick={() => setStatusFilter('EMERGENCY')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    statusFilter === 'EMERGENCY' ? 'bg-red-700 text-white shadow-2xs font-bold' : 'text-red-700 hover:bg-red-100'
                  }`}
                >
                  Emergency ({emergencyCount})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filtered Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="p-8 rounded-xl bg-white border border-slate-200 text-center text-slate-500">
            <p className="text-xs font-medium">No service records matching the selected filter criteria.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const isEmergency = booking.priority === 'EMERGENCY';
              const isCompleted = booking.status === 'COMPLETED' || booking.status === 'RATED';
              const isRated = booking.status === 'RATED';
              const isReassigned = booking.status === 'REASSIGNED';

              const activeWorker = isReassigned ? booking.backupWorker : booking.primaryWorker;
              const cardTab = activeCardTab[booking.id] || 'timeline';

              return (
                <div
                  key={booking.id}
                  className={`bg-white rounded-xl border p-5 shadow-xs transition-all space-y-4 ${
                    isReassigned 
                      ? 'border-purple-300 ring-1 ring-purple-300' 
                      : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  {/* Booking Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{booking.serviceName}</h3>
                        <StatusBadge status={booking.status} isEmergency={isEmergency} />
                        {isReassigned && (
                          <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            Standby Failover Executed
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Ref: <span className="font-mono font-semibold text-slate-700">{booking.id}</span> • {booking.bookingDate} at {booking.bookingTime}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[11px] text-slate-400 block font-medium">Estimated Charge:</span>
                      <span className="text-base font-bold text-slate-900 font-mono">₹{booking.estimatedPrice}</span>
                    </div>
                  </div>

                  {/* Problem & Address Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Citizen Reported Issue:</span>
                      <p className="font-semibold text-slate-800 mt-0.5">{booking.problemDescription}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Dispatch Location:</span>
                      <p className="font-medium text-slate-800 mt-0.5">{booking.customerAddress} ({booking.neighborhood})</p>
                    </div>
                  </div>

                  {/* Worker Row & Actions */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      <img
                        src={activeWorker?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                        alt={activeWorker?.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-300 shadow-2xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{activeWorker?.name}</span>
                          <span className="text-xs text-amber-600 font-semibold">⭐ {activeWorker?.rating}</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {activeWorker?.skills?.slice(0, 2).join(', ')} • ETA ~{booking.etaMinutes || 12} mins
                        </p>
                      </div>
                    </div>

                    {/* Quick Interactive Actions */}
                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      {/* Direct Message Worker */}
                      <button
                        onClick={onOpenChat}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="Chat with assigned technician"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-700" />
                        <span>Chat Technician</span>
                      </button>

                      {/* Before/After Work Verification */}
                      {isCompleted && (
                        <button
                          onClick={() => setActiveVerificationBooking(booking)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-slate-700" />
                          <span>Inspect Proof</span>
                        </button>
                      )}

                      {/* Bill Splitting */}
                      <button
                        onClick={() => setActiveSplitBooking(booking)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <Share2 className="w-3.5 h-3.5 text-slate-700" />
                        <span>Split Bill</span>
                      </button>

                      {/* Rate Worker Button */}
                      {booking.status === 'COMPLETED' && (
                        <button
                          onClick={() => handleOpenRating(booking)}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Sign-off & Rate</span>
                        </button>
                      )}

                      {/* Rated confirmation */}
                      {isRated && (
                        <div className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1 border border-slate-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Rated: {booking.rating?.stars}⭐ ({booking.rating?.tag})</span>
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
                  Preventive Maintenance & Upkeep Reminders
                </h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                Scheduled servicing to protect your home appliances, optimize electrical loads, and prevent emergency failure costs.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700/80 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>3 Systems Protected</span>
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
        isOpen={Boolean(activeVerificationBooking)}
        onClose={() => setActiveVerificationBooking(null)}
        booking={activeVerificationBooking}
        onVerifyAndRate={() => {
          if (activeVerificationBooking) {
            handleOpenRating(activeVerificationBooking);
          }
        }}
      />

      {/* Bill Splitting Modal */}
      <BillSplitModal
        isOpen={Boolean(activeSplitBooking)}
        onClose={() => setActiveSplitBooking(null)}
        booking={activeSplitBooking}
        onSaveSplit={(splitShares) => {
          if (activeSplitBooking) {
            splitBookingBill(activeSplitBooking.id, splitShares);
          }
        }}
      />

      {/* Customer Rating Modal */}
      {ratingModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Citizen Feedback & Audit</h3>
              </div>
              <button
                onClick={() => setRatingModalBooking(null)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="text-center py-1">
              <p className="text-xs text-slate-600 mb-2">
                Rate the service delivered by <strong>{ratingModalBooking.primaryWorker?.name}</strong>:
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
                        star <= ratingStars ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-700 block mt-1">
                {ratingStars === 5 ? 'Verified & Satisfactory' : `${ratingStars} Stars`}
              </span>
            </div>

            {/* Cooperative Tags */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Verification Tags:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['Fair & Punctual', 'Skillful Execution', 'Zero Waste', 'Honest Pricing'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setCooperativeTag(tag)}
                    className={`text-xs px-2.5 py-1 rounded-md border font-medium transition-colors ${
                      cooperativeTag === tag
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Remarks:
              </label>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-slate-700 focus:outline-none"
              />
            </div>

            <button
              onClick={handleSubmitRating}
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-900 shadow-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit Review to Cooperative Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
