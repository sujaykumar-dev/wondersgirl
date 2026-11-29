'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { formatINR } from '@/lib/formatters';

interface SearchResultProduct {
  id: string;
  slug: string;
  title: string;
  categoryName: string;
  categorySlug: string;
  priceCents: number;
  imageUrl: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_SEARCHES = ['Silk Robe', 'Cardigan', 'Pure Silk Slip', 'Facial Mist', 'Linen', 'Pillowcase'];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setQuery('');
      setResults([]);
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced search fetch
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success) {
          setResults(data.products || []);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-[var(--wg-border-subtle)] flex items-center gap-3">
          <Search className="w-5 h-5 text-[var(--wg-text-secondary)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dresses, knitwear, pure silk, skincare..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-wider font-semibold text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] px-2 py-1"
          >
            Esc
          </button>
        </div>

        {/* Popular Search Chips */}
        <div className="px-4 sm:px-5 py-3 border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-subtle)]/50 flex items-center gap-2 overflow-x-auto text-xs scrollbar-none">
          <span className="text-[var(--wg-text-muted)] shrink-0 font-medium">Popular:</span>
          {POPULAR_SEARCHES.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className="px-3 py-1 rounded-full bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)] hover:border-[var(--wg-accent-sage)] hover:text-[var(--wg-text-primary)] transition-colors shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-xs text-[var(--wg-text-secondary)]">
              Searching products...
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--wg-text-muted)] block mb-2">
                {query ? `Found ${results.length} matching items` : 'Featured Products'}
              </span>
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-[var(--wg-bg-subtle)] transition-colors group"
                >
                  <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[var(--wg-bg-subtle)] shrink-0 border border-[var(--wg-border-subtle)]">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="60px"
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-400">
                        <Sparkles className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-semibold block">
                      {product.categoryName}
                    </span>
                    <h4 className="font-serif text-sm text-[var(--wg-text-primary)] truncate group-hover:text-[var(--wg-accent-sage)] transition-colors">
                      {product.title}
                    </h4>
                    <span className="text-xs font-semibold text-[var(--wg-text-primary)] font-mono">
                      {formatINR(product.priceCents)}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[var(--wg-text-primary)] group-hover:translate-x-1 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          ) : query ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-[var(--wg-text-primary)] font-medium">
                No products found matching &quot;{query}&quot;
              </p>
              <p className="text-xs text-[var(--wg-text-secondary)]">
                Try searching for pure silk, sweaters, robe, mist, or explore our collections.
              </p>
              <div className="pt-2">
                <Link
                  href="/collections"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--wg-accent-sage)] hover:underline"
                >
                  <span>Browse All Collections</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
