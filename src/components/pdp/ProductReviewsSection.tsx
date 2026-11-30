'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  Star,
  ThumbsUp,
  CheckCircle2,
  Camera,
  X,
  Plus,
  Sparkles,
  Filter,
} from 'lucide-react';
import type { ProductReview } from '@/lib/marketplaceStore';

interface ReviewStats {
  averageRating: number;
  totalRatings: number;
  totalReviews: number;
  starCounts: Record<number, number>;
  recommendationPercent: number;
  fitSummary: string;
  photoCount: number;
}

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  productTitle: string;
}

const SAMPLE_CUSTOMER_PHOTOS = [
  'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
];

export function ProductReviewsSection({
  productId,
  productSlug,
  productTitle,
}: ProductReviewsSectionProps) {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'photos' | '5star' | '4star'>('all');
  const [helpfulVoted, setHelpfulVoted] = useState<Record<string, boolean>>({});

  // Lightbox Modal for Customer Photos
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    review: ProductReview;
  } | null>(null);

  // Write Review Modal
  const [writeModalOpen, setWriteModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form fields
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [headline, setHeadline] = useState('');
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('Bengaluru, Karnataka');
  const [fitFeedback, setFitFeedback] = useState<
    'True to size' | 'Runs slightly small' | 'Runs slightly large' | 'Flattering loose cut'
  >('True to size');
  const [photoInput, setPhotoInput] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);

  useEffect(() => {
    async function loadReviews() {
      setLoading(true);
      try {
        const res = await fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`);
        const data = await res.json();
        if (data.success) {
          setReviews(data.reviews || []);
          setStats(data.stats || null);
        }
      } catch {
        // Fallback silently
      } finally {
        setLoading(false);
      }
    }
    loadReviews();
  }, [productId]);

  const allCustomerPhotos = useMemo(() => {
    const list: Array<{ url: string; review: ProductReview }> = [];
    reviews.forEach((rev) => {
      if (rev.images && rev.images.length > 0) {
        rev.images.forEach((url) => {
          list.push({ url, review: rev });
        });
      }
    });
    return list;
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (activeFilter === 'photos') {
      return reviews.filter((r) => r.images && r.images.length > 0);
    }
    if (activeFilter === '5star') {
      return reviews.filter((r) => r.rating === 5);
    }
    if (activeFilter === '4star') {
      return reviews.filter((r) => r.rating === 4);
    }
    return reviews;
  }, [reviews, activeFilter]);

  const handleHelpful = async (reviewId: string) => {
    if (helpfulVoted[reviewId]) return;
    setHelpfulVoted((prev) => ({ ...prev, [reviewId]: true }));
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r
      )
    );
    try {
      await fetch('/api/reviews/helpful', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId }),
      });
    } catch {
      // Ignore network error
    }
  };

  const handleAddPhotoUrl = () => {
    const clean = photoInput.trim();
    if (!clean) return;
    if (!selectedPhotos.includes(clean)) {
      setSelectedPhotos((prev) => [...prev, clean].slice(0, 4));
    }
    setPhotoInput('');
  };

  const toggleSamplePhoto = (url: string) => {
    setSelectedPhotos((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url].slice(0, 4)
    );
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          productSlug,
          customerName: customerName.trim() || 'Verified Patron',
          customerCity: customerCity.trim() || 'Bengaluru, Karnataka',
          rating,
          headline: headline.trim(),
          comment: comment.trim(),
          fitFeedback,
          images: selectedPhotos,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviews((prev) => [data.review, ...prev]);
        if (data.stats) setStats(data.stats);
        setSubmitSuccess(true);
        setTimeout(() => {
          setWriteModalOpen(false);
          setSubmitSuccess(false);
          setHeadline('');
          setComment('');
          setSelectedPhotos([]);
          setRating(5);
        }, 1200);
      } else {
        setSubmitError(data.error || 'Failed to submit review.');
      }
    } catch {
      setSubmitError('Network error submitting review.');
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = stats?.averageRating ?? 4.8;
  const totalRatings = stats?.totalRatings ?? 36;
  const totalReviews = stats?.totalReviews ?? reviews.length;

  return (
    <section
      id="customer-reviews"
      className="mt-20 pt-16 border-t border-stone-200/80 dark:border-stone-800 scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs uppercase tracking-widest font-semibold text-[var(--wg-accent-sage)]">
            Verified Customer Feedback
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-50 font-normal mt-1">
            Ratings &amp; Reviews
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setWriteModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900 text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Rate &amp; Review Product</span>
        </button>
      </div>

      {/* Top Rating Summary Card (Myntra / Nykaa Inspired) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-stone-50/90 dark:bg-[#1a1f1b]/90 border border-stone-200/90 dark:border-stone-800 rounded-3xl p-6 sm:p-8 mb-10 shadow-xs">
        {/* Left: Big Score */}
        <div className="lg:col-span-4 flex flex-col justify-center items-start lg:border-r border-stone-200 dark:border-stone-800 lg:pr-8">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-5xl sm:text-6xl text-stone-900 dark:text-stone-50 font-normal">
              {avgRating.toFixed(1)}
            </span>
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-6 h-6 fill-current" />
            </div>
          </div>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-2 font-medium">
            {totalRatings} Verified Ratings &amp; {totalReviews} Detailed Reviews
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {stats?.recommendationPercent ?? 96}% Recommend
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[11px] font-medium">
              {stats?.fitSummary ?? 'True to size (94%)'}
            </span>
          </div>
        </div>

        {/* Middle: 5-Star Distribution Bars */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-2.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats?.starCounts?.[star] || 0;
            const denom = Math.max(1, totalReviews || 1);
            const pct = totalReviews > 0 ? Math.round((count / denom) * 100) : star === 5 ? 85 : star === 4 ? 12 : 3;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-8 font-mono font-medium text-stone-700 dark:text-stone-300 flex items-center gap-0.5">
                  {star} <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                </span>
                <div className="flex-1 h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      star >= 4
                        ? 'bg-emerald-600 dark:bg-emerald-500'
                        : star === 3
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-[11px] text-stone-500 dark:text-stone-400">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Customer Photos Preview */}
        <div className="lg:col-span-3 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              Customer Photos ({allCustomerPhotos.length})
            </span>
          </div>
          {allCustomerPhotos.length > 0 ? (
            <div className="grid grid-cols-4 gap-2">
              {allCustomerPhotos.slice(0, 4).map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImage(item)}
                  className="relative aspect-square rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 hover:ring-2 hover:ring-[var(--wg-accent-sage)] transition-all group"
                >
                  <Image
                    src={item.url}
                    alt={`Customer photo ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-500 dark:text-stone-400 italic">
              Be the first to share a photo wearing {productTitle}!
            </p>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <span className="text-xs font-medium text-stone-500 dark:text-stone-400 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" /> Filter:
        </span>
        {[
          { key: 'all', label: `All Reviews (${reviews.length})` },
          { key: 'photos', label: `With Photos (${reviews.filter((r) => r.images?.length > 0).length})` },
          { key: '5star', label: '5 ★ Only' },
          { key: '4star', label: '4 ★ Only' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveFilter(tab.key as any)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors border ${
              activeFilter === tab.key
                ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900 dark:border-stone-100'
                : 'bg-white dark:bg-[#1a1f1b] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-stone-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Review List */}
      {loading ? (
        <div className="py-12 text-center text-sm text-stone-500">Loading verified reviews...</div>
      ) : filteredReviews.length === 0 ? (
        <div className="py-12 text-center bg-stone-50 dark:bg-[#1a1f1b] rounded-3xl border border-stone-200 dark:border-stone-800 space-y-3">
          <p className="text-sm text-stone-700 dark:text-stone-300 font-medium">
            No reviews match the selected filter yet.
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className="text-xs font-semibold text-[var(--wg-accent-sage)] hover:underline"
          >
            Show All Reviews
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReviews.map((rev) => (
            <article
              key={rev.id}
              className="p-6 rounded-3xl bg-white dark:bg-[#1a1f1b] border border-stone-200/90 dark:border-stone-800 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-700 text-white text-xs font-bold font-mono">
                      {rev.rating} <Star className="w-3 h-3 fill-current" />
                    </span>
                    <h4 className="font-serif text-base text-stone-900 dark:text-stone-100 font-medium line-clamp-1">
                      {rev.headline}
                    </h4>
                  </div>
                </div>

                {/* Comment Body */}
                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {rev.comment}
                </p>

                {/* Fit Badge */}
                {rev.fitFeedback && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 text-[11px] font-medium text-stone-700 dark:text-stone-300">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Fit &amp; Feel: {rev.fitFeedback}</span>
                  </div>
                )}

                {/* Customer Uploaded Photos */}
                {rev.images && rev.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {rev.images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxImage({ url: imgUrl, review: rev })}
                        className="relative w-16 h-20 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 hover:ring-2 hover:ring-[var(--wg-accent-sage)] transition-all"
                      >
                        <Image
                          src={imgUrl}
                          alt="Customer product photo"
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Author & Helpful Row */}
              <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-stone-800 dark:text-stone-200">
                    {rev.customerName}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Verified Buyer · {rev.customerCity}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleHelpful(rev.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors ${
                    helpfulVoted[rev.id]
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-stone-900'
                      : 'border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>Helpful ({rev.helpfulCount})</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Customer Photo Lightbox Modal */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative max-w-3xl w-full bg-white dark:bg-[#1a1f1b] rounded-3xl overflow-hidden shadow-2xl border border-stone-200 dark:border-stone-800 grid grid-cols-1 md:grid-cols-2">
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[3/4] bg-stone-100 dark:bg-stone-900">
              <Image
                src={lightboxImage.url}
                alt="Customer review enlarged"
                fill
                className="object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-700 text-white text-xs font-bold font-mono">
                    {lightboxImage.review.rating} <Star className="w-3 h-3 fill-current" />
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Buyer
                  </span>
                </div>
                <h4 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                  {lightboxImage.review.headline}
                </h4>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {lightboxImage.review.comment}
                </p>
              </div>
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-500">
                Reviewed by <strong className="text-stone-900 dark:text-stone-100">{lightboxImage.review.customerName}</strong> ({lightboxImage.review.customerCity})
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Write a Review Modal */}
      {writeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative max-w-lg w-full bg-[#FAF7F2] dark:bg-[#181d19] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-serif text-2xl text-stone-900 dark:text-stone-50">
                  Rate &amp; Review
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 truncate max-w-xs">
                  {productTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWriteModalOpen(false)}
                className="p-2 rounded-full hover:bg-stone-200/70 dark:hover:bg-stone-800 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                  Thank You for Your Review!
                </h4>
                <p className="text-xs text-stone-500">
                  Your review and photos are now published on the product page.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs">
                    {submitError}
                  </div>
                )}

                {/* Star Rating Picker */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-2">
                    Overall Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= (hoverRating || rating)
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-stone-300 dark:text-stone-700'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-medium text-stone-600 dark:text-stone-400">
                      {rating === 5 ? 'Loved It!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Decent' : 'Could Be Better'}
                    </span>
                  </div>
                </div>

                {/* Headline */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Review Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. Stunning pure mulberry silk drape!"
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)]"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Detailed Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the fabric feels, sizing fit, delivery speed, and styling..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)]"
                  />
                </div>

                {/* Fit Feedback & Name/City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Fit &amp; Feel
                    </label>
                    <select
                      value={fitFeedback}
                      onChange={(e) => setFitFeedback(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs"
                    >
                      <option value="True to size">True to size</option>
                      <option value="Flattering loose cut">Flattering loose cut</option>
                      <option value="Runs slightly small">Runs slightly small</option>
                      <option value="Runs slightly large">Runs slightly large</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                      Your City
                    </label>
                    <input
                      type="text"
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      placeholder="e.g. Mumbai, MH"
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aditi Verma"
                    className="w-full px-4 py-2 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs"
                  />
                </div>

                {/* Add Customer Photos */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                    Add Photos (Paste URL or select quick sample)
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="url"
                      value={photoInput}
                      onChange={(e) => setPhotoInput(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#121613] border border-stone-300 dark:border-stone-700 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddPhotoUrl}
                      className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-stone-800 text-xs font-semibold hover:bg-stone-300"
                    >
                      Add
                    </button>
                  </div>

                  {/* Quick Sample Photos for Easy Demo */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-stone-500">Quick attach:</span>
                    {SAMPLE_CUSTOMER_PHOTOS.map((url, i) => {
                      const isPicked = selectedPhotos.includes(url);
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => toggleSamplePhoto(url)}
                          className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 transition-all ${
                            isPicked
                              ? 'border-emerald-600 scale-105'
                              : 'border-stone-300 dark:border-stone-700 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <Image src={url} alt="Sample" fill sizes="40px" className="object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Publishing Review...' : 'Submit Verified Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
