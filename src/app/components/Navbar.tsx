import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import gsap from 'gsap';

const NAV_ITEMS = [
  { label: 'Play', href: '#play' },
  { label: 'Legacy', href: '#legacy' },
  { label: 'Openings', href: '#openings' },
  { label: 'Beyond Chess', href: '#beyond' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const underlineRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);

      // Active section detection
      const sections = ['play', 'legacy', 'openings', 'beyond', 'gallery', 'contact'];
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 200) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuRef.current) return;
    if (mobileOpen) {
      gsap.fromTo(mobileMenuRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
      );
      gsap.fromTo('.mobile-nav-item',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, stagger: 0.07, duration: 0.5, ease: 'power3.out', delay: 0.1 }
      );
    }
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <>
      <nav
        ref={navRef}
        role="navigation"
        aria-label="Main navigation"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          padding: '0 48px',
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          background: scrolled
            ? 'rgba(5, 5, 5, 0.85)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled
            ? '1px solid rgba(200, 169, 107, 0.2)'
            : '1px solid transparent',
        }}
      >
        {/* Logo */}
        <a
          href="#"
          aria-label="Magnus Carlsen – back to top"
          onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          style={{
            fontFamily: 'Cinzel, serif',
            fontSize: '18px',
            fontWeight: 700,
            color: '#C8A96B',
            letterSpacing: '4px',
            textDecoration: 'none',
            textTransform: 'uppercase',
          }}
        >
          ♔ Magnus
        </a>

        {/* Desktop Menu */}
        <div role="menubar" aria-label="Site sections" style={{ display: 'flex', gap: '36px', alignItems: 'center' }} className="hidden md:flex">
          {NAV_ITEMS.map(item => {
            const id = item.href.replace('#', '');
            const isActive = activeSection === id;
            return (
              <button
                key={item.label}
                role="menuitem"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.href)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: 'Source Sans 3, sans-serif',
                  fontSize: '13px',
                  fontWeight: 500,
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  color: isActive ? '#C8A96B' : '#F5F1E8',
                  opacity: isActive ? 1 : 0.7,
                  transition: 'color 0.3s, opacity 0.3s',
                  position: 'relative',
                  padding: '4px 0',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget;
                  el.style.color = '#C8A96B';
                  el.style.opacity = '1';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget;
                  if (!isActive) {
                    el.style.color = '#F5F1E8';
                    el.style.opacity = '0.7';
                  }
                }}
              >
                {item.label}
                {isActive && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: -2, left: 0, right: 0,
                      height: 1,
                      background: 'linear-gradient(90deg, transparent, #C8A96B, transparent)',
                    }}
                  />
                )}
              </button>
            );
          })}
          <button
            onClick={() => handleNavClick('#play')}
            aria-label="Play chess against Magnus"
            style={{
              background: 'linear-gradient(135deg, #C8A96B, #E9C98A)',
              border: 'none',
              borderRadius: '4px',
              padding: '10px 24px',
              cursor: 'pointer',
              fontFamily: 'Cinzel, serif',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: '#050505',
              transition: 'all 0.3s',
            }}
            onMouseEnter={e => {
              gsap.to(e.currentTarget, { scale: 1.05, duration: 0.2 });
            }}
            onMouseLeave={e => {
              gsap.to(e.currentTarget, { scale: 1, duration: 0.2 });
            }}
          >
            Play Now
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#C8A96B',
            padding: 8,
          }}
        >
          {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </nav>

      {/* Mobile Full-screen Menu */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          ref={mobileMenuRef}
          role="dialog"
          aria-label="Mobile navigation menu"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(5, 5, 5, 0.98)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 49px, rgba(200,169,107,0.03) 50px), repeating-linear-gradient(90deg, transparent, transparent 49px, rgba(200,169,107,0.03) 50px)',
            backgroundSize: '50px 50px',
            pointerEvents: 'none',
          }} />
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.label}
              className="mobile-nav-item"
              role="menuitem"
              aria-label={`Navigate to ${item.label} section`}
              onClick={() => handleNavClick(item.href)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Cinzel, serif',
                fontSize: '32px',
                fontWeight: 600,
                letterSpacing: '6px',
                textTransform: 'uppercase',
                color: '#F5F1E8',
                padding: '16px 32px',
                transition: 'color 0.3s',
                opacity: 0,
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#C8A96B'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#F5F1E8'; }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}