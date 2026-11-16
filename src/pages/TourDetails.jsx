import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { trips } from '../data/changeContent';
import RouteMap from '../components/RouteMap';
import Gallery from '../components/Gallery';
import NotFound from './NotFound';

export default function TourDetails() {
  const { id } = useParams();
  const trip = useMemo(() => trips.find((t) => t.id === id), [id]);

  // Sorted trips for prev/next navigation
  const sortedTrips = useMemo(
    () => [...trips].sort((a, b) => new Date(a.date) - new Date(b.date)),
    []
  );

  const currentIdx = sortedTrips.findIndex((t) => t.id === id);
  const prevTrip = currentIdx > 0 ? sortedTrips[currentIdx - 1] : null;
  const nextTrip =
    currentIdx < sortedTrips.length - 1 ? sortedTrips[currentIdx + 1] : null;

  // Scroll to top on trip change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  if (!trip) return <NotFound />;

  const formattedDate = new Date(trip.date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-cream-50">
      {/* Hero banner */}
      <section className="relative w-full h-[60vh] min-h-[360px] overflow-hidden bg-forest-900">
        {trip.heroImage ? (
          <img
            src={trip.heroImage}
            alt={`${trip.placeName} — ${trip.city}, ${trip.state}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-forest-700" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(21,32,27,0.3) 0%, rgba(21,32,27,0.5) 60%, rgba(21,32,27,0.8) 100%)',
          }}
        />
        <div className="absolute inset-0 flex items-end justify-center pb-12 px-4">
          <div className="text-center max-w-3xl">
            <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.25em] text-cream-100/80 mb-3">
              {trip.city}, {trip.state}, {trip.country}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium text-cream-50">
              {trip.placeName}
            </h1>
            <p className="text-sm text-cream-100/70 mt-3">{formattedDate}</p>
          </div>
        </div>
      </section>

      {/* Back to journey map */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-8">
        <Link
          to="/journey"
          className="inline-flex items-center gap-2 text-sm text-ink-700/70 hover:text-terracotta-500 transition-colors duration-200"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          Back to Journey Map
        </Link>
      </div>

      {/* About the Trip */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <h2 className="font-serif text-2xl md:text-3xl font-medium text-ink-900 mb-8">
          About the Trip
        </h2>
        <div className="space-y-5">
          {trip.about && trip.about.length > 0 ? (
            trip.about.map((para, i) => (
              <p key={i} className="text-base md:text-lg leading-[1.7] text-ink-700">
                {para}
              </p>
            ))
          ) : (
            <p className="text-sm text-ink-700/50 italic">
              The story for this trip is coming soon.
            </p>
          )}
        </div>

        {/* Highlights */}
        {trip.highlights && trip.highlights.length > 0 && (
          <div className="mt-10">
            <h3 className="font-serif text-lg md:text-xl font-medium text-ink-900 mb-4">
              Highlights
            </h3>
            <ul className="space-y-2.5">
              {trip.highlights.map((h, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-base text-ink-700"
                >
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-terracotta-500 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Travel Route */}
      {trip.route && trip.route.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-ink-900 mb-2">
            Travel Route
          </h2>
          <p className="text-sm text-ink-700/60 mb-6">
            {trip.route.length} {trip.route.length === 1 ? 'stop' : 'stops'} along the way
          </p>
          <RouteMap route={trip.route} />

          
        </section>
      )}

      {/* Gallery */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <h2 className="font-serif text-2xl md:text-3xl font-medium text-ink-900 mb-6">
          Gallery
        </h2>
        <Gallery images={trip.gallery} />
      </section>

      {/* Prev / Next navigation */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="border-t border-cream-200 pt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {prevTrip ? (
            <Link
              to={`/journey/${prevTrip.id}`}
              className="group flex items-center gap-4"
            >
              <svg
                className="text-ink-700/40 group-hover:text-terracotta-500 transition-colors duration-200 flex-shrink-0"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <div>
                <p className="text-xs text-ink-700/50 uppercase tracking-wide">
                  Previous trip
                </p>
                <p className="font-serif text-lg text-ink-900 group-hover:text-terracotta-500 transition-colors duration-200">
                  {prevTrip.placeName}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextTrip ? (
            <Link
              to={`/journey/${nextTrip.id}`}
              className="group flex items-center justify-end gap-4 text-right"
            >
              <div>
                <p className="text-xs text-ink-700/50 uppercase tracking-wide">
                  Next trip
                </p>
                <p className="font-serif text-lg text-ink-900 group-hover:text-terracotta-500 transition-colors duration-200">
                  {nextTrip.placeName}
                </p>
              </div>
              <svg
                className="text-ink-700/40 group-hover:text-terracotta-500 transition-colors duration-200 flex-shrink-0"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </section>
    </div>
  );
}
