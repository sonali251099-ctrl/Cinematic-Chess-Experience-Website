import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import magnusBgImg from '../../imports/image-3.png';

// ── Particle class ──────────────────────────────────────────────────────────
class Particle {
  x: number; y: number; vx: number; vy: number;
  size: number; opacity: number; maxOpacity: number; life: number;
  constructor(w: number, h: number) {
    this.x = Math.random() * w;
    this.y = h + Math.random() * 40;
    this.vx = (Math.random() - 0.5) * 0.5;
    this.vy = -(Math.random() * 0.8 + 0.3);
    this.size = Math.random() * 2 + 0.5;
    this.maxOpacity = Math.random() * 0.6 + 0.1;
    this.opacity = 0;
    this.life = Math.random();
  }
  update(w: number, h: number) {
    this.x += this.vx;
    this.y += this.vy;
    this.life += 0.004;
    if (this.life < 0.2) this.opacity = (this.life / 0.2) * this.maxOpacity;
    else if (this.life > 0.8) this.opacity = ((1 - this.life) / 0.2) * this.maxOpacity;
    else this.opacity = this.maxOpacity;
    if (this.y < -20 || this.life > 1) {
      this.y = h + 20;
      this.x = Math.random() * w;
      this.life = Math.random() * 0.3;
      this.vx = (Math.random() - 0.5) * 0.5;
    }
    if (this.x < 0) this.x = w;
    if (this.x > w) this.x = 0;
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200,169,107,${this.opacity})`;
    ctx.fill();
  }
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ normX: 0, normY: 0 });

  // ── Animated canvas ────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particlesRef.current = Array.from({ length: 200 }, () => new Particle(canvas.width, canvas.height));
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    const animate = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      t += 0.004;

      // Slow-rotating chess grid
      const squareSize = Math.max(W, H) / 10;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(t * 0.018);
      for (let i = -14; i <= 14; i++) {
        for (let j = -14; j <= 14; j++) {
          if ((i + j) % 2 === 0) {
            const alpha = 0.014 + Math.sin(t * 1.2 + i * 0.25 + j * 0.18) * 0.005;
            ctx.fillStyle = `rgba(200,169,107,${alpha})`;
            ctx.fillRect(
              i * squareSize - squareSize / 2,
              j * squareSize - squareSize / 2,
              squareSize, squareSize
            );
          }
        }
      }
      ctx.restore();

      // Fine grid lines
      ctx.strokeStyle = 'rgba(200,169,107,0.03)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 90) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 90) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Horizontal scan lines
      for (let k = 0; k < 3; k++) {
        const scanY = ((t * 55 + k * (H / 3)) % (H + 120)) - 60;
        const g = ctx.createLinearGradient(0, scanY, 0, scanY + 90);
        g.addColorStop(0, 'rgba(200,169,107,0)');
        g.addColorStop(0.5, `rgba(200,169,107,${0.025 - k * 0.006})`);
        g.addColorStop(1, 'rgba(200,169,107,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, scanY, W, 90);
      }

      // Particles
      particlesRef.current.forEach(p => { p.update(W, H); p.draw(ctx); });

      // Pulsing ring at center
      const cx = W / 2 + mouseRef.current.normX * 20;
      const cy = H / 2 + mouseRef.current.normY * 12;
      for (let r = 0; r < 3; r++) {
        const radius = 80 + r * 120 + (Math.sin(t * 1.5 + r * 1.2) * 18);
        const ringAlpha = 0.06 - r * 0.018;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(200,169,107,${ringAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // ── Mouse parallax ─────────────────────────────────────────────────────────
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      mouseRef.current.normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseRef.current.normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Subtle image parallax
      gsap.to('.hero-bg-image', {
        x: mouseRef.current.normX * 18,
        y: mouseRef.current.normY * 10,
        duration: 1.2, ease: 'power2.out',
      });
      // Text drift
      gsap.to('.hero-center-text', {
        x: mouseRef.current.normX * -8,
        y: mouseRef.current.normY * -5,
        duration: 1, ease: 'power2.out',
      });
    };
    section.addEventListener('mousemove', handleMouseMove);
    return () => section.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // ── Entrance animations ────────────────────────────────────────────────────
  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.2 });

    // Character-by-character for MAGNUS
    const magnusEl = document.querySelector('.hero-magnus');
    const carlsenEl = document.querySelector('.hero-carlsen');
    if (magnusEl && carlsenEl) {
      magnusEl.innerHTML = 'MAGNUS'.split('').map((c, i) =>
        `<span class="mc" style="display:inline-block;opacity:0;transform:translateY(90px) rotateX(-30deg)">${c}</span>`
      ).join('');
      carlsenEl.innerHTML = 'CARLSEN'.split('').map((c) =>
        `<span class="cc" style="display:inline-block;opacity:0;transform:translateY(90px) rotateX(-30deg)">${c}</span>`
      ).join('');

      tl.to('.hero-bg-overlay', { opacity: 1, duration: 0.6 })
        .to('.mc', { opacity: 1, y: 0, rotateX: 0, stagger: 0.055, duration: 0.7, ease: 'power3.out' }, '-=0.2')
        .to('.cc', { opacity: 1, y: 0, rotateX: 0, stagger: 0.045, duration: 0.65, ease: 'power3.out' }, '-=0.45')
        .from('.hero-divider', { scaleX: 0, duration: 0.7, ease: 'power3.out', transformOrigin: 'center' }, '-=0.4')
        .from('.hero-tagline', { opacity: 0, y: 24, duration: 0.6, ease: 'power2.out' }, '-=0.5')
        .from('.hero-caption-top', { opacity: 0, y: 16, duration: 0.5 }, '-=0.5')
        .from('.hero-cta', { opacity: 0, y: 20, stagger: 0.12, duration: 0.5, ease: 'power2.out' }, '-=0.4')
        .from('.hero-stats-bar', { opacity: 0, y: 10, duration: 0.5 }, '-=0.2')
        .from('.hero-scroll-indicator', { opacity: 0, duration: 0.5 }, '-=0.2');
    }
  }, []);

  // ── Magnetic buttons ───────────────────────────────────────────────────────
  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.3;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.3;
    gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
  };
  const handleMagneticLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
  };

  const scrollToPlay = () => document.getElementById('play')?.scrollIntoView({ behavior: 'smooth' });
  const scrollToLegacy = () => document.getElementById('legacy')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        minHeight: 700,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#020202',
      }}
    >
      {/* ── Full-bleed background image ── */}
      <div
        className="hero-bg-image"
        style={{
          position: 'absolute',
          inset: '-5%',
          backgroundImage: `url(${magnusBgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
          backgroundRepeat: 'no-repeat',
          zIndex: 0,
          willChange: 'transform',
        }}
      />

