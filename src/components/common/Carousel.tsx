'use client';

import type { ReactNode } from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CarouselSlideItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface CarouselProps {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  headerAction?: ReactNode;
  disclosure?: string;
  slides: CarouselSlideItem[];
  slideClassName?: string;
}

export function Carousel({
  title,
  subtitle,
  badge,
  headerAction,
  disclosure,
  slides,
  slideClassName = 'basis-[85%] sm:basis-[48%] lg:basis-[calc((100%-2rem)/3)]',
}: CarouselProps) {
  const headingId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const total = slides.length;

  const syncActiveFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;

    const currentLeft = track.scrollLeft;
    let closestIndex = 0;
    let smallestDistance = Number.POSITIVE_INFINITY;

    children.forEach((child, idx) => {
      const distance = Math.abs(child.offsetLeft - track.offsetLeft - currentLeft);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        closestIndex = idx;
      }
    });

    setActiveIndex(closestIndex);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncActiveFromScroll);
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [syncActiveFromScroll]);

  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const track = trackRef.current;
      if (!track || total === 0) return;

      const wrappedIndex = ((targetIdx % total) + total) % total;
      const targetEl = track.children.item(wrappedIndex) as HTMLElement | null;
      if (!targetEl) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      track.scrollTo({
        left: targetEl.offsetLeft - track.offsetLeft,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });

      setActiveIndex(wrappedIndex);
      const slideLabel = slides[wrappedIndex]?.label ?? `Item ${wrappedIndex + 1}`;
      setAnnouncement(`Showing ${wrappedIndex + 1} of ${total}: ${slideLabel}`);
    },
    [slides, total],
  );

  if (total === 0) {
    return null;
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-labelledby={headingId}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={headingId} className="text-lg font-bold tracking-tight text-ink sm:text-xl">
              {title}
            </h2>
            {badge}
          </div>
          {subtitle ? (
            <p className="mt-1 text-xs text-ink-secondary sm:text-sm">{subtitle}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {headerAction}
          {total > 1 ? (
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label={`${title} controls`}
            >
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                aria-label={`Previous ${title} slide`}
                style={{ touchAction: 'manipulation' }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-control bg-card text-ink shadow-2xs transition-colors hover:border-ember/50 hover:bg-subtle"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                aria-label={`Next ${title} slide`}
                style={{ touchAction: 'manipulation' }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-control bg-card text-ink shadow-2xs transition-colors hover:border-ember/50 hover:bg-subtle"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div ref={trackRef} className="navik-carousel-track pb-1">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${idx + 1} of ${total}: ${slide.label}`}
            className={`navik-carousel-slide shrink-0 ${slideClassName}`}
          >
            {slide.content}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {total > 1 ? (
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={`${title} slide markers`}
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1} of ${total}`}
                  aria-current={isActive ? 'true' : undefined}
                  style={{ touchAction: 'manipulation' }}
                  className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-full p-1 transition-colors hover:bg-raised"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-1.5 rounded-full transition-all duration-150 ${
                      isActive ? 'w-5 bg-ember' : 'w-1.5 bg-ink-muted/35'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        {disclosure ? <p className="text-[11px] text-ink-muted">{disclosure}</p> : null}
      </div>

      <div role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </div>
    </section>
  );
}
