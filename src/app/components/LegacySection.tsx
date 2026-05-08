import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import magnusTrophyImg from '../../imports/image-1.png';
import magnusMovieImg from '../../imports/image-2.png';

gsap.registerPlugin(ScrollTrigger);

const MILESTONES = [
  { year: '2004', age: '13', title: 'Grandmaster',   description: 'Becomes a Grandmaster at age 13, the third youngest in history',                     icon: '♞', shape: '▲', color: '#C8A96B' },
  { year: '2010', age: '19', title: 'World #1',       description: 'Reaches World #1 ranking and begins his unbroken reign at the top',                   icon: '♔', shape: '●', color: '#E9C98A' },
  { year: '2013', age: '22', title: '1st World Title', description: 'Defeats Viswanathan Anand in Chennai to claim his first World Championship',         icon: '♛', shape: '■', color: '#C8A96B' },
  { year: '2014', age: '23', title: 'Peak 2882',      description: 'Achieves the highest ever classical chess rating: 2882 FIDE ELO',                     icon: '★', shape: '★', color: '#FFD700' },
  { year: '2016', age: '25', title: 'Magnus Film',    description: 'Documentary "Magnus" released, bringing his story to the world stage',                icon: '▶', shape: '◆', color: '#C8A96B' },
  { year: '2019', age: '28', title: '5th Title',      description: 'Retains World Championship for the 5th time, cementing his legacy',                   icon: '♛', shape: '●', color: '#E9C98A' },
  { year: '2022', age: '31', title: 'Chess.com Era',  description: 'Becomes strategic advisor and face of Chess.com, revolutionizing online chess',       icon: '♟', shape: '▲', color: '#C8A96B' },
];

const STATS = [
  { value: 2882, suffix: '',  label: 'Peak Rating',     prefix: '' },
  { value: 5,    suffix: '×', label: 'World Champion',  prefix: '' },
  { value: 13,   suffix: '',  label: 'GM Age',          prefix: '' },
  { value: 125,  suffix: '+', label: 'Months at #1',    prefix: '' },
];

