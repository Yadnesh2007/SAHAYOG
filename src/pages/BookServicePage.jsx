import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Wrench, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Users, 
  MapPin, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  Mic
} from 'lucide-react';
import { SERVICES_CATALOG } from '../data/servicesData';
import { NEIGHBORHOODS } from '../utils/distance';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { WorkerScoreCard } from '../components/WorkerScoreCard';
import { MapView } from '../components/MapView';
import { rankWorkersForBooking } from '../utils/matchingAlgorithm';

export function BookServicePage({ initialService, initialIntent, onOpenVoiceModal, onBookingConfirmed }) {
  const { workers, createBooking } = useAppState();
  const { t, getServiceText, getNeighborhoodLabel } = useLanguage();

  const [selectedService, setSelectedService] = useState(() => {
    return initialService || SERVICES_CATALOG[0];
  });

  const [problemDescription, setProblemDescription] = useState(
    'Power outlet damaged with burning smell in bedroom'
  );
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('Pimpri');
  const [isEmergency, setIsEmergency] = useState(false);
  const [bookingDate, setBookingDate] = useState('2026-09-03');
  const [bookingTime, setBookingTime] = useState('18:30');

  // Matching results state
  const [isMatching, setIsMatching] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  // Apply voice intent if passed
  useEffect(() => {
    if (initialIntent) {
      const matchedServ = SERVICES_CATALOG.find(
        s => s.name.toLowerCase() === initialIntent.serviceName.toLowerCase() ||
             s.category.toLowerCase() === initialIntent.serviceCategory.toLowerCase()
      );
      const nextService = matchedServ || selectedService;
      const nextNeighborhood = initialIntent.neighborhood || selectedNeighborhood;
      const nextEmergency =
        initialIntent.isEmergency !== undefined ? initialIntent.isEmergency : isEmergency;

      if (matchedServ) setSelectedService(matchedServ);
      if (initialIntent.cleanedDescription) setProblemDescription(initialIntent.cleanedDescription);
      if (initialIntent.neighborhood) setSelectedNeighborhood(initialIntent.neighborhood);
      if (initialIntent.isEmergency !== undefined) setIsEmergency(initialIntent.isEmergency);
      if (initialIntent.preferredTime) setBookingTime(initialIntent.preferredTime);

      setMatchResult(null);

      if (initialIntent.autoMatch) {
        const coords = NEIGHBORHOODS[nextNeighborhood] || NEIGHBORHOODS.Pimpri;
        setIsMatching(true);
        const timer = setTimeout(() => {
          const result = rankWorkersForBooking(workers, {
            serviceCategory: nextService.category,
            customerLat: coords.lat,
            customerLon: coords.lng,
            isEmergency: nextEmergency,
          });
          setMatchResult(result);
          setIsMatching(false);
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [initialIntent]);

  const currentCoords = NEIGHBORHOODS[selectedNeighborhood] || NEIGHBORHOODS.Pimpri;

  const handleFindWorker = () => {
    setIsMatching(true);

    setTimeout(() => {
      const result = rankWorkersForBooking(workers, {
        serviceCategory: selectedService.category,
        customerLat: currentCoords.lat,
        customerLon: currentCoords.lng,
        isEmergency,
      });
      setMatchResult(result);
      setIsMatching(false);
    }, 350);
  };

  const handleConfirmDispatch = () => {
    const booking = createBooking({
      service: selectedService,
      problemDescription,
      neighborhood: selectedNeighborhood,
      customerLat: currentCoords.lat,
      customerLon: currentCoords.lng,
      priority: isEmergency ? 'EMERGENCY' : 'NORMAL',
    });

    if (onBookingConfirmed) {
      onBookingConfirmed(booking);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('book.eyebrow')}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 font-heading">
            {t('book.title')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('book.subtitle')}
          </p>
        </div>

        <button
          onClick={onOpenVoiceModal}
          className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
        >
          <Mic className="w-3.5 h-3.5 text-slate-600" />
          <span>{t('book.voiceBtn')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Booking inputs */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Service Selection */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              {t('book.step1')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SERVICES_CATALOG.map((serv) => {
                const loc = getServiceText(serv);
                return (
                  <button
                    key={serv.id}
                    onClick={() => {
                      setSelectedService(serv);
                      setMatchResult(null);
                    }}
                    className={`p-3 rounded-lg border text-left transition-colors flex flex-col justify-between ${
                      selectedService.id === serv.id
                        ? 'bg-slate-50 border-slate-900 ring-1 ring-slate-900'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                        {serv.category === 'Electrical' && <Zap className="w-3.5 h-3.5" />}
                        {serv.category === 'Plumbing' && <Wrench className="w-3.5 h-3.5" />}
                        {serv.category === 'Cleaning' && <Sparkles className="w-3.5 h-3.5" />}
                        {serv.category === 'Appliance Repair' && <Clock className="w-3.5 h-3.5" />}
                        {serv.category === 'Gardening' && <ShieldCheck className="w-3.5 h-3.5" />}
                        {serv.category === 'Cooking' && <Users className="w-3.5 h-3.5" />}
                      </div>
                      <span className="text-[11px] font-bold text-slate-700">₹{serv.basePrice}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-900 line-clamp-1">{loc.localizedName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Problem Description & Quick Chips */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              {t('book.step2')}
            </label>
            <textarea
              rows={3}
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder={t('book.problemPlaceholder')}
              className="w-full p-3 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-700 text-slate-900"
            />
            {/* Quick chips */}
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                {t('book.presetsLabel')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {getServiceText(selectedService).localizedSampleProblems.map((prob, idx) => (
                  <button
                    key={idx}
                    onClick={() => setProblemDescription(prob)}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors text-left"
                  >
                    + {prob}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Location, Neighborhood & Schedule */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              {t('book.step3')}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-xs text-slate-500 font-semibold mb-1 block">{t('book.wardLabel')}</span>
                <select
                  value={selectedNeighborhood}
                  onChange={(e) => {
                    setSelectedNeighborhood(e.target.value);
                    setMatchResult(null);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-medium focus:ring-1 focus:ring-slate-700"
                >
                  {Object.keys(NEIGHBORHOODS).map((key) => (
                    <option key={key} value={key}>
                      {getNeighborhoodLabel(key, NEIGHBORHOODS[key].name)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="text-xs text-slate-500 font-semibold mb-1 block">{t('book.timeLabel')}</span>
                <input
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-medium focus:ring-1 focus:ring-slate-700"
                />
              </div>
            </div>

            {/* Emergency Toggle */}
            <div
              onClick={() => {
                setIsEmergency(!isEmergency);
                setMatchResult(null);
              }}
              className={`p-3.5 rounded-lg border cursor-pointer transition-colors flex items-start gap-3 ${
                isEmergency
                  ? 'bg-red-50/70 border-red-300 ring-1 ring-red-400'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
              }`}
            >
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={() => {}}
                className="mt-0.5 w-4 h-4 text-red-700 rounded border-slate-300"
              />
              <div className="flex-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {t('book.emergencyTitle')}
                  </span>
                  {isEmergency && (
                    <span className="text-[10px] font-semibold bg-red-700 text-white px-2 py-0.2 rounded uppercase">
                      {t('book.emergencyBadge')}
                    </span>
                  )}
                </div>
                <p className="text-slate-500 mt-0.5 leading-snug">
                  {t('book.emergencyDesc')}
                </p>
              </div>
            </div>

            {/* Find Worker CTA Button */}
            <button
              onClick={handleFindWorker}
              disabled={isMatching}
              className="w-full py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs border border-slate-900 shadow-xs flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
            >
              {isMatching ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t('book.computing')}</span>
                </>
              ) : (
                <>
                  <span>{t('book.allocateBtn')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Live Map & Matching Results */}
        <div className="lg:col-span-5 space-y-5">
          {/* Interactive Leaflet Map Preview */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-700" />
                <span>{t('book.wardProximity')} ({getNeighborhoodLabel(selectedNeighborhood)})</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">{t('book.activeUnits')}</span>
            </div>

            <MapView
              workers={workers}
              customerLocation={{
                lat: currentCoords.lat,
                lng: currentCoords.lng,
                label: `${getNeighborhoodLabel(selectedNeighborhood)}`,
              }}
              height="260px"
            />
          </div>

          {/* Matching Engine Output */}
          {matchResult ? (
            <div className="space-y-3">
              <div className="p-3 bg-slate-900 text-white rounded-lg flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{t('book.optimalTitle')}</span>
                </div>
                <span className="text-slate-300 font-mono font-bold">
                  {matchResult.primaryWorker?.compositeScore}%
                </span>
              </div>

              {/* Primary Worker Match Card */}
              <WorkerScoreCard workerMatch={matchResult.primaryWorker} isPrimary={true} />

              {/* Standby Backup Worker Card */}
              {matchResult.backupWorker && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    {t('book.standbyHeading')}
                  </span>
                  <WorkerScoreCard workerMatch={matchResult.backupWorker} isPrimary={false} />
                </div>
              )}

              {/* Confirm Dispatch Button */}
              <button
                onClick={handleConfirmDispatch}
                className="w-full py-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs border border-emerald-700 shadow-xs flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span>{t('book.confirmDispatch', { name: matchResult.primaryWorker?.worker?.name || '' })}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 space-y-1.5 bg-white/70">
              <p className="text-xs font-medium text-slate-600">
                {t('book.emptyTitle')}
              </p>
              <p className="text-[11px] text-slate-400">
                {t('book.emptySub')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
