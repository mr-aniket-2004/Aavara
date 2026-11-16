import { useState, useEffect, useCallback } from 'react';

export default function Gallery({ images }) {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const showPrev = useCallback(
    () => setLightboxIdx((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const showNext = useCallback(
    () => setLightboxIdx((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, closeLightbox, showPrev, showNext]);

  if (!images || images.length === 0) {
    return (
      <p className="text-sm text-ink-700/50 italic">
        No photos from this trip yet.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4">
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => setLightboxIdx(i)}
            className="relative overflow-hidden rounded-sm bg-cream-200 focus-visible:outline-2 focus-visible:outline-terracotta-500"
            style={{ aspectRatio: '1' }}
            aria-label={`Open photo ${i + 1} in lightbox`}
          >
            <img
              src={src}
              alt={`Photo ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.05]"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[100] bg-forest-900/90 flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          {/* Close */}
          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 text-cream-50 hover:text-terracotta-400 transition-colors duration-200"
            aria-label="Close lightbox"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Prev */}
          <button
            onClick={(e) => { e.stopPropagation(); showPrev(); }}
            className="absolute left-4 sm:left-8 text-cream-50 hover:text-terracotta-400 transition-colors duration-200"
            aria-label="Previous photo"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Image */}
          <img
            src={images[lightboxIdx]}
            alt={`Photo ${lightboxIdx + 1}`}
            className="max-w-full max-h-[85vh] object-contain rounded-sm"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Next */}
          <button
            onClick={(e) => { e.stopPropagation(); showNext(); }}
            className="absolute right-4 sm:right-8 text-cream-50 hover:text-terracotta-400 transition-colors duration-200"
            aria-label="Next photo"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Counter */}
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-cream-50/70 text-sm tabular-nums">
            {lightboxIdx + 1} / {images.length}
          </span>
        </div>
      )}
    </>
  );
}
