import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { trips as rawTrips } from '../data/changeContent';
import useScrollReveal from '../hooks/useScrollReveal';

const CATEGORIES = [
  { id: 'all', label: 'All Places' },
  { id: 'historical', label: 'Historical/Forts' },
  { id: 'Ashtavinayak', label: 'Ashtavinayak' },
  { id: 'religious', label: 'Spiritual' },
  { id: 'natural', label: 'Natural & Treks' },
  { id: 'casuals', label: 'Casuals & Cafes' },
];

function PlaceCard({ trip, onClick }) {
  const [ref, visible] = useScrollReveal({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      onClick={onClick}
      className={`reveal ${visible ? 'is-visible' : ''} group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-ink-100/20 bg-cream-100/30 hover:border-terracotta-400/50 hover:shadow-lg transition-all duration-300`}
    >
      {/* Card Image */}
      <div className="relative h-64 w-full overflow-hidden bg-cream-200">
        <img
          src={trip.cardImage || trip.heroImage}
          alt={trip.placeName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 right-3 rounded-full bg-cream-50/90 backdrop-blur-sm px-3 py-1 text-[11px] font-medium tracking-wider uppercase text-terracotta-600">
          {trip.category || 'Not Define'}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-500 mb-1">
            {trip.city ? `${trip.city}, ` : ''}{trip.state}
          </p>
          <h3 className="font-serif text-2xl font-medium text-ink-900 group-hover:text-terracotta-500 transition-colors duration-200">
            {trip.placeName}
          </h3>
          <p className="mt-3 text-sm text-ink-700/80 line-clamp-3 leading-relaxed">
            {Array.isArray(trip.about) ? trip.about[0] : trip.about}
          </p>
        </div>

        {/* Footer / Read More Action */}
        <div className="mt-6 flex items-center justify-between border-t border-ink-100/15 pt-4">
          <span className="text-xs text-ink-700/50 font-medium">
            {new Date(trip.date).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </span>
          <span className="text-xs font-semibold text-terracotta-500 group-hover:translate-x-1 transition-transform duration-200 flex items-center gap-1">
            Explore <span>&rarr;</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Places() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const navigate = useNavigate();

  // Filter trips based on selected category
  const filteredTrips = useMemo(() => {
    if (selectedCategory === 'all') return rawTrips;
    return rawTrips.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Header */}
      <div className="pt-28 md:pt-36 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-terracotta-500">
            Footprints & Archive
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-ink-900">
            Places I've Wandered
          </h1>
          <p className="text-sm text-ink-700/70 max-w-xl mx-auto">
            From quiet ghats and temple bells to mountain passes and seaside stops.
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-xs px-4 py-1.5 rounded-full font-medium transition-all duration-200 ${
                  selectedCategory === cat.id
                    ? 'bg-terracotta-500 text-cream-50 shadow-sm'
                    : 'bg-cream-200/80 text-ink-700 hover:bg-cream-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Places */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-28">
        {filteredTrips.length === 0 ? (
          <div className="text-center py-20 space-y-2">
            <p className="font-serif text-lg text-ink-700">
              No destinations logged in this category yet.
            </p>
            <p className="text-xs text-ink-700/50">
              More explorations are in the pipeline.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTrips.map((trip) => (
              <PlaceCard
                key={`${selectedCategory}-${trip.id}`}
                trip={trip}
                onClick={() => navigate(`/journey/${trip.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}