import React, { useState } from 'react';
import {
  Star,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  FileCheck2,
  MessageSquareQuote,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useLanguage } from '../context/LanguageContext';
import { VERIFIED_REVIEWS } from '../data/mockData';

function StarRow({ count, size = 'w-3.5 h-3.5' }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= Math.round(count)
              ? 'text-amber-500 fill-amber-500'
              : 'text-slate-200 dark:text-slate-700 fill-slate-100 dark:fill-slate-800'
          }`}
        />
      ))}
    </div>
  );
}

export function CustomerReviewsSection({ onNavigateToBook }) {
  const { workers, bookings } = useAppState();
  const { t, getServiceNameByRaw, getNeighborhoodLabel } = useLanguage();

  const [selectedWorkerId, setSelectedWorkerId] = useState('ALL');
  const [proofOnly, setProofOnly] = useState(false);

  // Convert live user-submitted booking ratings into review cards at the top of the list
  const liveReviews = bookings
    .filter((b) => b.rating && Number(b.rating.stars) > 0)
    .map((b) => {
      const activeWorker = b.status === 'REASSIGNED' ? b.backupWorker : b.primaryWorker;
      const liveWorkerObj = workers.find((w) => w.id === activeWorker?.id) || activeWorker;
      return {
        id: `live-${b.id}`,
        workerId: liveWorkerObj?.id || 'w1',
        workerName: liveWorkerObj?.name || 'Cooperative Technician',
        customerName: b.customerName || 'Verified Resident',
        neighborhood: b.neighborhood || 'Pimpri',
        serviceName: b.serviceName || 'Household Service',
        stars: Number(b.rating.stars),
        tag: b.rating.tag || 'Verified Audit',
        comment:
          b.rating.review ||
          b.rating.comment ||
          'Verified service completed according to cooperative standards.',
        date: (b.rating.ratedAt || b.bookingDate || '').slice(0, 10),
        proofVerified: Boolean(b.proof?.verifiedByCustomer || b.proof),
        isLiveAudit: true,
      };
    });

  const allReviews = [...liveReviews, ...VERIFIED_REVIEWS];

  const totalCount = allReviews.length;
  const averageRating =
    totalCount > 0
      ? (allReviews.reduce((sum, r) => sum + r.stars, 0) / totalCount).toFixed(1)
      : '4.8';

  const ratingDistribution = [5, 4, 3, 2, 1].map((starVal) => {
    const count = allReviews.filter((r) => Math.round(r.stars) === starVal).length;
    const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { starVal, count, pct };
  });

  const filteredReviews = allReviews.filter((r) => {
    if (selectedWorkerId !== 'ALL' && r.workerId !== selectedWorkerId) return false;
    if (proofOnly && !r.proofVerified) return false;
    return true;
  });

  const verifiedProofCount = allReviews.filter((r) => r.proofVerified).length;

  return (
    <section
      id="dashboard-reviews"
      className="scroll-mt-24 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t('sections.reviews.kicker')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 font-heading leading-tight [text-wrap:balance]">
            {t('sections.reviews.title')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('sections.reviews.subtitle')}
          </p>
        </div>

        {onNavigateToBook && (
          <button
            type="button"
            onClick={() => onNavigateToBook('normal')}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{t('sections.reviews.bookVerifiedBtn')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Rating Summary Card + Distribution Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Average Score */}
        <div className="md:col-span-4 flex flex-col items-start md:border-r md:border-slate-100 dark:md:border-slate-800 md:pr-6 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold font-heading text-slate-900 dark:text-slate-100 tabular-nums">
              {averageRating}
            </span>
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500">/ 5.0</span>
          </div>
          <StarRow count={Number(averageRating)} size="w-4 h-4" />
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t('sections.reviews.summaryCount', {
              total: totalCount,
              verified: verifiedProofCount,
            })}
          </p>
          {liveReviews.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {t('sections.reviews.liveSubmittedNote', { count: liveReviews.length })}
              </span>
            </span>
          )}
        </div>

        {/* Middle: 5★–1★ Distribution Bars */}
        <div className="md:col-span-5 space-y-2">
          {ratingDistribution.map((row) => (
            <div key={row.starVal} className="flex items-center gap-2.5 text-xs">
              <span className="w-7 font-mono font-semibold text-slate-700 dark:text-slate-300 text-right tabular-nums">
                {row.starVal}★
              </span>
              <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{ width: `${row.pct}%` }}
                />
              </div>
              <span className="w-8 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {row.pct}%
              </span>
            </div>
          ))}
        </div>

        {/* Right: Cooperative Trust Stat */}
        <div className="md:col-span-3 md:border-l md:border-slate-100 dark:md:border-slate-800 md:pl-6 space-y-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{t('sections.reviews.trustTitle')}</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            {t('sections.reviews.trustBody')}
          </p>
        </div>
      </div>

      {/* Filter Bar: By Worker + Proof Verified Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSelectedWorkerId('ALL')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              selectedWorkerId === 'ALL'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t('sections.reviews.filterAll')}
          </button>
          {workers.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorkerId(w.id)}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                selectedWorkerId === w.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {w.name.split(' ')[0]} · {w.rating}★
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={proofOnly}
            onChange={(e) => setProofOnly(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 dark:bg-slate-900 text-slate-900 dark:text-emerald-500 focus:ring-slate-700 dark:focus:ring-emerald-500"
          />
          <span>{t('sections.reviews.proofFilterLabel')}</span>
        </label>
      </div>

      {/* Reviews Grid */}
      {filteredReviews.length === 0 ? (
        <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('sections.reviews.emptyFilter')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map((review) => {
            const workerObj = workers.find((w) => w.id === review.workerId);
            return (
              <article
                key={review.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top metadata */}
                  <div className="flex items-center justify-between gap-2">
                    <StarRow count={review.stars} />
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                      {review.date}
                    </span>
                  </div>

                  {/* Quote text */}
                  <div className="space-y-1.5">
                    <MessageSquareQuote className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      “{review.comment}”
                    </p>
                  </div>

                  {/* Verification metadata line */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">
                      {getServiceNameByRaw(review.serviceName)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{review.tag}</span>
                    {review.proofVerified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <FileCheck2 className="w-3 h-3" />
                          <span>{t('sections.reviews.proofChecked')}</span>
                        </span>
                      </>
                    )}
                    {review.isLiveAudit && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                          {t('sections.reviews.liveAuditTag')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Footer: Worker & Citizen Attribution */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={
                        workerObj?.avatar ||
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
                      }
                      alt={review.workerName}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate flex items-center gap-1">
                        <span>{review.workerName}</span>
                        <ShieldCheck className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {review.customerName} · {getNeighborhoodLabel(review.neighborhood)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 shrink-0 tabular-nums">
                    {review.stars}.0★
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
