import useScrollReveal from '../hooks/useScrollReveal';
import { aboutContent } from '../data/staticContent';

export default function AboutMe() {
  const [ref, visible] = useScrollReveal();
  const { manifesto } = aboutContent;

  return (
    <section
      id="about"
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''}`}
      style={{ scrollMarginTop: 'var(--navbar-h)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        {/* Top: Photo & Bio */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 md:gap-16 items-center">
          {/* Photo */}
          <div className="md:col-span-2 flex justify-center md:justify-start">
            <div className="relative">
              {/* Terracotta arch outline behind */}
              <div
                className="absolute -inset-2.5 arch-frame border-2 border-terracotta-400/40"
                style={{ transform: 'translate(8px, 8px)' }}
                aria-hidden="true"
              />
              <div
                className="relative arch-frame grain-overlay bg-cream-200"
                style={{ width: '280px', height: '380px' }}
              >
                <img
                  src={aboutContent.photo}
                  alt={aboutContent.photoAlt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Text */}
          <div className="md:col-span-3 space-y-6">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-terracotta-500">
              {aboutContent.heading}
            </p>
            <div className="space-y-4">
              {aboutContent.paragraphs.map((para, i) => (
                <p
                  key={i}
                  className="text-base md:text-lg leading-[1.65] text-ink-700"
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom: The Road Manifesto */}
        {manifesto && (
          <div className="mt-20 md:mt-28 border-t border-ink-100/15 pt-16">
            {/* Superhead & Headline */}
            <div className="max-w-2xl mb-12">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta-500 block mb-2">
                {manifesto.superhead}
              </span>
              <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-ink-900">
                {manifesto.headline}
              </h3>
            </div>

            {/* 3 Pillars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12">
              {manifesto.pillars.map((pillar) => (
                <div
                  key={pillar.number}
                  className="p-6 rounded-2xl border border-ink-100/20 bg-cream-100/40 hover:border-terracotta-400/50 transition-all duration-300"
                >
                  <span className="font-mono text-xs font-bold text-terracotta-500 block mb-3 tracking-wider">
                    {pillar.number}
                  </span>
                  <h4 className="text-lg font-semibold text-ink-900 mb-2">
                    {pillar.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-ink-700">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Anchor Quote */}
            <blockquote className="border-l-2 border-terracotta-500 pl-6 py-2 italic text-ink-700 text-base md:text-lg">
              "{manifesto.quote}"
            </blockquote>
          </div>
        )}
      </div>
    </section>
  );
}