import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { trips as rawTrips } from '../data/changeContent';
import TravelCard from '../components/TravelCard';

function sortByDate(arr, oldestFirst) {
  return [...arr].sort((a, b) =>
    oldestFirst
      ? new Date(a.date) - new Date(b.date)
      : new Date(b.date) - new Date(a.date)
  );
}

function formatDateRange(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function JourneyMap() {
  const [oldestFirst, setOldestFirst] = useState(false);
  const [cardPositions, setCardPositions] = useState([]);
  const [pathProgress, setPathProgress] = useState(0);
  const [activeDot, setActiveDot] = useState(0);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const sortedTrips = useMemo(() => sortByDate(rawTrips, oldestFirst), [oldestFirst]);
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const pathRef = useRef(null);
  const svgRef = useRef(null);

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Stagger header reveal
  useEffect(() => {
    const t = setTimeout(() => setHeaderVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Measure card positions relative to container
  const measurePositions = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const positions = cardRefs.current.map((el) => {
      if (!el) return { x: 0, y: 0, h: 0 };
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left - containerRect.left + rect.width / 2,
        y: rect.top - containerRect.top + rect.height / 2,
        h: rect.height,
      };
    });
    setCardPositions(positions);
  }, []);

  useEffect(() => {
    measurePositions();
    window.addEventListener('resize', measurePositions);
    return () => window.removeEventListener('resize', measurePositions);
  }, [measurePositions, sortedTrips, isMobile]);

  // Scroll-linked path drawing
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) {
      setPathProgress(1);
      return;
    }

    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const viewportH = window.innerHeight;
        const totalScrollable = rect.height - viewportH * 0.5;
        const scrolled = viewportH * 0.5 - rect.top;
        const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));
        setPathProgress(progress);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [cardPositions, isMobile]);

  // Track active card for dot highlighting
  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const center = window.innerHeight / 2;
        let closest = 0;
        let closestDist = Infinity;
        cardRefs.current.forEach((el, i) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const elCenter = rect.top + rect.height / 2;
          const dist = Math.abs(elCenter - center);
          if (dist < closestDist) {
            closestDist = dist;
            closest = i;
          }
        });
        setActiveDot(closest);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [sortedTrips]);

  // Build SVG path from card positions
  const pathData = useMemo(() => {
    if (cardPositions.length < 2 || isMobile) return '';
    const pts = cardPositions;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midY = (prev.y + curr.y) / 2;
      const cp1x = prev.x;
      const cp1y = midY;
      const cp2x = curr.x;
      const cp2y = midY;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [cardPositions, isMobile]);

  // Measure path length for stroke-dashoffset
  const [pathLength, setPathLength] = useState(0);
  useEffect(() => {
    if (pathRef.current && pathData) {
      setPathLength(pathRef.current.getTotalLength());
    }
  }, [pathData]);

  const dashOffset = pathLength ? pathLength * (1 - pathProgress) : 0;

  // Marker position at the drawn end
  const markerPos = useMemo(() => {
    if (!pathRef.current || !pathLength || !pathData) return null;
    const clamped = Math.min(pathProgress * pathLength, pathLength - 1);
    try {
      return pathRef.current.getPointAtLength(clamped);
    } catch {
      return null;
    }
  }, [pathProgress, pathLength, pathData]);

  const scrollToCard = (idx) => {
    const el = cardRefs.current[idx];
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const count = sortedTrips.length;
  const placeWord = count === 1 ? 'place' : 'places';

  return (
    <div className="bg-cream-50 min-h-screen">
      {/* Header */}
      <div className="pt-28 md:pt-32 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center space-y-4">
          <p
            className={`stagger-item ${headerVisible ? 'is-visible' : ''} text-xs font-medium uppercase tracking-[0.25em] text-terracotta-500`}
            style={{ transitionDelay: '0ms' }}
          >
            Journey Map
          </p>
          <h1
            className={`stagger-item ${headerVisible ? 'is-visible' : ''} font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-ink-900`}
            style={{ transitionDelay: '100ms' }}
          >
            Every trip so far, oldest first.
          </h1>
          <p
            className={`stagger-item ${headerVisible ? 'is-visible' : ''} text-sm text-ink-700/70`}
            style={{ transitionDelay: '200ms' }}
          >
            {count} {placeWord} and counting
          </p>

          {/* Sort toggle */}
          <div
            className={`stagger-item ${headerVisible ? 'is-visible' : ''} flex items-center justify-center gap-3 pt-2`}
            style={{ transitionDelay: '300ms' }}
          >
            <span className="text-xs text-ink-700/50">Order:</span>
            <button
              onClick={() => setOldestFirst(true)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors duration-200 ${
                oldestFirst
                  ? 'bg-terracotta-500 text-cream-50'
                  : 'bg-cream-200 text-ink-700 hover:bg-cream-100'
              }`}
            >
              Oldest first
            </button>
            <button
              onClick={() => setOldestFirst(false)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors duration-200 ${
                !oldestFirst
                  ? 'bg-terracotta-500 text-cream-50'
                  : 'bg-cream-200 text-ink-700 hover:bg-cream-100'
              }`}
            >
              Newest first
            </button>
          </div>
        </div>
      </div>

      {/* Cards + SVG path container */}
      <div
        ref={containerRef}
        className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20"
      >
        {/* Desktop SVG path (absolute overlay) */}
        {!isMobile && cardPositions.length > 0 && (
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 0 }}
            aria-hidden="true"
          >
            {/* Soft thick line underneath */}
            {pathData && (
              <path
                d={pathData}
                fill="none"
                stroke="#EDE3D0"
                strokeWidth="6"
                strokeLinecap="round"
              />
            )}
            {/* Terracotta dashed line on top (drawn with scroll) */}
            {pathData && (
              <path
                ref={pathRef}
                d={pathData}
                fill="none"
                stroke="#C26A4A"
                strokeWidth="2.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
                style={{
                  strokeDashoffset: dashOffset,
                  transition: 'none',
                }}
              />
            )}
            {/* Marker at drawn end */}
            {markerPos && (
              <circle
                cx={markerPos.x}
                cy={markerPos.y}
                r="6"
                fill="#C26A4A"
                stroke="#FBF7EF"
                strokeWidth="2"
              />
            )}
            {/* Number badges at each card node */}
            {cardPositions.map((pos, i) => {
              const nodeProgress =
                pathLength > 0
                  ? Math.min(1, (pathProgress * pathLength) / (getPointLengthAt(pos, cardPositions, pathRef.current)))
                  : 0;
              const filled = isNodeFilled(i, cardPositions, pathLength, pathProgress);
              return (
                <g key={i}>
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="22"
                    fill={filled ? '#B0593A' : '#FBF7EF'}
                    stroke="#B0593A"
                    strokeWidth="2"
                    className="transition-fill duration-300"
                  />
                  <text
                    x={pos.x}
                    y={pos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={filled ? '#FBF7EF' : '#B0593A'}
                    fontSize="13"
                    fontWeight="600"
                    fontFamily="'DM Sans', sans-serif"
                    className="transition-fill duration-300"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Mobile vertical line */}
        {isMobile && (
          <div
            className="absolute left-5 top-0 bottom-0 w-0.5 bg-cream-200"
            aria-hidden="true"
          >
            <div
              className="w-full bg-terracotta-400 transition-none"
              style={{ height: `${pathProgress * 100}%` }}
            />
          </div>
        )}

        {/* Cards */}
        <div className="relative space-y-20 md:space-y-24" style={{ zIndex: 1 }}>
          {sortedTrips.map((trip, i) => (
            <div
              key={trip.id}
              ref={(el) => (cardRefs.current[i] = el)}
              className="relative"
            >
              {/* Mobile number badge */}
              {isMobile && (
                <div
                  className="absolute left-5 top-1 -translate-x-1/2 z-10"
                  aria-hidden="true"
                >
                  <div
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors duration-300 ${
                      activeDot >= i
                        ? 'bg-terracotta-500 border-terracotta-500 text-cream-50'
                        : 'bg-cream-50 border-terracotta-500 text-terracotta-500'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                </div>
              )}
              <div className={isMobile ? 'pl-16' : ''}>
                <TravelCard
                  trip={trip}
                  index={i}
                  side={i % 2 === 0 ? 'left' : 'right'}
                />
              </div>
            </div>
          ))}
        </div>

        {/* End line */}
        <p
          className="text-center font-serif text-lg md:text-xl italic text-ink-700/50 pt-16"
          style={{ opacity: pathProgress > 0.85 ? 1 : 0.5, transition: 'opacity 400ms ease-out' }}
        >
          More roads coming soon.
        </p>
      </div>

      {/* Sticky progress dots (desktop only) */}
      {!isMobile && (
        <div className="fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col gap-3">
          {sortedTrips.map((trip, i) => (
            <button
              key={trip.id}
              onClick={() => scrollToCard(i)}
              className="group flex items-center gap-2"
              aria-label={`Scroll to ${trip.placeName}`}
            >
              <span
                className={`text-[10px] font-medium tabular-nums transition-colors duration-200 ${
                  activeDot === i ? 'text-terracotta-500' : 'text-ink-700/30'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                  activeDot === i
                    ? 'bg-terracotta-500 scale-125'
                    : 'bg-ink-700/20 group-hover:bg-terracotta-400/50'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Helper: get the path length at a given card position
function getPointLengthAt(pos, allPos, pathEl) {
  if (!pathEl || !pathEl.getTotalLength) return 0;
  const total = pathEl.getTotalLength();
  // Approximate by sampling
  let bestLen = 0;
  let bestDist = Infinity;
  for (let l = 0; l <= total; l += total / 200) {
    const p = pathEl.getPointAtLength(l);
    const d = Math.hypot(p.x - pos.x, p.y - pos.y);
    if (d < bestDist) {
      bestDist = d;
      bestLen = l;
    }
  }
  return bestLen;
}

// Helper: determine if a node should be filled
function isNodeFilled(i, cardPositions, pathLength, pathProgress) {
  if (pathLength <= 0) return false;
  const drawnLength = pathProgress * pathLength;
  // Sample the path to find length at node i
  const pathEl = document.querySelector('svg path[stroke="#C26A4A"]');
  if (!pathEl) return false;
  const pos = cardPositions[i];
  if (!pos) return false;
  let bestLen = 0;
  let bestDist = Infinity;
  for (let l = 0; l <= pathLength; l += pathLength / 200) {
    const p = pathEl.getPointAtLength(l);
    const d = Math.hypot(p.x - pos.x, p.y - pos.y);
    if (d < bestDist) {
      bestDist = d;
      bestLen = l;
    }
  }
  return drawnLength >= bestLen;
}
