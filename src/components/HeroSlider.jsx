import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { heroSlides } from '../data/staticContent';

const SLIDE_DURATION = 6000;
const TRANSITION_MS = 700;

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const touchStartX = useRef(null);
  const rafRef = useRef(null);
  const startTimeRef = useRef(null);
  const navigate = useNavigate();

  const total = heroSlides.length;

  // Auto-advance with rAF-based progress
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || isPaused) return;

    startTimeRef.current = null;

    const tick = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const pct = Math.min(elapsed / SLIDE_DURATION, 1);
      setProgress(pct);

      if (pct >= 1) {
        setCurrent((c) => (c + 1) % total);
        setProgress(0);
        startTimeRef.current = null;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [current, isPaused, total]);

  const goTo = useCallback(
    (idx) => {
      setCurrent(((idx % total) + total) % total);
      setProgress(0);
    },
    [total]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  // Touch swipe
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 50) prev();
    else if (delta < -50) next();
    touchStartX.current = null;
    setIsPaused(false);
  };

  // Keyboard navigation
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  };

  return (
    <section
      id="hero-section"
      className="relative w-full overflow-hidden bg-forest-900"
      style={{ height: 'calc(100vh - var(--navbar-h))', minHeight: '420px' }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onKeyDown={onKeyDown}
      tabIndex={-1}
      role="region"
      aria-label="Featured travel photos and quotes slideshow"
      aria-live="off"
    >
      {/* Slides */}
      <div className="relative w-full h-full">
        {heroSlides.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity"
            style={{
              opacity: i === current ? 1 : 0,
              transitionDuration: `${TRANSITION_MS}ms`,
              transitionTimingFunction: 'ease-in-out',
              pointerEvents: i === current ? 'auto' : 'none',
              zIndex: i === current ? 1 : 0,
            }}
            aria-hidden={i !== current}
          >
            {/* Background image */}
            <img
              src={slide.image}
              alt={slide.type === 'brand' ? 'Aavara travel journal hero' : `Travel backdrop for quote by ${slide.attribution}`}
              className="w-full h-full object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            {/* Dark gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(21,32,27,0.55) 0%, rgba(21,32,27,0.35) 40%, rgba(21,32,27,0.75) 100%)',
              }}
            />

            {/* Slide content */}
            <div className="absolute inset-0 flex items-center justify-center px-6">
              <div className="max-w-3xl text-center">
                {slide.type === 'brand' ? (
                  <div className="space-y-5">
                    <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.25em] text-cream-100/80">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium text-cream-50 leading-[1.15]">
                      {slide.headline}
                    </h1>
                    <p className="text-sm sm:text-base text-cream-100/85 max-w-xl mx-auto leading-relaxed">
                      {slide.subtext}
                    </p>
                    <button
                      onClick={() => navigate('/journey')}
                      className="inline-flex items-center gap-2 mt-2 px-6 py-3 bg-terracotta-500 text-cream-50 text-sm font-medium rounded-sm hover:bg-terracotta-600 transition-colors duration-200"
                    >
                      {slide.cta.label}
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                ) : (
                  <blockquote className="space-y-4">
                    <p className="font-serif text-xl sm:text-2xl md:text-3xl lg:text-4xl italic font-medium text-cream-50 leading-[1.35]">
                      “{slide.quote}”
                    </p>
                    <footer className="text-sm text-cream-100/70 tracking-wide">
                      — {slide.attribution}
                    </footer>
                  </blockquote>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress indicators — bottom left */}
      <div className="absolute bottom-5 left-5 sm:left-8 flex gap-2 z-10">
        {heroSlides.map((_, i) => (
          <div
            key={i}
            className="w-8 h-0.5 bg-cream-50/30 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full bg-cream-50 rounded-full"
              style={{
                width: i < current ? '100%' : i === current ? `${progress * 100}%` : '0%',
                transition: i === current ? 'none' : 'width 200ms ease-out',
              }}
            />
          </div>
        ))}
      </div>

      {/* Prev / Next arrows — bottom right */}
      <div className="absolute bottom-4 right-5 sm:right-8 flex gap-2 z-10">
        <button
          onClick={prev}
          className="w-10 h-10 flex items-center justify-center text-cream-50 bg-forest-900/40 hover:bg-forest-900/60 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-terracotta-400"
          aria-label="Previous slide"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          onClick={next}
          className="w-10 h-10 flex items-center justify-center text-cream-50 bg-forest-900/40 hover:bg-forest-900/60 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-terracotta-400"
          aria-label="Next slide"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