export function LegacySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {

      // Title
      gsap.fromTo('.legacy-title-line',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.15, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '.legacy-title', start: 'top 82%', once: true } }
      );

      // Stats count-up
      STATS.forEach((stat, i) => {
        const el = document.querySelector(`.stat-value-${i}`);
        if (!el) return;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: stat.value, duration: 2, ease: 'power2.out', delay: i * 0.15,
          onUpdate: () => { el.textContent = stat.prefix + Math.floor(counter.val) + stat.suffix; },
          scrollTrigger: { trigger: '.stats-row', start: 'top 80%', once: true },
        });
      });

      // Side-by-side images
      gsap.fromTo('.legacy-photo-pair',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '.legacy-photo-pair', start: 'top 80%', once: true } }
      );
      gsap.fromTo('.legacy-photo-left',
        { x: -40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out',
          scrollTrigger: { trigger: '.legacy-photo-pair', start: 'top 80%', once: true } }
      );
      gsap.fromTo('.legacy-photo-right',
        { x: 40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, delay: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: '.legacy-photo-pair', start: 'top 80%', once: true } }
      );

      // Milestone cards
      gsap.fromTo('.milestone-card',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: '.milestones-grid', start: 'top 78%', once: true } }
      );

    }, sectionRef.current);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="legacy"
      aria-labelledby="legacy-heading"
      style={{
        background: 'linear-gradient(180deg, #040408 0%, #050505 100%)',
        padding: '110px 0 100px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative background piece */}
      <div aria-hidden="true" style={{
        position: 'absolute', top: '10%', right: '-5%',
        fontSize: 400, color: 'rgba(200,169,107,0.012)', fontFamily: 'serif',
        lineHeight: 1, pointerEvents: 'none', userSelect: 'none', zIndex: 0,
      }}>♔</div>

      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 48px', position: 'relative', zIndex: 1 }}>

        {/* ── Section Header ── */}
        <div className="legacy-title" style={{ marginBottom: 64 }}>
          <p className="legacy-title-line" aria-hidden="true" style={{ fontFamily: 'Source Sans 3', fontSize: 11, letterSpacing: 5, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 12, opacity: 0 }}>
            The Journey
          </p>
          <h2
            id="legacy-heading"
            className="legacy-title-line"
            style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 800, color: '#F5F1E8', letterSpacing: -1, margin: 0, lineHeight: 1, opacity: 0 }}
          >
            A LIVING{' '}
            <span style={{ background: 'linear-gradient(135deg, #C8A96B, #E9C98A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              LEGEND
            </span>
          </h2>
        </div>

        {/* ── Stats Row ── */}
        <div
          className="stats-row"
          role="list"
          aria-label="Career statistics"
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 1, marginBottom: 72, background: 'rgba(200,169,107,0.08)',
            border: '1px solid rgba(200,169,107,0.15)', borderRadius: 8, overflow: 'hidden',
          }}
        >
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              role="listitem"
              style={{
                padding: '32px 24px', textAlign: 'center',
                background: 'rgba(5,5,5,0.6)', backdropFilter: 'blur(10px)',
                borderRight: i < STATS.length - 1 ? '1px solid rgba(200,169,107,0.08)' : 'none',
                transition: 'background 0.3s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(200,169,107,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(5,5,5,0.6)'; }}
            >
              <div
                className={`stat-value-${i}`}
                aria-label={`${stat.value}${stat.suffix} ${stat.label}`}
                style={{ fontFamily: 'Cinzel', fontSize: 'clamp(28px, 3.5vw, 52px)', fontWeight: 900, color: '#C8A96B', lineHeight: 1 }}
              >
                {stat.prefix}{stat.value}{stat.suffix}
              </div>
              <div style={{ fontFamily: 'Source Sans 3', fontSize: 11, letterSpacing: 2, color: '#9A9080', textTransform: 'uppercase', marginTop: 8 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Side-by-side images ── */}
        <div
          className="legacy-photo-pair"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginBottom: 72,
          }}
        >
          <figure
            className="legacy-photo-left"
            style={{ margin: 0, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(200,169,107,0.2)', position: 'relative', opacity: 0 }}
          >
            <img
              src={magnusTrophyImg}
              alt="Magnus Carlsen lifting the World Championship trophy"
              style={{ width: '100%', display: 'block', filter: 'contrast(1.05) brightness(0.95)' }}
            />
            <figcaption style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'linear-gradient(to top, rgba(2,2,2,0.85) 0%, transparent 100%)',
              padding: '28px 20px 16px',
              fontFamily: 'Cinzel, serif', fontSize: 11, letterSpacing: 3,
              color: '#C8A96B', textTransform: 'uppercase',
            }}>
              World Champion 2019
            </figcaption>
          </figure>

          <figure
            className="legacy-photo-right"
            style={{ margin: 0, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(200,169,107,0.15)', position: 'relative', opacity: 0 }}
          >
            <img
              src={magnusMovieImg}
              alt="Still from the Magnus Carlsen documentary film"
              style={{ width: '100%', display: 'block', filter: 'contrast(1.05) brightness(0.9)' }}
            />
            <figcaption style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'linear-gradient(to top, rgba(2,2,2,0.85) 0%, transparent 100%)',
              padding: '28px 20px 16px',
              fontFamily: 'Cinzel, serif', fontSize: 11, letterSpacing: 3,
              color: '#C8A96B', textTransform: 'uppercase',
            }}>
              Magnus — The Documentary
            </figcaption>
          </figure>
        </div>

        {/* ── Milestone timeline grid ── */}
        <div
          className="milestones-grid"
          role="list"
          aria-label="Career milestones timeline"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, marginBottom: 80 }}
        >
          {MILESTONES.map((m, i) => (
            <article
              key={m.year}
              role="listitem"
              className="milestone-card"
              aria-label={`${m.year}: ${m.title} — Age ${m.age}`}
              style={{
                background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(10px)',
                border: '1px solid rgba(200,169,107,0.12)', borderRadius: 8, padding: 24,
                position: 'relative', overflow: 'hidden', transition: 'all 0.3s',
                cursor: 'default', opacity: 0,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(200,169,107,0.4)';
                e.currentTarget.style.boxShadow = '0 0 30px rgba(200,169,107,0.08)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(200,169,107,0.12)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Accent line */}
              <div aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: 3, height: '100%', background: `linear-gradient(180deg, ${m.color}, transparent)` }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: 'Cinzel', fontSize: 22, fontWeight: 800, color: m.color, lineHeight: 1 }}>{m.year}</div>
                  <div style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: '#7A7060', letterSpacing: 1, marginTop: 2 }}>Age {m.age}</div>
                </div>
                {/* Shape + icon combo — accessible for color-blind: shape conveys info */}
                <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: 0.7 }}>
                  <span style={{ fontSize: 18, lineHeight: 1 }}>{m.icon}</span>
                  <span style={{ fontSize: 9, color: m.color }}>{m.shape}</span>
                </div>
              </div>

              <h3 style={{ fontFamily: 'Playfair Display', fontSize: 18, fontWeight: 700, color: '#F5F1E8', margin: '0 0 8px' }}>
                {m.title}
              </h3>
              <p style={{ fontFamily: 'Source Sans 3', fontSize: 14, color: '#9A9080', margin: 0, lineHeight: 1.6 }}>
                {m.description}
              </p>
            </article>
          ))}
        </div>

        {/* ── Pull quote ── */}
        <blockquote
          style={{
            textAlign: 'center',
            margin: 0,
            padding: '60px 48px',
            background: 'rgba(200,169,107,0.03)',
            border: '1px solid rgba(200,169,107,0.1)',
            borderRadius: 8,
          }}
        >
          <p style={{ fontFamily: 'Playfair Display', fontSize: 'clamp(18px, 2.5vw, 26px)', fontStyle: 'italic', color: '#F5F1E8', lineHeight: 1.7, maxWidth: 700, margin: '0 auto 20px' }}>
            "I don't think I've ever played a game that I can call truly perfect. There's always something you missed."
          </p>
          <cite style={{ fontFamily: 'Cinzel', fontSize: 12, letterSpacing: 3, color: '#C8A96B', textTransform: 'uppercase', fontStyle: 'normal' }}>
            — Magnus Carlsen, World Chess Champion
          </cite>
        </blockquote>

      </div>
    </section>
  );
}
