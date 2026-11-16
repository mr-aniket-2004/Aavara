import { Link } from 'react-router-dom';
import { useRef } from 'react';
import useScrollReveal from '../hooks/useScrollReveal';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
}

export default function TravelCard({ trip, index, side }) {
  const [ref, visible] = useScrollReveal();
  const innerRef = useRef(null);
  const { year, month, day } = parseDate(trip.date);
  const teaser = trip.about[0]
    ? trip.about[0].split('.')[0] + '.'
    : '';

  const isLeft = side === 'left';

  return (
    <div
      ref={ref}
      className={`relative flex items-center ${isLeft ? 'justify-start' : 'justify-end'}`}
    >
      <div
        className={`group relative ${isLeft ? 'mr-auto' : 'ml-auto'}`}
        style={{ width: 'min(100%, 360px)' }}
      >
        <Link
          to={`/journey/${trip.id}`}
          className="block rounded-lg focus-visible:outline-2 focus-visible:outline-terracotta-500 focus-visible:outline-offset-4"
          aria-label={`Read the story: ${trip.placeName}, ${trip.city}, ${trip.state}, ${trip.country}`}
        >
          {/* Arch photo with terracotta outline behind */}
          <div className="relative">
            {/* Terracotta outline offset behind */}
            <div
              className="absolute inset-0 arch-frame border-2 border-terracotta-400 transition-transform duration-300 group-hover:translate-x-[6px] group-hover:translate-y-[6px] group-focus-visible:translate-x-[6px] group-focus-visible:translate-y-[6px]"
              aria-hidden="true"
            />

            {/* Photo container with clip-path reveal */}
            <div
              ref={innerRef}
              className="relative arch-frame grain-overlay bg-cream-200 overflow-hidden"
              style={{
                aspectRatio: '4 / 5',
                clipPath: visible
                  ? 'inset(0 0 0 0)'
                  : 'inset(0 0 100% 0)',
                transition: 'clip-path 700ms ease-out',
              }}
            >
              <img
                src={trip.cardImage}
                alt={`${trip.placeName} — ${trip.city}, ${trip.state}`}
                className="w-full h-full  transition-transform duration-500 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                style={{
                  filter: 'sepia(0.12) saturate(1.05) brightness(0.98)',
                }}
                loading="lazy"
              />

              {/* "Read the story" label */}
              <div
                className="absolute inset-x-0 bottom-0 bg-forest-900/75 text-cream-50 text-sm font-medium py-3 px-4 flex items-center justify-center gap-2 opacity-0 translate-y-full group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300 ease-out"
              >
                Read the story →
              </div>
            </div>

            {/* Date stamp badge */}
            <div
              className="absolute -top-2 arch-frame bg-cream-50 border-2 border-terracotta-500 shadow-sm flex flex-col items-center justify-center transition-transform duration-300 ease-out group-hover:-rotate-[2deg] group-focus-visible:-rotate-[2deg]"
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                [isLeft ? 'right' : 'left']: '-12px',
                transform: 'rotate(-8deg)',
                top: '-8px',
              }}
              aria-hidden="true"
            >
              <span className="text-[10px] font-bold leading-none text-terracotta-600 uppercase">
                {MONTHS[month - 1]}
              </span>
              <span className="text-lg font-bold leading-none text-terracotta-600">
                {day}
              </span>
              <span className="text-[8px] leading-none text-terracotta-600/70 mt-0.5">
                {year}
              </span>
            </div>
          </div>

          {/* Text below photo */}
          <div
            className="mt-5 space-y-1.5"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(12px)',
              transition: 'opacity 500ms ease-out 150ms, transform 500ms ease-out 150ms',
            }}
          >
            <h3 className="font-serif text-xl md:text-2xl font-medium text-ink-900">
              <span className="name-underline group-hover:bg-size-full group-focus-visible:bg-size-full">
                {trip.placeName}
              </span>
            </h3>
            <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-ink-700/60">
              {trip.city}, {trip.state}, {trip.country}
            </p>
            <p className="text-sm text-ink-700/80 leading-snug line-clamp-2">
              {teaser}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
