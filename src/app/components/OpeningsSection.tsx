import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Opening {
  name: string;
  eco: string;
  moves: string[];
  description: string;
  magnusNotes: string;
  boardPreview: Array<{ from: [number, number]; to: [number, number]; color: string }>;
}

const OPENINGS: Opening[] = [
  {
    name: 'Sicilian Defense',
    eco: 'B20–B99',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4'],
    description: 'The most popular and combative response to 1.e4, fighting for the center asymmetrically.',
    magnusNotes: 'Rich positions, imbalanced play. Perfect for those who want to play for a win as Black.',
    boardPreview: [
      { from: [4, 6], to: [4, 4], color: '#C8A96B' },
      { from: [2, 1], to: [2, 3], color: '#555' },
      { from: [6, 7], to: [5, 5], color: '#C8A96B' },
    ],
  },
  {
    name: "Queen's Gambit",
    eco: 'D06–D69',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6'],
    description: 'A classical, principled opening offering a pawn to gain central control.',
    magnusNotes: 'Strategically rich. The exchange variation leads to endgames where precision decides.',
    boardPreview: [
      { from: [3, 6], to: [3, 4], color: '#C8A96B' },
      { from: [3, 1], to: [3, 3], color: '#555' },
      { from: [2, 6], to: [2, 4], color: '#C8A96B' },
    ],
  },
  {
    name: 'Ruy Lopez',
    eco: 'C60–C99',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'],
    description: 'One of the oldest and most respected openings, pressuring Black\'s center immediately.',
    magnusNotes: "I've played this hundreds of times. The Berlin Defense is practically a science of its own.",
    boardPreview: [
      { from: [4, 6], to: [4, 4], color: '#C8A96B' },
      { from: [4, 1], to: [4, 3], color: '#555' },
      { from: [6, 7], to: [5, 5], color: '#C8A96B' },
    ],
  },
  {
    name: 'English Opening',
    eco: 'A10–A39',
    moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5'],
    description: 'A flexible, hypermodern approach that controls the center from the flanks.',
    magnusNotes: 'Avoids theory and creates uniquely unbalanced positions. My favorite for surprise factor.',
    boardPreview: [
      { from: [2, 6], to: [2, 4], color: '#C8A96B' },
      { from: [4, 1], to: [4, 3], color: '#555' },
      { from: [1, 7], to: [2, 5], color: '#C8A96B' },
    ],
  },
];

// ── Mini board ────────────────────────────────────────────────────────────────
function MiniChessBoard({ opening, active }: { opening: Opening; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const size = 128, sq = size / 8;

    ctx.clearRect(0, 0, size, size);

    // Board squares
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#2a1e08' : '#0d0d12';
        ctx.fillRect(c * sq, r * sq, sq, sq);
      }
    }

    // Piece dots — white rows 6/7, black rows 0/1
    [6, 7].forEach(r => {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.arc(c * sq + sq / 2, r * sq + sq / 2, sq * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = '#C8A96B';
        ctx.fill();
      }
    });
    [0, 1].forEach(r => {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.arc(c * sq + sq / 2, r * sq + sq / 2, sq * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = '#4a4a6a';
        ctx.fill();
      }
    });

    // Move arrows when active
    if (active) {
      opening.boardPreview.forEach((move, i) => {
        setTimeout(() => {
          const [fc, fr] = move.from, [tc, tr] = move.to;
          const isWhite = move.color === '#C8A96B';
          ctx.strokeStyle = isWhite ? 'rgba(200,169,107,0.85)' : 'rgba(140,140,220,0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(fc * sq + sq / 2, fr * sq + sq / 2);
          ctx.lineTo(tc * sq + sq / 2, tr * sq + sq / 2);
          ctx.stroke();
          // Arrowhead
          const dx = (tc - fc) * sq, dy = (tr - fr) * sq;
          const len = Math.sqrt(dx * dx + dy * dy);
          const nx = dx / len, ny = dy / len;
          ctx.fillStyle = ctx.strokeStyle as string;
          ctx.beginPath();
          ctx.moveTo(tc * sq + sq / 2, tr * sq + sq / 2);
          ctx.lineTo(tc * sq + sq / 2 - nx * 7 - ny * 4, tr * sq + sq / 2 - ny * 7 + nx * 4);
          ctx.lineTo(tc * sq + sq / 2 - nx * 7 + ny * 4, tr * sq + sq / 2 - ny * 7 - nx * 4);
          ctx.closePath();
          ctx.fill();
        }, i * 450);
      });
    }
  }, [active, opening]);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={128}
      aria-hidden="true"
      style={{ borderRadius: 4, border: '1px solid rgba(200,169,107,0.2)', display: 'block', flexShrink: 0 }}
    />
  );
}

