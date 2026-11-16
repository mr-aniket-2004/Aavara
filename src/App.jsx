import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import JourneyMap from './pages/JourneyMap';
import TourDetails from './pages/TourDetails';
import Places from './pages/Places';
import NotFound from './pages/NotFound';
import Scrapbook from './pages/Scrapbook';
import { Scale } from 'lucide-react';

function ScrollToHash() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      // Small delay to let the page render
      const t = setTimeout(() => {
        const el = document.querySelector(location.hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return () => clearTimeout(t);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return null;
}

function AboutRedirect() {
  return <Navigate to="/#about" replace />;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToHash />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<AboutRedirect />} />
            <Route path="/journey" element={<JourneyMap />} />
            <Route path="/journey/:id" element={<TourDetails />} />
            <Route path="/places" element={<Places />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/scrapbook" element={<Scrapbook/>}/>
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}
