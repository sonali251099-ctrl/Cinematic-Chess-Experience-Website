import { useEffect, useRef, useState } from 'react';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import magnusImg from '../../imports/image.png';
import magnusTrophyImg from '../../imports/image-1.png';
import magnusMovieImg from '../../imports/image-2.png';
import magnusBgImg from '../../imports/image-3.png';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_ITEMS = [
  { src: magnusBgImg,        caption: 'The Grandmaster',    category: 'Portrait',      aspect: 'tall' },
  { src: magnusImg,          caption: 'The Challenger',     category: 'Championship',  aspect: 'portrait' },
  {
    src: 'https://images.unsplash.com/photo-1649700410676-44e577354d3a?w=800&q=80',
    caption: 'The Board',       category: 'Drama',         aspect: 'landscape',
  },
  { src: magnusTrophyImg,    caption: 'World Champion 2019',category: 'Championship',  aspect: 'portrait' },
  {
    src: 'https://images.unsplash.com/photo-1771762534072-5219e98b179f?w=800&q=80',
    caption: 'The Pieces',      category: 'Art',           aspect: 'square',
  },
  {
    src: 'https://images.unsplash.com/photo-1763461092814-3957cca393f7?w=800&q=80',
    caption: 'Concentration',   category: 'Competition',   aspect: 'landscape',
  },
  { src: magnusMovieImg,     caption: 'Magnus — The Film', category: 'Documentary',   aspect: 'tall' },
  {
    src: 'https://images.unsplash.com/photo-1664716457919-5fe8ada9d58d?w=800&q=80',
    caption: 'Tournament Play', category: 'Competition',   aspect: 'square',
  },
  {
    src: 'https://images.unsplash.com/photo-1656517046772-b057e9cf31db?w=800&q=80',
    caption: 'The Knight',      category: 'Art',           aspect: 'portrait',
  },
];

// Category color map
const CAT_COLORS: Record<string, string> = {
  Portrait:     '#C8A96B',
  Championship: '#E9C98A',
  Drama:        '#B8935A',
  Art:          '#D4AF37',
  Competition:  '#C8A96B',
  Documentary:  '#A07840',
};

