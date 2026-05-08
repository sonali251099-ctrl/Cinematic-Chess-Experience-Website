import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PARTNERS = [
  {
    name: 'Chess.com',
    role: 'Strategic Partner',
    description: "The world's largest chess platform. Magnus is the ambassador and strategic advisor.",
    icon: '♟',
    tier: 'platinum',
  },
  {
    name: 'Unibet',
    role: 'Official Sponsor',
    description: 'Long-time partner of Magnus, supporting his journey at the highest level.',
    icon: '♞',
    tier: 'gold',
  },
  {
    name: 'Arctic Securities',
    role: 'Financial Partner',
    description: "Norway's leading investment bank, backing Magnus's business ventures.",
    icon: '♜',
    tier: 'gold',
  },
  {
    name: 'Sbanken',
    role: 'Banking Partner',
    description: 'Norwegian digital bank and official financial services partner.',
    icon: '♝',
    tier: 'silver',
  },
  {
    name: 'Komplett',
    role: 'Technology Partner',
    description: "Scandinavia's largest tech retailer, powering Magnus's digital infrastructure.",
    icon: '♛',
    tier: 'silver',
  },
  {
    name: 'Nordic Semi.',
    role: 'Innovation Partner',
    description: 'Silicon innovation partner supporting cutting-edge chess technology.',
    icon: '♚',
    tier: 'silver',
  },
];

const TIER_COLORS: Record<string, { border: string; badge: string; glow: string }> = {
  platinum: { border: 'rgba(200,169,107,0.55)', badge: '#C8A96B', glow: 'rgba(200,169,107,0.2)' },
  gold:     { border: 'rgba(200,169,107,0.3)',  badge: '#A07840', glow: 'rgba(200,169,107,0.1)' },
  silver:   { border: 'rgba(200,169,107,0.15)', badge: '#7A7060', glow: 'rgba(200,169,107,0.05)' },
};

