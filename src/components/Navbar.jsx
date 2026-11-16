import { useEffect, useState, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_NAME } from '../data/staticContent';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const menuBtnRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (pathname !== '/') return;
    const hero = document.getElementById('hero-section');
    const about = document.getElementById('about');
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id === 'about' ? 'about' : 'home')),
      { threshold: 0.3, rootMargin: '-64px 0px -40% 0px' }
    );
    if (hero) obs.observe(hero);
    if (about) obs.observe(about);
    return () => obs.disconnect();
  }, [pathname]);

  const handleNav = (target) => {
    setMenuOpen(false);
    if (target === 'home') {
      pathname === '/' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : navigate('/');
    } else if (target === 'about') {
      if (pathname === '/') {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', '/#about');
      } else navigate('/#about');
    }
  };

  const getStyle = (active) =>
    `text-sm font-medium transition-colors duration-200 ${active ? 'text-terracotta-500' : 'text-ink-700 hover:text-terracotta-500'
    }`;

  const navItems = [
    { label: 'Home', action: () => handleNav('home'), active: pathname === '/' && activeSection === 'home' },
    { label: 'About Me', action: () => handleNav('about'), active: pathname === '/' && activeSection === 'about' },
    { label: 'Journey Map', to: '/journey' },
    { label: 'Footprints', to: '/places' },
    { label: 'Scrapbook', to: '/scrapbook' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-cream-50/95 backdrop-blur-sm shadow-sm' : 'bg-transparent'
        }`}
      style={{ height: 'var(--navbar-h)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        <a
          href="/"
          onClick={(e) => { e.preventDefault(); handleNav('home'); }}
          className="font-serif text-xl font-semibold tracking-tight text-ink-900 hover:text-terracotta-500 transition-colors duration-200"
        >
          {BRAND_NAME}
        </a>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <li key={item.label}>
              {item.to ? (
                <NavLink to={item.to} className={({ isActive }) => getStyle(isActive)}>
                  {item.label}
                </NavLink>
              ) : (
                <button onClick={item.action} className={getStyle(item.active)}>
                  {item.label}
                </button>
              )}
            </li>
          ))}
        </ul>

        {/* Mobile Hamburger Toggle */}
        <button
          ref={menuBtnRef}
          className="md:hidden flex flex-col gap-1.5 p-2 -mr-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span className={`block w-5 h-0.5 bg-ink-800 transition-transform duration-200 ${menuOpen ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`block w-5 h-0.5 bg-ink-800 transition-opacity duration-200 ${menuOpen ? 'opacity-0' : 'opacity-100'}`} />
          <span className={`block w-5 h-0.5 bg-ink-800 transition-transform duration-200 ${menuOpen ? '-translate-y-2 -rotate-45' : ''}`} />
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-cream-50 border-t border-cream-200 shadow-md">
          <ul className="px-6 py-4 space-y-3">
            {navItems.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink to={item.to} className={({ isActive }) => `block py-2 ${getStyle(isActive)}`}>
                    {item.label}
                  </NavLink>
                ) : (
                  <button onClick={item.action} className={`block w-full text-left py-2 ${getStyle(item.active)}`}>
                    {item.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}