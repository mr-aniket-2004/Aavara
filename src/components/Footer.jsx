import { useLocation, useNavigate } from 'react-router-dom';
import { BRAND_NAME, navLinks, socialLinks, footerContent } from '../data/staticContent';
import { icons } from './SocialIcons';

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleAboutClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById('about');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', '/#about');
      }
    } else {
      navigate('/#about');
    }
  };

  const handleHomeClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', '/');
    } else {
      navigate('/');
    }
  };

  const handleBackToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-forest-800 text-cream-100">
      {/* Terracotta accent line */}
      <div className="h-0.5 bg-terracotta-400 w-full" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <p className="font-serif text-2xl font-semibold text-cream-50">
              {BRAND_NAME}
            </p>
            <p className="text-sm text-cream-100/85 leading-relaxed max-w-xs">
              {footerContent.tagline}
            </p>
            <p className="text-xs text-cream-100/60 pt-2">
              {footerContent.madeBy}
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-cream-100/60">
              Explore
            </h3>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={handleHomeClick}
                  className="group flex items-center text-sm text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
                >
                  Home
                  <span className="ml-1 block h-px bg-terracotta-400 w-0 group-hover:w-6 transition-all duration-200" />
                </button>
              </li>
              <li>
                <button
                  onClick={handleAboutClick}
                  className="group flex items-center text-sm text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
                >
                  About Me
                  <span className="ml-1 block h-px bg-terracotta-400 w-0 group-hover:w-6 transition-all duration-200" />
                </button>
              </li>
              <li>
                <a
                  href="/journey"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/journey');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex items-center text-sm text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
                >
                  Journey Map
                  <span className="ml-1 block h-px bg-terracotta-400 w-0 group-hover:w-6 transition-all duration-200" />
                </a>
              </li>
              <li>
                <a
                  href="/places"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/places');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex items-center text-sm text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
                >
                  Footprints
                  <span className="ml-1 block h-px bg-terracotta-400 w-0 group-hover:w-6 transition-all duration-200" />
                </a>
              </li>
              <li>
                <a
                  href="/scrapbook"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/scrapbook');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex items-center text-sm text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
                >
                  Scrapbook
                  <span className="ml-1 block h-px bg-terracotta-400 w-0 group-hover:w-6 transition-all duration-200" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Find me */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-cream-100/60">
              Find me
            </h3>
            <ul className="space-y-1">
              {socialLinks.map((link) => {
                const isEmail = link.url.startsWith('mailto:');
                return (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target={isEmail ? undefined : '_blank'}
                      rel={isEmail ? undefined : 'noopener noreferrer'}
                      aria-label={link.label}
                      className="group flex items-center gap-3 py-2.5 px-1 min-h-[44px] transition-colors duration-200"
                    >
                      <span className="text-cream-100/85 group-hover:text-terracotta-400 transition-colors duration-200">
                        {icons[link.icon]}
                      </span>
                      <span className="text-sm text-cream-100/85 group-hover:text-terracotta-400 group-hover:translate-x-1 transition-all duration-200 inline-flex items-center">
                        {link.label}
                        <span className="ml-2 block h-px bg-terracotta-400 w-0 group-hover:w-5 transition-all duration-200" />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Divider + bottom bar */}
        <div className="mt-12 pt-6 border-t border-cream-100/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-cream-100/60">
            {footerContent.copyright}
          </p>
          <button
            onClick={handleBackToTop}
            className="text-xs text-cream-100/85 hover:text-terracotta-400 transition-colors duration-200"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
