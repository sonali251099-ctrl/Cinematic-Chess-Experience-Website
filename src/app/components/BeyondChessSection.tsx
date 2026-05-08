import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Trophy, Zap, BookOpen, Globe, Crown, Users } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const VENTURES = [
  {
    id: 'champions-tour',
    icon: <Trophy size={24} aria-hidden="true" />,
    label: 'Founded 2021',
    title: 'Champions Chess Tour',
    subtitle: 'Online Chess Series',
    description:
      'Magnus co-founded the Champions Chess Tour — a premier online rapid chess series bringing the world\'s elite players to global audiences. Prize pools exceeding $1.5M annually with millions of viewers worldwide.',
    stat: { value: '$1.5M+', label: 'Annual Prize Pool' },
    accent: '#C8A96B',
    pattern: '♔ ♕ ♖ ♗ ♘ ♙',
    link: '#',
  },
  {
    id: 'play-magnus',
    icon: <Zap size={24} aria-hidden="true" />,
    label: 'Play Magnus Group',
    title: 'Play Magnus',
    subtitle: 'Chess App & Platform',
    description:
      'The Play Magnus app lets users challenge AI versions of Magnus at every age — from 8 years old to World Champion. Over 10 million downloads. Acquired by Chess.com for $83M in 2022.',
    stat: { value: '10M+', label: 'App Downloads' },
    accent: '#E9C98A',
    pattern: '♟ ♟ ♟ ♟ ♟ ♟',
    link: '#',
  },
  {
    id: 'chess24',
    icon: <Globe size={24} aria-hidden="true" />,
    label: 'Media & Broadcasting',
    title: 'Chess24',
    subtitle: 'Chess Media Platform',
    description:
      'As a key shareholder in Chess24, Magnus helped build one of the world\'s foremost chess media platforms — live tournament coverage, video lessons, and the biggest chess library in the world.',
    stat: { value: '24/7', label: 'Live Coverage' },
    accent: '#C8A96B',
    pattern: '♞ ♜ ♝ ♛ ♚ ♝',
    link: '#',
  },
  {
    id: 'academy',
    icon: <BookOpen size={24} aria-hidden="true" />,
    label: 'Education',
    title: 'Magnus Chess Academy',
    subtitle: 'Online Learning Platform',
    description:
      'Magnus\'s chess academy offers structured courses for all levels — from beginners learning the basics to advanced players studying grandmaster techniques. Taught by Magnus himself.',
    stat: { value: '500K+', label: 'Students Enrolled' },
    accent: '#D4AF37',
    pattern: '♙ ♙ ♙ ♙ ♙ ♙',
    link: '#',
  },
  {
    id: 'offerspill',
    icon: <Crown size={24} aria-hidden="true" />,
    label: 'Club & Community',
    title: 'Offerspill Chess Club',
    subtitle: "Norway's Premier Club",
    description:
      'Magnus founded Offerspill Chess Club in Norway, assembling a roster of world-class grandmasters. The club became a powerhouse in European team chess, fostering the next generation of Norwegian talent.',
    stat: { value: '#1', label: 'Norwegian Club' },
    accent: '#E9C98A',
    pattern: '♖ ♘ ♗ ♔ ♗ ♘',
    link: '#',
  },
  {
    id: 'chesscom',
    icon: <Users size={24} aria-hidden="true" />,
    label: 'Strategic Partnership',
    title: 'Chess.com',
    subtitle: 'Global Chess Network',
    description:
      'As a key face and strategic advisor of Chess.com — the world\'s largest chess platform with 100M+ members — Magnus has been instrumental in bringing chess to a new generation of players worldwide.',
    stat: { value: '100M+', label: 'Chess.com Members' },
    accent: '#C8A96B',
    pattern: '♛ ♚ ♛ ♚ ♛ ♚',
    link: '#',
  },
];