// ── OpeningsSection ────────────────────────────────────────────────────────────
export function OpeningsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeOpening, setActiveOpening] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.opening-title-block',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: '.opening-title-block', start: 'top 82%', once: true } }
      );
      gsap.fromTo('.opening-card',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.1, duration: 0.75, ease: 'power3.out',
          scrollTrigger: { trigger: '.openings-grid', start: 'top 78%', once: true } }
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="openings"
      aria-labelledby="openings-heading"
      style={{ background: '#050505', padding: '110px 0 100px', position: 'relative', overflow: 'hidden' }}
    >
      {/* Subtle background pattern */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(200,169,107,0.025) 0%, transparent 55%)',
      }} />

      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 48px' }}>

        {/* ── Header ── */}
        <div className="opening-title-block" style={{ marginBottom: 64, opacity: 0 }}>
          <p aria-hidden="true" style={{ fontFamily: 'Source Sans 3', fontSize: 10, letterSpacing: 5, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 14 }}>
            Strategy
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 id="openings-heading" style={{ fontFamily: 'Cinzel', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, color: '#F5F1E8', letterSpacing: -1, margin: 0 }}>
                SIGNATURE OPENINGS
              </h2>
              <p style={{ fontFamily: 'Playfair Display', fontStyle: 'italic', color: '#9A9080', marginTop: 12, marginBottom: 0, fontSize: 17 }}>
                The systems that defined Magnus's reign
              </p>
            </div>
            <div aria-hidden="true" style={{ fontFamily: 'Cinzel', fontSize: 56, color: 'rgba(200,169,107,0.07)', fontWeight: 900, lineHeight: 1 }}>
              {String(OPENINGS.length).padStart(2, '0')}
            </div>
          </div>
          <div style={{ marginTop: 28, height: 1, background: 'linear-gradient(90deg, #C8A96B, rgba(200,169,107,0.2) 50%, transparent)' }} />
        </div>

        {/* ── Grid ── */}
        <div
          className="openings-grid"
          role="list"
          aria-label="Chess openings"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}
        >
          {OPENINGS.map((opening, i) => {
            const isActive = activeOpening === i;
            return (
              <article
                key={opening.name}
                role="listitem"
                className="opening-card"
                aria-label={`${opening.name}, ECO ${opening.eco}`}
                onMouseEnter={() => setActiveOpening(i)}
                onMouseLeave={() => setActiveOpening(null)}
                onFocus={() => setActiveOpening(i)}
                onBlur={() => setActiveOpening(null)}
                tabIndex={0}
                style={{
                  background: 'rgba(10,10,15,0.9)',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  borderColor: isActive ? 'rgba(200,169,107,0.5)' : 'rgba(200,169,107,0.12)',
                  borderRadius: 10,
                  padding: 24,
                  transition: 'all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  transform: isActive ? 'translateY(-6px)' : 'translateY(0)',
                  boxShadow: isActive ? '0 20px 60px rgba(0,0,0,0.4), 0 0 30px rgba(200,169,107,0.07)' : '0 4px 20px rgba(0,0,0,0.3)',
                  cursor: 'default',
                  opacity: 0,
                  outline: 'none',
                }}
              >
                {/* ECO code + indicator */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#7A7060', letterSpacing: 1 }}>
                    ECO {opening.eco}
                  </span>
                  {/* Shape indicator — visible to color-blind users */}
                  <span
                    aria-hidden="true"
                    style={{
                      fontSize: 12,
                      color: isActive ? '#C8A96B' : '#555',
                      transition: 'color 0.3s, transform 0.3s',
                      display: 'inline-block',
                      transform: isActive ? 'rotate(90deg)' : 'none',
                    }}
                  >
                    ▶
                  </span>
                </div>

                {/* Board + moves */}
                <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'flex-start' }}>
                  <MiniChessBoard opening={opening} active={isActive} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontFamily: 'Cinzel', fontSize: 15, fontWeight: 700, color: '#F5F1E8', margin: '0 0 10px', lineHeight: 1.3 }}>
                      {opening.name}
                    </h3>
                    {/* Move sequence */}
                    <div role="list" aria-label="Opening moves" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {opening.moves.map((move, mi) => (
                        <span
                          key={mi}
                          role="listitem"
                          aria-label={`${mi % 2 === 0 ? 'White' : 'Black'} move ${Math.floor(mi/2)+1}: ${move}`}
                          style={{
                            fontFamily: 'monospace', fontSize: 12,
                            color: mi % 2 === 0 ? '#C8A96B' : '#B8B0A0',
                            background: isActive && mi < 2 ? 'rgba(200,169,107,0.14)' : 'rgba(200,169,107,0.06)',
                            padding: '2px 6px', borderRadius: 3,
                            transition: 'all 0.2s',
                            /* Underline white moves for extra visual cue */
                            textDecoration: mi % 2 === 0 ? 'underline' : 'none',
                            textDecorationColor: 'rgba(200,169,107,0.3)',
                          }}
                        >
                          {mi % 2 === 0 ? `${Math.floor(mi/2)+1}.` : ''}{move}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p style={{ fontFamily: 'Source Sans 3', fontSize: 14, color: '#9A9080', margin: '0 0 14px', lineHeight: 1.65 }}>
                  {opening.description}
                </p>

                {/* Magnus's note */}
                <div style={{
                  background: isActive ? 'rgba(200,169,107,0.08)' : 'rgba(200,169,107,0.04)',
                  borderRadius: 6, padding: '10px 14px',
                  borderLeftWidth: 2,
                  borderLeftStyle: 'solid',
                  borderLeftColor: isActive ? '#C8A96B' : 'rgba(200,169,107,0.35)',
                  borderRightWidth: 0, borderTopWidth: 0, borderBottomWidth: 0,
                  transition: 'all 0.3s',
                  outline: '1px solid rgba(200,169,107,0.08)',
                }}>
                  <div style={{ fontFamily: 'Cinzel', fontSize: 9, letterSpacing: 2, color: '#C8A96B', marginBottom: 6, textTransform: 'uppercase' }}>
                    ♔ Magnus says
                  </div>
                  <p style={{ fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 13, color: '#E8E0D0', margin: 0, lineHeight: 1.65 }}>
                    "{opening.magnusNotes}"
                  </p>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
