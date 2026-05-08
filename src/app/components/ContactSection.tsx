import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Twitter, Instagram, Youtube, ExternalLink } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const SOCIAL_LINKS = [
  { icon: <Twitter size={18} />, label: 'Twitter', handle: '@MagnusCarlsen', href: '#' },
  { icon: <Instagram size={18} />, label: 'Instagram', handle: '@magnus_carlsen', href: '#' },
  { icon: <Youtube size={18} />, label: 'YouTube', handle: 'Magnus Carlsen', href: '#' },
  { icon: <ExternalLink size={18} />, label: 'Chess.com', handle: 'Magnus', href: '#' },
];

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact-content > *', {
        y: 40, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' },
      });
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      style={{
        background: 'linear-gradient(180deg, #040408 0%, #050505 60%, #0a0806 100%)',
        padding: '120px 0 60px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background chess queen */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        fontSize: 600, color: 'rgba(200,169,107,0.012)', fontFamily: 'serif',
        lineHeight: 0.8, pointerEvents: 'none', userSelect: 'none',
      }}>♛</div>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 48px', position: 'relative', zIndex: 1 }}>
        {/* Main CTA */}
        <div className="contact-content" style={{ textAlign: 'center', marginBottom: 80 }}>
          <p aria-hidden="true" style={{ fontFamily: 'Source Sans 3', fontSize: 11, letterSpacing: 5, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 20 }}>
            Enter the Arena
          </p>
          <h2 id="contact-heading" style={{ fontFamily: 'Cinzel', fontSize: 'clamp(36px, 7vw, 90px)', fontWeight: 900, color: '#F5F1E8', letterSpacing: -2, margin: '0 0 20px', lineHeight: 0.95 }}>
            READY TO<br />
            <span style={{ background: 'linear-gradient(135deg, #C8A96B, #E9C98A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>CHALLENGE</span><br />
            THE KING?
          </h2>
          <p style={{ fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 18, color: '#9A9080', maxWidth: 500, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Every grandmaster started with a single move. Begin your journey today.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => document.getElementById('play')?.scrollIntoView({ behavior: 'smooth' })}
              aria-label="Start playing chess against Magnus AI"
              style={{
                background: 'linear-gradient(135deg, #C8A96B, #E9C98A)',
                border: 'none', borderRadius: 4, padding: '18px 48px', cursor: 'pointer',
                fontFamily: 'Cinzel', fontSize: 13, fontWeight: 700, letterSpacing: 3,
                textTransform: 'uppercase', color: '#050505', transition: 'all 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 50px rgba(200,169,107,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              ♟ Start Playing
            </button>
            <button
              aria-label="Follow Magnus Carlsen on social media"
              style={{
                background: 'transparent',
                border: '1px solid rgba(200,169,107,0.4)',
                borderRadius: 4, padding: '18px 48px', cursor: 'pointer',
                fontFamily: 'Cinzel', fontSize: 12, fontWeight: 600, letterSpacing: 3,
                textTransform: 'uppercase', color: '#C8A96B', transition: 'all 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(200,169,107,0.08)'; e.currentTarget.style.borderColor = '#C8A96B'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(200,169,107,0.4)'; }}
            >
              Follow Magnus
            </button>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(200,169,107,0.3), transparent)', marginBottom: 60 }} />

        {/* Social links */}
        <nav aria-label="Magnus Carlsen social media links" style={{ display: 'flex', justifyContent: 'center', gap: 24, marginBottom: 60, flexWrap: 'wrap' }}>
          {SOCIAL_LINKS.map(link => (
            <a
              key={link.label}
              href={link.href}
              aria-label={`${link.label} — ${link.handle}`}
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 24px',
                background: 'rgba(10,10,15,0.8)',
                border: '1px solid rgba(200,169,107,0.1)',
                borderRadius: 6,
                textDecoration: 'none',
                color: '#9A9080',
                transition: 'all 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(200,169,107,0.4)'; e.currentTarget.style.color = '#C8A96B'; e.currentTarget.style.background = 'rgba(200,169,107,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(200,169,107,0.1)'; e.currentTarget.style.color = '#9A9080'; e.currentTarget.style.background = 'rgba(10,10,15,0.8)'; }}
            >
              <span aria-hidden="true">{link.icon}</span>
              <div>
                <div style={{ fontFamily: 'Cinzel', fontSize: 10, letterSpacing: 1, color: 'inherit', textTransform: 'uppercase' }}>{link.label}</div>
                <div style={{ fontFamily: 'Source Sans 3', fontSize: 12, color: '#7A7060' }}>{link.handle}</div>
              </div>
            </a>
          ))}
        </nav>

        {/* Footer */}
        <footer style={{ textAlign: 'center', paddingTop: 40, borderTop: '1px solid rgba(200,169,107,0.06)' }}>
          <div aria-hidden="true" style={{ fontFamily: 'Cinzel', fontSize: 20, fontWeight: 700, color: '#C8A96B', marginBottom: 12, letterSpacing: 4 }}>
            ♔ MAGNUS
          </div>
          <p style={{ fontFamily: 'Source Sans 3', fontSize: 12, color: '#7A7060', letterSpacing: 1 }}>
            An interactive tribute to the greatest chess player of all time.
          </p>
          <p style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: '#555', marginTop: 8 }}>
            Built with Three.js · GSAP · Chess.js · React
          </p>
        </footer>
      </div>
    </section>
  );
}