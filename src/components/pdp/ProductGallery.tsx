'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { ZoomIn, X, ChevronLeft, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react';

interface ProductGalleryProps {
  title: string;
  images: string[];
  badge?: string;
  terroirOrigin?: string;
  activeImageIndex?: number;
  onImageSelect?: (index: number) => void;
}

export function ProductGallery({
  title,
  images,
  badge,
  terroirOrigin,
  activeImageIndex = 0,
  onImageSelect,
}: ProductGalleryProps) {
  const [internalActiveIndex, setInternalActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentIndex = onImageSelect ? activeImageIndex : internalActiveIndex;
  const currentImage = images[currentIndex] || images[0] || '';

  const handleSelectImage = (index: number) => {
    if (onImageSelect) {
      onImageSelect(index);
    } else {
      setInternalActiveIndex(index);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setZoomPos({ x, y });
  };

  const nextImage = () => {
    handleSelectImage((currentIndex + 1) % images.length);
  };

  const prevImage = () => {
    handleSelectImage((currentIndex - 1 + images.length) % images.length);
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4 xl:gap-6">
      {/* Thumbnail Rail */}
      <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto max-h-[640px] scrollbar-none pb-2 lg:pb-0 shrink-0">
        {images.map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSelectImage(idx)}
            className={`relative w-20 h-24 sm:w-22 sm:h-28 rounded-xl overflow-hidden border-2 transition-all duration-200 shrink-0 focus:outline-none ${
              currentIndex === idx
                ? 'border-sage ring-2 ring-sage/30 scale-[1.02]'
                : 'border-stone-200/80 dark:border-stone-800 hover:border-sage/50 opacity-70 hover:opacity-100'
            }`}
            aria-label={`View photo ${idx + 1} of ${title}`}
          >
            <Image
              src={img}
              alt={`${title} thumbnail ${idx + 1}`}
              fill
              sizes="90px"
              className="object-cover"
            />
            {currentIndex === idx && (
              <div className="absolute inset-0 bg-sage/10 pointer-events-none" />
            )}
          </button>
        ))}
      </div>

      {/* Main Image Frame with Hover Zoom */}
      <div className="relative flex-1">
        <div
          ref={containerRef}
          onMouseEnter={() => setIsZoomed(true)}
          onMouseLeave={() => setIsZoomed(false)}
          onMouseMove={handleMouseMove}
          onClick={() => setIsLightboxOpen(true)}
          className="relative w-full aspect-[3/4] sm:aspect-[4/5] rounded-2xl overflow-hidden bg-sand-100 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/80 cursor-crosshair group shadow-sm"
        >
          {/* Main Display Image */}
          <div
            className="w-full h-full relative transition-transform duration-150 ease-out"
            style={
              isZoomed
                ? {
                    transform: 'scale(2.1)',
                    transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  }
                : {
                    transform: 'scale(1)',
                  }
            }
          >
            {currentImage && (
              <Image
                src={currentImage}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover pointer-events-none"
              />
            )}
          </div>

          {/* Badges Overlay */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
            {badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-sage text-white shadow-md backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                {badge}
              </span>
            )}
            {terroirOrigin && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide bg-sand/90 dark:bg-obsidian/90 text-stone-700 dark:text-stone-300 border border-stone-200/50 dark:border-stone-700/50 backdrop-blur-sm">
                <ShieldCheck className="w-3 h-3 text-sage" />
                {terroirOrigin}
              </span>
            )}
          </div>

          {/* Expand & Hint Overlay */}
          <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(true);
              }}
              className="p-2.5 rounded-xl bg-sand/90 dark:bg-obsidian/90 text-stone-700 dark:text-stone-300 hover:text-sage dark:hover:text-sage-light border border-stone-200/60 dark:border-stone-700/60 shadow-md backdrop-blur-md transition-colors"
              aria-label="Expand image in high-definition lightbox"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom hint on initial hover */}
          <div className="absolute bottom-4 left-4 z-10 hidden sm:block opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-black/60 text-white/90 backdrop-blur-sm">
              Roll over to inspect weave · Click to expand
            </span>
          </div>

          {/* Mobile Arrow Controls */}
          {images.length > 1 && (
            <div className="lg:hidden absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="p-2 rounded-full bg-sand/90 dark:bg-obsidian/90 text-stone-800 dark:text-stone-200 shadow-md pointer-events-auto"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="p-2 rounded-full bg-sand/90 dark:bg-obsidian/90 text-stone-800 dark:text-stone-200 shadow-md pointer-events-auto"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-50"
            aria-label="Close high-definition lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative w-full max-w-4xl max-h-[85vh] aspect-[4/5] rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {currentImage && (
              <Image
                src={currentImage}
                alt={title}
                fill
                sizes="95vw"
                className="object-contain"
              />
            )}
          </div>

          {/* Lightbox Nav */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Indicator */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-black/60 text-white/90 text-sm font-medium tracking-wider">
            {currentIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </div>
  );
}