      {/* ── Gradient overlays for cinematic depth ── */}
      <div
        className="hero-bg-overlay"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0,
          background: [
            'linear-gradient(to bottom, rgba(2,2,2,0.55) 0%, rgba(2,2,2,0.1) 30%, rgba(2,2,2,0.15) 60%, rgba(2,2,2,0.92) 100%)',
            'radial-gradient(ellipse 80% 70% at 50% 40%, transparent 30%, rgba(2,2,2,0.6) 100%)',
          ].join(', '),
          zIndex: 1,
        }}
      />

      {/* Side vignettes */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'linear-gradient(to right, rgba(2,2,2,0.5) 0%, transparent 25%, transparent 75%, rgba(2,2,2,0.5) 100%)',
      }} />

      {/* ── Animated canvas ── */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}
      />

      {/* ── Gold spotlight ── */}
      <div style={{
        position: 'absolute',
        top: '20%', left: '50%',
        transform: 'translateX(-50%)',
        width: 700, height: 700,
        background: 'radial-gradient(ellipse, rgba(200,169,107,0.07) 0%, transparent 65%)',
        pointerEvents: 'none', zIndex: 3,
      }} />

      {/* ── Centered hero text ── */}
      <div
        className="hero-center-text"
        style={{
          position: 'relative',
          zIndex: 10,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0,
          width: '100%',
          padding: '0 24px',
          willChange: 'transform',
        }}
      >
        {/* Top caption */}
        <div
          className="hero-caption-top"
          style={{
            fontFamily: 'Cinzel, serif',
            fontSize: 11,
            letterSpacing: 7,
            color: '#C8A96B',
            textTransform: 'uppercase',
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: 0,
          }}
        >
          <div style={{ width: 48, height: 1, background: 'linear-gradient(90deg, transparent, #C8A96B)' }} />
          5× World Chess Champion
          <div style={{ width: 48, height: 1, background: 'linear-gradient(90deg, #C8A96B, transparent)' }} />
        </div>

        {/* MAGNUS */}
        <h1
          className="hero-magnus"
          style={{
            fontFamily: 'Cinzel, serif',
            fontSize: 'clamp(80px, 14vw, 200px)',
            fontWeight: 900,
            color: '#F5F1E8',
            lineHeight: 0.85,
            letterSpacing: '0.04em',
            margin: 0,
            display: 'block',
            textShadow: '0 0 80px rgba(200,169,107,0.25), 0 4px 40px rgba(0,0,0,0.8)',
            perspective: '600px',
          }}
        >
          MAGNUS
        </h1>

        {/* CARLSEN – gold gradient */}
        <h1
          className="hero-carlsen"
          style={{
            fontFamily: 'Cinzel, serif',
            fontSize: 'clamp(80px, 14vw, 200px)',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #9A7B3E 0%, #C8A96B 35%, #E9C98A 55%, #C8A96B 75%, #9A7B3E 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            lineHeight: 0.85,
            letterSpacing: '0.04em',
            margin: 0,
            marginBottom: 32,
            display: 'block',
            perspective: '600px',
          }}
        >
          CARLSEN
        </h1>

        {/* Divider */}
        <div
          className="hero-divider"
          style={{
            width: 120,
            height: 1,
            background: 'linear-gradient(90deg, transparent, #C8A96B, rgba(200,169,107,0.4), #C8A96B, transparent)',
            marginBottom: 28,
          }}
        />

        {/* Tagline */}
        <p
          className="hero-tagline"
          style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(16px, 2.2vw, 22px)',
            fontStyle: 'italic',
            color: 'rgba(245,241,232,0.82)',
            marginBottom: 48,
            letterSpacing: '0.5px',
            opacity: 0,
            maxWidth: 520,
            lineHeight: 1.7,
          }}
        >
          "The highest rated chess player in history.<br />
          <span style={{ color: '#C8A96B', fontStyle: 'normal', fontSize: '0.85em', letterSpacing: 2, textTransform: 'uppercase' }}>
            Peak Rating 2882 · Oslo, Norway
          </span>"
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            className="hero-cta"
            onMouseMove={handleMagneticMove}
            onMouseLeave={(e) => {
              handleMagneticLeave(e);
              e.currentTarget.style.boxShadow = '0 0 30px rgba(200,169,107,0.25)';
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 50px rgba(200,169,107,0.55), 0 8px 40px rgba(0,0,0,0.4)'}
            onClick={scrollToPlay}
            style={{
              opacity: 0,
              background: 'linear-gradient(135deg, #C8A96B 0%, #E9C98A 50%, #C8A96B 100%)',
              border: 'none',
              borderRadius: 3,
              padding: '18px 52px',
              cursor: 'pointer',
              fontFamily: 'Cinzel, serif',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: '#050505',
              boxShadow: '0 0 30px rgba(200,169,107,0.25)',
              transition: 'box-shadow 0.3s',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            ♟ Play Magnus
          </button>

          <button
            className="hero-cta"
            onMouseMove={handleMagneticMove}
            onMouseLeave={(e) => {
              handleMagneticLeave(e);
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              e.currentTarget.style.borderColor = 'rgba(200,169,107,0.4)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(200,169,107,0.1)';
              e.currentTarget.style.borderColor = '#C8A96B';
              e.currentTarget.style.boxShadow = '0 0 24px rgba(200,169,107,0.2)';
            }}
            onClick={scrollToLegacy}
            style={{
              opacity: 0,
              background: 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(200,169,107,0.4)',
              borderRadius: 3,
              padding: '18px 52px',
              cursor: 'pointer',
              fontFamily: 'Cinzel, serif',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: '#C8A96B',
              transition: 'all 0.3s',
            }}
          >
            Explore Legacy
          </button>
        </div>
      </div>

      {/* ── Stats bar ── */}
      <div
        className="hero-stats-bar"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '28px 48px',
          background: 'linear-gradient(to top, rgba(2,2,2,0.92) 0%, rgba(2,2,2,0.5) 60%, transparent 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'clamp(24px, 6vw, 100px)',
          zIndex: 10,
          flexWrap: 'wrap',
          opacity: 0,
        }}
      >
        {[
          { value: '5×', label: 'World Champion' },
          { value: '2882', label: 'Peak Rating' },
          { value: '#1', label: 'World Ranking' },
          { value: '13', label: 'GM Age' },
        ].map((stat, i) => (
          <div key={stat.label} style={{ textAlign: 'center', position: 'relative' }}>
            {i > 0 && (
              <div style={{
                position: 'absolute', left: `clamp(-40px,-3.5vw,-20px)`, top: '50%',
                transform: 'translateY(-50%)', width: 1, height: 32,
                background: 'rgba(200,169,107,0.2)',
              }} />
            )}
            <div style={{
              fontFamily: 'Cinzel, serif',
              fontSize: 'clamp(22px, 3vw, 32px)',
              fontWeight: 700,
              color: '#C8A96B',
              lineHeight: 1,
            }}>
              {stat.value}
            </div>
            <div style={{
              fontFamily: 'Source Sans 3, sans-serif',
              fontSize: 10,
              letterSpacing: 3,
              color: 'rgba(200,169,107,0.55)',
              textTransform: 'uppercase',
              marginTop: 5,
            }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Scroll indicator ── */}
      <div
        className="hero-scroll-indicator"
        style={{
          position: 'absolute',
          bottom: 100,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          zIndex: 10,
          opacity: 0,
          animation: 'scroll-bounce 2.2s ease-in-out infinite',
        }}
      >
        <div style={{ fontFamily: 'Source Sans 3', fontSize: 9, letterSpacing: 4, color: 'rgba(200,169,107,0.5)', textTransform: 'uppercase' }}>Scroll</div>
        <div style={{ width: 1, height: 44, background: 'linear-gradient(to bottom, rgba(200,169,107,0.6), transparent)' }} />
      </div>

      <style>{`
        @keyframes scroll-bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); opacity: 0.5; }
          50%       { transform: translateX(-50%) translateY(10px); opacity: 0.8; }
        }
      `}</style>
    </section>
  );
}