// ── GalleryItem ───────────────────────────────────────────────────────────────
function GalleryItem({ item, index }: { item: typeof GALLERY_ITEMS[0]; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded]   = useState(false);
  const containerRef  = useRef<HTMLDivElement>(null);
  const imgRef        = useRef<HTMLImageElement>(null);
  const overlayRef    = useRef<HTMLDivElement>(null);
  const captionRef    = useRef<HTMLDivElement>(null);
  const line1Ref      = useRef<HTMLDivElement>(null);
  const line2Ref      = useRef<HTMLDivElement>(null);
  const shimmerRef    = useRef<HTMLDivElement>(null);

  const catColor = CAT_COLORS[item.category] || '#C8A96B';

  const handleEnter = () => {
    setHovered(true);
    if (!containerRef.current) return;
    gsap.killTweensOf([imgRef.current, overlayRef.current, captionRef.current, line1Ref.current, line2Ref.current, shimmerRef.current]);

    gsap.to(imgRef.current, { scale: 1.07, filter: 'brightness(0.7) contrast(1.08) saturate(0.9)', duration: 0.65, ease: 'power2.out' });
    gsap.to(overlayRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' });
    gsap.fromTo(line1Ref.current, { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power3.out', transformOrigin: 'left' });
    gsap.fromTo(line2Ref.current, { scaleX: 0 }, { scaleX: 1, duration: 0.45, delay: 0.08, ease: 'power3.out', transformOrigin: 'left' });
    gsap.fromTo(captionRef.current, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, delay: 0.12, ease: 'power2.out' });
    // shimmer sweep
    gsap.fromTo(shimmerRef.current,
      { x: '-100%', opacity: 0.6 },
      { x: '200%', opacity: 0, duration: 0.9, delay: 0.1, ease: 'power2.inOut' }
    );
  };

  const handleLeave = () => {
    setHovered(false);
    if (!containerRef.current) return;
    gsap.killTweensOf([imgRef.current, overlayRef.current, captionRef.current]);

    gsap.to(imgRef.current, { scale: 1, filter: 'brightness(0.88) contrast(1.04)', duration: 0.55, ease: 'power2.out' });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' });
    gsap.to(captionRef.current, { y: 8, opacity: 0, duration: 0.25, ease: 'power2.in' });
  };

  return (
    <div
      ref={containerRef}
      className={`gallery-item gi-${index}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 6,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: hovered ? catColor : 'rgba(200,169,107,0.12)',
        transition: 'border-color 0.4s, box-shadow 0.4s',
        boxShadow: hovered
          ? `0 8px 40px rgba(0,0,0,0.5), 0 0 20px ${catColor}22`
          : '0 4px 24px rgba(0,0,0,0.4)',
        cursor: 'pointer',
        background: '#0a0a0f',
      }}
    >
      {/* Loading shimmer placeholder */}
      {!loaded && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(90deg, #0a0a0f 25%, #12120a 50%, #0a0a0f 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer-load 1.5s infinite',
          zIndex: 5,
        }} />
      )}

      <img
        ref={imgRef}
        src={item.src}
        alt={item.caption}
        className="gallery-img"
        onLoad={() => setLoaded(true)}
        onError={e => { (e.target as HTMLImageElement).src = magnusImg; }}
        style={{
          width: '100%',
          display: 'block',
          filter: 'brightness(0.88) contrast(1.04)',
          transformOrigin: 'center',
          willChange: 'transform, filter',
          transition: 'none',
        }}
      />

      {/* Shimmer sweep on hover */}
      <div
        ref={shimmerRef}
        style={{
          position: 'absolute', top: 0, left: 0, width: '60%', height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
          transform: 'skewX(-12deg)',
          pointerEvents: 'none', zIndex: 4, opacity: 0,
        }}
      />

      {/* Persistent bottom gradient (always visible, subtle) */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%',
        background: 'linear-gradient(to top, rgba(2,2,2,0.7) 0%, transparent 100%)',
        pointerEvents: 'none', zIndex: 2,
      }} />

      {/* Category pill – always visible */}
      <div style={{
        position: 'absolute', top: 12, left: 12, zIndex: 6,
        background: 'rgba(2,2,2,0.7)',
        backdropFilter: 'blur(8px)',
        borderWidth: 1, borderStyle: 'solid', borderColor: `${catColor}55`,
        borderRadius: 3,
        padding: '4px 10px',
        fontFamily: 'Source Sans 3, sans-serif',
        fontSize: 9, letterSpacing: 3,
        color: catColor,
        textTransform: 'uppercase',
        transition: 'border-color 0.3s, background 0.3s',
      }}>
        {item.category}
      </div>

      {/* Hover overlay */}
      <div
        ref={overlayRef}
        style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(2,2,2,0.88) 0%, rgba(2,2,2,0.3) 55%, transparent 100%)',
          opacity: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '20px 18px',
          zIndex: 3,
        }}
      >
        {/* Gold lines */}
        <div style={{ marginBottom: 10 }}>
          <div ref={line1Ref} style={{ height: 1, background: catColor, marginBottom: 5, transformOrigin: 'left' }} />
          <div ref={line2Ref} style={{ height: 1, background: `${catColor}55`, width: '55%', transformOrigin: 'left' }} />
        </div>

        <div ref={captionRef} style={{ opacity: 0, transform: 'translateY(8px)' }}>
          <div style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 16,
            fontWeight: 600,
            color: '#F5F1E8',
            letterSpacing: 0.5,
            lineHeight: 1.3,
          }}>
            {item.caption}
          </div>
        </div>
      </div>

      {/* Corner accent */}
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        width: 24, height: 24,
        borderRight: `2px solid ${catColor}66`,
        borderBottom: `2px solid ${catColor}66`,
        borderRadius: '0 0 5px 0',
        opacity: hovered ? 1 : 0,
        transition: 'opacity 0.3s',
        zIndex: 4,
      }} />
    </div>
  );
}

// ── GallerySection ─────────────────────────────────────────────────────────────
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef   = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState('All');

  const categories = ['All', ...Array.from(new Set(GALLERY_ITEMS.map(i => i.category)))];
  const filtered   = filter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter(i => i.category === filter);

  // Scroll-triggered entrance
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      // Title reveal
      gsap.fromTo('.gallery-pre-label',
        { opacity: 0, y: 30, letterSpacing: '12px' },
        { opacity: 1, y: 0, letterSpacing: '5px', duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: '.gallery-pre-label', start: 'top 82%' } }
      );
      gsap.fromTo('.gallery-main-title',
        { opacity: 0, y: 50, clipPath: 'inset(100% 0 0 0)' },
        { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '.gallery-main-title', start: 'top 82%' } }
      );
      gsap.fromTo('.gallery-sub-title',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.15, ease: 'power2.out',
          scrollTrigger: { trigger: '.gallery-sub-title', start: 'top 85%' } }
      );

      // Staggered item entrance
      gsap.fromTo('.gallery-item',
        { opacity: 0, y: 60, scale: 0.95 },
        {
          opacity: 1, y: 0, scale: 1,
          stagger: { each: 0.07, from: 'start' },
          duration: 0.75, ease: 'power3.out',
          scrollTrigger: {
            trigger: '.gallery-masonry-wrap',
            start: 'top 78%',
          },
        }
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-labelledby="gallery-heading"
      style={{
        background: '#030306',
        padding: '120px 0 100px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background texture */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(200,169,107,0.025) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(200,169,107,0.02) 0%, transparent 45%)',
        pointerEvents: 'none', zIndex: 0,
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 79px,rgba(200,169,107,0.015) 80px), repeating-linear-gradient(90deg,transparent,transparent 79px,rgba(200,169,107,0.015) 80px)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ maxWidth: 1360, margin: '0 auto', padding: '0 40px', position: 'relative', zIndex: 2 }}>

        {/* ── Section header ── */}
        <div ref={titleRef} style={{ marginBottom: 56, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <p
            className="gallery-pre-label"
            aria-hidden="true"
            style={{
              fontFamily: 'Source Sans 3, sans-serif',
              fontSize: 10,
              letterSpacing: 5,
              color: '#C8A96B',
              textTransform: 'uppercase',
              marginBottom: 14,
              opacity: 0,
            }}
          >
            Visual Chronicle
          </p>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2
                id="gallery-heading"
                className="gallery-main-title"
                style={{
                  fontFamily: 'Cinzel, serif',
                  fontSize: 'clamp(38px, 5.5vw, 72px)',
                  fontWeight: 800,
                  color: '#F5F1E8',
                  letterSpacing: -1,
                  margin: 0,
                  lineHeight: 0.95,
                  opacity: 0,
                }}
              >
                THE GALLERY
              </h2>
              <p
                className="gallery-sub-title"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontStyle: 'italic',
                  color: '#7A7060',
                  marginTop: 14,
                  marginBottom: 0,
                  fontSize: 17,
                  opacity: 0,
                }}
              >
                A visual journey through chess excellence
              </p>
            </div>

            {/* Item count */}
            <div style={{
              fontFamily: 'Cinzel, serif',
              fontSize: 48,
              color: 'rgba(200,169,107,0.08)',
              lineHeight: 1,
              fontWeight: 900,
              userSelect: 'none',
            }}>
              {String(filtered.length).padStart(2, '0')}
            </div>
          </div>

          {/* Divider */}
          <div style={{
            width: '100%',
            height: 1,
            background: 'linear-gradient(90deg, #C8A96B, rgba(200,169,107,0.2) 40%, transparent)',
            marginTop: 28,
          }} />
        </div>

        {/* ── Filter tabs ── */}
        <div
          className="gallery-filters"
          role="group"
          aria-label="Filter gallery by category"
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 48 }}
        >
          {categories.map(cat => (
            <button
              key={cat}
              className="gallery-filter-btn"
              onClick={() => setFilter(cat)}
              aria-pressed={filter === cat}
              aria-label={`Show ${cat === 'All' ? 'all images' : cat + ' images'}`}
              style={{
                background: filter === cat ? 'rgba(200,169,107,0.15)' : 'transparent',
                borderWidth: 1,
                borderStyle: 'solid',
                borderColor: filter === cat ? '#C8A96B' : 'rgba(200,169,107,0.2)',
                borderRadius: 3,
                padding: '7px 18px',
                cursor: 'pointer',
                fontFamily: 'Source Sans 3, sans-serif',
                fontSize: 11,
                letterSpacing: 2,
                color: filter === cat ? '#C8A96B' : '#7A7060',
                textTransform: 'uppercase',
                transition: 'all 0.25s',
              }}
              onMouseEnter={e => {
                if (filter !== cat) {
                  e.currentTarget.style.borderColor = 'rgba(200,169,107,0.5)';
                  e.currentTarget.style.color = '#C8A96B';
                }
              }}
              onMouseLeave={e => {
                if (filter !== cat) {
                  e.currentTarget.style.borderColor = 'rgba(200,169,107,0.2)';
                  e.currentTarget.style.color = '#7A7060';
                }
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Masonry grid ── */}
        <div className="gallery-masonry-wrap" role="region" aria-label={`Gallery — ${filtered.length} images${filter !== 'All' ? `, filtered by ${filter}` : ''}`}>
          <ResponsiveMasonry columnsCountBreakPoints={{ 0: 1, 640: 2, 1024: 3 }}>
            <Masonry gutter="20px">
              {filtered.map((item, i) => (
                <GalleryItem key={`${filter}-${i}`} item={item} index={i} />
              ))}
            </Masonry>
          </ResponsiveMasonry>
        </div>

        {/* ── Bottom border line ── */}
        <div style={{
          marginTop: 80,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(200,169,107,0.1)' }} />
          <div style={{
            fontFamily: 'Cinzel, serif',
            fontSize: 10,
            letterSpacing: 4,
            color: 'rgba(200,169,107,0.3)',
            textTransform: 'uppercase',
          }}>
            Magnus Carlsen ♔
          </div>
          <div style={{ flex: 1, height: 1, background: 'rgba(200,169,107,0.1)' }} />
        </div>
      </div>

      <style>{`
        @keyframes shimmer-load {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </section>
  );
}