export function PartnersSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.partners-header-el',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: '.partners-header', start: 'top 82%', once: true } }
      );
      gsap.fromTo('.partner-card',
        { y: 50, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, stagger: 0.08, duration: 0.65, ease: 'power3.out',
          scrollTrigger: { trigger: '.partners-grid', start: 'top 80%', once: true } }
      );
      // Marquee-style partner logos bottom row
      gsap.fromTo('.partner-marquee',
        { opacity: 0 },
        { opacity: 1, duration: 0.8,
          scrollTrigger: { trigger: '.partner-marquee', start: 'top 88%', once: true } }
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="partners"
      aria-labelledby="partners-heading"
      style={{
        background: 'linear-gradient(180deg, #040408 0%, #020204 100%)',
        padding: '80px 0 100px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background grid */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 79px, rgba(200,169,107,0.015) 80px), repeating-linear-gradient(90deg, transparent, transparent 79px, rgba(200,169,107,0.015) 80px)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 48px', position: 'relative', zIndex: 1 }}>

        {/* ── Header ── */}
        <div className="partners-header" style={{ marginBottom: 64 }}>
          <p className="partners-header-el" aria-hidden="true" style={{ fontFamily: 'Source Sans 3', fontSize: 10, letterSpacing: 6, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 14, opacity: 0 }}>
            Trusted By
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <h2
              id="partners-heading"
              className="partners-header-el"
              style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(32px, 4.5vw, 58px)', fontWeight: 800, color: '#F5F1E8', letterSpacing: -1, margin: 0, opacity: 0 }}
            >
              PARTNERS &amp; SPONSORS
            </h2>
            <div className="partners-header-el" style={{ display: 'flex', gap: 12, opacity: 0 }}>
              {['Platinum', 'Gold', 'Silver'].map((tier, i) => (
                <span key={tier} style={{
                  fontFamily: 'Source Sans 3', fontSize: 10, letterSpacing: 2,
                  color: i === 0 ? '#C8A96B' : i === 1 ? '#A07840' : '#7A7060',
                  textTransform: 'uppercase',
                  borderWidth: 1, borderStyle: 'solid',
                  borderColor: i === 0 ? 'rgba(200,169,107,0.4)' : i === 1 ? 'rgba(160,120,64,0.3)' : 'rgba(122,112,96,0.2)',
                  borderRadius: 3, padding: '4px 10px',
                }}>
                  {tier}
                </span>
              ))}
            </div>
          </div>
          <div className="partners-header-el" style={{ height: 1, background: 'linear-gradient(90deg, #C8A96B, rgba(200,169,107,0.15) 50%, transparent)', marginTop: 28, opacity: 0 }} />
        </div>

        {/* ── Partner cards ── */}
        <div
          className="partners-grid"
          role="list"
          aria-label="Sponsors and partners"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
            marginBottom: 72,
          }}
        >
          {PARTNERS.map((p, i) => {
            const tier = TIER_COLORS[p.tier];
            return (
              <PartnerCard key={p.name} partner={p} tier={tier} index={i} />
            );
          })}
        </div>

        {/* ── Scrolling marquee strip ── */}
        <div className="partner-marquee" style={{ overflow: 'hidden', opacity: 0 }}>
          <div style={{ borderTop: '1px solid rgba(200,169,107,0.08)', borderBottom: '1px solid rgba(200,169,107,0.08)', padding: '20px 0', position: 'relative' }}>
            {/* Fade edges */}
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 120, background: 'linear-gradient(90deg, #040408, transparent)', zIndex: 2, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 120, background: 'linear-gradient(270deg, #040408, transparent)', zIndex: 2, pointerEvents: 'none' }} />
            <div style={{ display: 'flex', animation: 'marquee-scroll 28s linear infinite', width: 'max-content', alignItems: 'center' }}>
              {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((p, i) => (
                <div key={`marquee-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 64, whiteSpace: 'nowrap' }}>
                  <span aria-hidden="true" style={{ fontSize: 20, color: 'rgba(200,169,107,0.3)' }}>{p.icon}</span>
                  <span style={{ fontFamily: 'Cinzel, serif', fontSize: 13, letterSpacing: 3, color: 'rgba(200,169,107,0.25)', textTransform: 'uppercase' }}>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ marginTop: 60, textAlign: 'center' }}>
          <p style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic', color: '#7A7060', fontSize: 17, marginBottom: 24 }}>
            Interested in partnering with Magnus?
          </p>
          <a
            href="#contact"
            aria-label="Contact us about partnership opportunities"
            onClick={e => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              fontFamily: 'Cinzel, serif', fontSize: 11, letterSpacing: 3,
              color: '#C8A96B', textTransform: 'uppercase', textDecoration: 'none',
              borderWidth: 1, borderStyle: 'solid', borderColor: 'rgba(200,169,107,0.3)',
              borderRadius: 3, padding: '14px 36px',
              transition: 'all 0.3s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(200,169,107,0.08)'; (e.currentTarget as HTMLElement).style.borderColor = '#C8A96B'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(200,169,107,0.3)'; }}
          >
            ♔ Get In Touch
          </a>
        </div>
      </div>

      <style>{`
        @keyframes marquee-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-33.333%); }
        }
      `}</style>
    </section>
  );
}

function PartnerCard({
  partner,
  tier,
  index,
}: {
  partner: typeof PARTNERS[0];
  tier: typeof TIER_COLORS[string];
  index: number;
}) {
  const [hov, setHov] = useState(false);

  return (
    <article
      role="listitem"
      className="partner-card"
      aria-label={`${partner.name} — ${partner.role}`}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'rgba(8,8,12,0.85)',
        borderWidth: 1, borderStyle: 'solid',
        borderColor: hov ? tier.border : 'rgba(200,169,107,0.08)',
        borderRadius: 8, padding: 24,
        transition: 'all 0.3s',
        transform: hov ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hov ? `0 16px 48px rgba(0,0,0,0.4), 0 0 20px ${tier.glow}` : '0 4px 16px rgba(0,0,0,0.3)',
        opacity: 0,
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Tier indicator stripe */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 2, height: '100%', background: `linear-gradient(to bottom, ${tier.badge}, transparent)` }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 8,
          background: `${tier.badge}10`,
          border: `1px solid ${tier.badge}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, color: tier.badge,
          transition: 'background 0.3s',
        }} aria-hidden="true">
          {partner.icon}
        </div>
        <span style={{
          fontFamily: 'Source Sans 3', fontSize: 9, letterSpacing: 2,
          color: tier.badge, textTransform: 'uppercase',
          borderWidth: 1, borderStyle: 'solid', borderColor: `${tier.badge}30`,
          borderRadius: 2, padding: '3px 8px',
          background: `${tier.badge}0a`,
        }}>
          {partner.tier}
        </span>
      </div>

      <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 16, fontWeight: 700, color: '#F5F1E8', margin: '0 0 4px' }}>
        {partner.name}
      </h3>
      <p style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: tier.badge, margin: '0 0 12px', letterSpacing: 1, textTransform: 'uppercase' }}>
        {partner.role}
      </p>
      <p style={{ fontFamily: 'Source Sans 3', fontSize: 13, color: '#7A7060', margin: 0, lineHeight: 1.6 }}>
        {partner.description}
      </p>
    </article>
  );
}
