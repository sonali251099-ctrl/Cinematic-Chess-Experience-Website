import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { AchievementProvider } from './components/AchievementSystem';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CinematicTransform } from './components/CinematicTransform';
import { ChessGame } from './components/ChessGame';
import { LegacySection } from './components/LegacySection';
import { OpeningsSection } from './components/OpeningsSection';
import { BeyondChessSection } from './components/BeyondChessSection';
import { PartnersSection } from './components/PartnersSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    // ── Lenis smooth scroll ──────────────────────────────────────────────
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    lenis.on('scroll', () => ScrollTrigger.update());

    gsap.ticker.add((time: number) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <AchievementProvider>
      {/* Global styles */}
      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html { scroll-behavior: auto; }
        body {
          margin: 0; padding: 0;
          background: #050505;
          color: #F5F1E8;
          font-family: 'Source Sans 3', sans-serif;
          overflow-x: hidden;
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #050505; }
        ::-webkit-scrollbar-thumb { background: rgba(200,169,107,0.3); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(200,169,107,0.6); }
        ::selection { background: rgba(200,169,107,0.3); color: #F5F1E8; }
        h1, h2, h3, h4, h5, h6 { line-height: 1.1; }

        /* ── Skip link ── */
        .skip-link {
          position: absolute; top: -100%; left: 16px; z-index: 9999;
          background: #C8A96B; color: #050505;
          padding: 12px 24px; font-family: 'Cinzel', serif;
          fontSize: 13px; font-weight: 700; letter-spacing: 2px;
          text-decoration: none; border-radius: 4px; transition: top 0.2s;
        }
        .skip-link:focus { top: 16px; }

        /* ── Focus ring — keyboard users only ── */
        :focus-visible {
          outline: 2px solid #C8A96B !important;
          outline-offset: 3px !important;
          border-radius: 3px !important;
        }
        :focus:not(:focus-visible) { outline: none !important; }

        /* ── Game status classes ── */
        .status-check  {
          background: rgba(255,80,80,0.16) !important;
          border: 1px solid rgba(255,80,80,0.5) !important;
        }
        .status-normal {
          background: rgba(200,169,107,0.07) !important;
          border: 1px solid rgba(200,169,107,0.22) !important;
        }

        /* ── Reduce motion ── */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Skip navigation */}
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <Navbar />

      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <CinematicTransform />
        <ChessGame />
        <LegacySection />
        <OpeningsSection />
        <BeyondChessSection />
        <PartnersSection />
        <GallerySection />
        <ContactSection />
      </main>
    </AchievementProvider>
  );
}