function VentureCard({ v, index }: { v: typeof VENTURES[0]; index: number }) {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  return (
    <article
      ref={cardRef}
      className={`beyond-card bc-${index}`}
      aria-label={`${v.title} — ${v.subtitle}`}
      onMouseEnter={() => {
        setHovered(true);
        if (cardRef.current) {
          gsap.to(cardRef.current, { y: -8, duration: 0.35, ease: 'power2.out' });
          gsap.to(cardRef.current.querySelector('.bc-pattern'), { opacity: 0.12, duration: 0.4 });
          gsap.to(cardRef.current.querySelector('.bc-stat'), { scale: 1.04, duration: 0.3, ease: 'back.out(2)' });
        }
      }}
      onMouseLeave={() => {
        setHovered(false);
        if (cardRef.current) {
          gsap.to(cardRef.current, { y: 0, duration: 0.4, ease: 'power2.out' });
          gsap.to(cardRef.current.querySelector('.bc-pattern'), { opacity: 0.04, duration: 0.35 });
          gsap.to(cardRef.current.querySelector('.bc-stat'), { scale: 1, duration: 0.3 });
        }
      }}
      style={{
        background: 'rgba(8,8,12,0.9)',
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: hovered ? v.accent : 'rgba(200,169,107,0.1)',
        borderRadius: 10,
        padding: 0,
        overflow: 'hidden',
        position: 'relative',
        transition: 'border-color 0.35s',
        boxShadow: hovered ? `0 20px 60px rgba(0,0,0,0.5), 0 0 30px ${v.accent}18` : '0 4px 20px rgba(0,0,0,0.4)',
        opacity: 0,
        cursor: 'default',
      }}
    >
      {/* Accent top bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${v.accent}, transparent)` }} />

      {/* Background chess pattern */}
      <div
        className="bc-pattern"
        aria-hidden="true"
        style={{
          position: 'absolute', top: 16, right: 20,
          fontFamily: 'serif', fontSize: 48, color: v.accent,
          letterSpacing: 8, opacity: 0.04,
          pointerEvents: 'none', lineHeight: 1.5, userSelect: 'none',
          transition: 'none',
        }}
      >
        {v.pattern}
      </div>

      <div style={{ padding: '28px 28px 24px' }}>
        {/* Label */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          marginBottom: 20,
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 8,
            background: `${v.accent}15`,
            border: `1px solid ${v.accent}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: v.accent, flexShrink: 0,
            transition: 'background 0.3s',
          }}>
            {v.icon}
          </div>
          <span style={{ fontFamily: 'Source Sans 3, sans-serif', fontSize: 10, letterSpacing: 3, color: 'rgba(200,169,107,0.5)', textTransform: 'uppercase' }}>
            {v.label}
          </span>
        </div>

        {/* Title */}
        <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, fontWeight: 700, color: '#F5F1E8', margin: '0 0 4px', lineHeight: 1.2 }}>
          {v.title}
        </h3>
        <p style={{ fontFamily: 'Source Sans 3, sans-serif', fontSize: 12, color: v.accent, letterSpacing: 1, margin: '0 0 16px', textTransform: 'uppercase' }}>
          {v.subtitle}
        </p>

        {/* Description */}
        <p style={{ fontFamily: 'Source Sans 3, sans-serif', fontSize: 14, color: '#9A9080', margin: '0 0 24px', lineHeight: 1.7 }}>
          {v.description}
        </p>

        {/* Stat + link row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(200,169,107,0.08)', paddingTop: 16 }}>
          <div className="bc-stat" style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontFamily: 'Cinzel, serif', fontSize: 24, fontWeight: 900, color: v.accent, lineHeight: 1 }}>{v.stat.value}</span>
            <span style={{ fontFamily: 'Source Sans 3', fontSize: 10, letterSpacing: 2, color: 'rgba(200,169,107,0.4)', textTransform: 'uppercase', marginTop: 4 }}>{v.stat.label}</span>
          </div>
          <a
            href={v.link}
            aria-label={`Learn more about ${v.title}`}
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontFamily: 'Cinzel, serif', fontSize: 10, letterSpacing: 2,
              color: hovered ? v.accent : 'rgba(200,169,107,0.4)',
              textTransform: 'uppercase', textDecoration: 'none',
              transition: 'color 0.3s',
            }}
          >
            Learn More <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function BeyondChessSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.beyond-header-line',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.12, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: '.beyond-header', start: 'top 82%', once: true } }
      );
      gsap.fromTo('.beyond-card',
        { y: 70, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, stagger: 0.09, duration: 0.75, ease: 'power3.out',
          scrollTrigger: { trigger: '.beyond-grid', start: 'top 78%', once: true } }
      );
      gsap.fromTo('.beyond-timeline-dot',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, stagger: 0.15, duration: 0.5, ease: 'back.out(2)',
          scrollTrigger: { trigger: '.beyond-timeline', start: 'top 82%', once: true } }
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="beyond"
      aria-labelledby="beyond-heading"
      style={{
        background: 'linear-gradient(180deg, #050505 0%, #040408 60%, #050505 100%)',
        padding: '120px 0 100px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background elements */}
      <div aria-hidden="true" style={{
        position: 'absolute', top: '5%', left: '-8%',
        fontSize: 500, color: 'rgba(200,169,107,0.012)',
        fontFamily: 'serif', lineHeight: 1,
        pointerEvents: 'none', userSelect: 'none', zIndex: 0,
      }}>♕</div>
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle at 80% 60%, rgba(200,169,107,0.03) 0%, transparent 50%)',
      }} />

      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 48px', position: 'relative', zIndex: 1 }}>

        {/* ── Header ── */}
        <div className="beyond-header" style={{ marginBottom: 80 }}>
          <p className="beyond-header-line" aria-hidden="true" style={{ fontFamily: 'Source Sans 3', fontSize: 10, letterSpacing: 6, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 16, opacity: 0 }}>
            The Empire
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2
                id="beyond-heading"
                className="beyond-header-line"
                style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(38px, 5.5vw, 72px)', fontWeight: 800, color: '#F5F1E8', letterSpacing: -1, margin: 0, lineHeight: 0.95, opacity: 0 }}
              >
                BEYOND CHESS
              </h2>
              <p
                className="beyond-header-line"
                style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic', color: '#9A9080', marginTop: 14, marginBottom: 0, fontSize: 18, opacity: 0 }}
              >
                A visionary building the future of chess — and beyond
              </p>
            </div>
            <div aria-hidden="true" style={{ fontFamily: 'Cinzel, serif', fontSize: 64, fontWeight: 900, color: 'rgba(200,169,107,0.06)', lineHeight: 1 }}>
              06
            </div>
          </div>
          <div className="beyond-header-line" style={{ height: 1, background: 'linear-gradient(90deg, #C8A96B, rgba(200,169,107,0.2) 50%, transparent)', marginTop: 28, opacity: 0 }} />
        </div>

        {/* ── Timeline strip ── */}
        <div
          className="beyond-timeline"
          aria-label="Career timeline"
          style={{
            display: 'flex', alignItems: 'center', gap: 0,
            marginBottom: 72, overflowX: 'auto',
            paddingBottom: 8,
          }}
        >
          {[
            { year: '2009', event: 'World #1' },
            { year: '2013', event: '1st Title' },
            { year: '2015', event: 'Play Magnus App' },
            { year: '2019', event: '5th Title' },
            { year: '2021', event: 'Chess Tour Founded' },
            { year: '2022', event: '$83M Acquisition' },
          ].map((item, i, arr) => (
            <div key={item.year} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 90, textAlign: 'center' }}>
                <div
                  className="beyond-timeline-dot"
                  style={{
                    width: 10, height: 10, borderRadius: '50%',
                    background: '#C8A96B',
                    boxShadow: '0 0 12px rgba(200,169,107,0.5)',
                  }}
                />
                <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, fontWeight: 700, color: '#C8A96B' }}>{item.year}</div>
                <div style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: '#7A7060', letterSpacing: 0.5 }}>{item.event}</div>
              </div>
              {i < arr.length - 1 && (
                <div style={{ flex: 1, height: 1, minWidth: 32, background: 'linear-gradient(90deg, rgba(200,169,107,0.4), rgba(200,169,107,0.1))', marginBottom: 30 }} />
              )}
            </div>
          ))}
        </div>

        {/* ── Venture grid ── */}
        <div
          className="beyond-grid"
          role="list"
          aria-label="Magnus Carlsen's ventures and partnerships"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: 20,
          }}
        >
          {VENTURES.map((v, i) => (
            <div key={v.id} role="listitem">
              <VentureCard v={v} index={i} />
            </div>
          ))}
        </div>

        {/* ── Pull stat ── */}
        <div style={{
          marginTop: 80, textAlign: 'center',
          padding: '60px 24px',
          background: 'rgba(200,169,107,0.025)',
          border: '1px solid rgba(200,169,107,0.08)',
          borderRadius: 8,
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(32px, 6vw, 100px)', flexWrap: 'wrap' }}>
            {[
              { v: '$83M', l: 'Play Magnus Valuation' },
              { v: '100M+', l: 'Chess.com Members' },
              { v: '10M+', l: 'App Downloads' },
              { v: '6', l: 'Active Ventures' },
            ].map((s, i, arr) => (
              <div key={s.l} style={{ textAlign: 'center', position: 'relative' }}>
                {i > 0 && (
                  <div style={{ position: 'absolute', left: 'clamp(-40px,-5vw,-24px)', top: '50%', transform: 'translateY(-50%)', width: 1, height: 40, background: 'rgba(200,169,107,0.15)' }} />
                )}
                <div style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(24px, 3.5vw, 40px)', fontWeight: 900, color: '#C8A96B' }}>{s.v}</div>
                <div style={{ fontFamily: 'Source Sans 3', fontSize: 11, letterSpacing: 2, color: '#7A7060', textTransform: 'uppercase', marginTop: 6 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
