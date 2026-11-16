import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-cream-50 px-4">
      <div className="text-center space-y-6 max-w-md">
        <p className="font-serif text-6xl md:text-7xl font-medium text-terracotta-400">
          404
        </p>
        <h1 className="font-serif text-2xl md:text-3xl font-medium text-ink-900">
          This page took a wrong turn.
        </h1>
        <p className="text-base text-ink-700/70 leading-relaxed">
          The trip you're looking for isn't here — maybe it hasn't happened yet,
          or the link has a typo.
        </p>
        <div className="flex items-center justify-center gap-4 pt-2">
          <Link
            to="/"
            className="text-sm font-medium text-ink-700 hover:text-terracotta-500 transition-colors duration-200"
          >
            Go home
          </Link>
          <span className="text-ink-700/30">|</span>
          <Link
            to="/journey"
            className="text-sm font-medium text-ink-700 hover:text-terracotta-500 transition-colors duration-200"
          >
            Journey Map
          </Link>
        </div>
      </div>
    </div>
  );
}
