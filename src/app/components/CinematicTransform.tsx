import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import magnusCinematicImg from '../../imports/image-6.png';

gsap.registerPlugin(ScrollTrigger);

// ── King geometry ─────────────────────────────────────────────────────────────
function v2(r: number, y: number) { return new THREE.Vector2(r, y); }

const K_PROFILE = [
  v2(0, 0), v2(0.38, 0), v2(0.41, 0.02), v2(0.38, 0.06),
  v2(0.28, 0.09), v2(0.19, 0.16), v2(0.15, 0.30), v2(0.15, 0.35),
  v2(0.23, 0.48), v2(0.27, 0.57), v2(0.21, 0.65), v2(0.12, 0.72),
  v2(0.14, 0.83), v2(0.18, 0.89), v2(0.09, 0.95), v2(0, 0.98),
];

function buildCinematicKing(mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(K_PROFILE, 64), mat));
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.065), mat);
  cv.position.y = 1.12; g.add(cv);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.065), mat);
  ch.position.y = 1.2; g.add(ch);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 24), mat);
  ball.position.y = 1.285; g.add(ball);
  g.traverse(c => {
    if ((c as THREE.Mesh).isMesh) {
      (c as THREE.Mesh).castShadow = true;
      (c as THREE.Mesh).receiveShadow = true;
    }
  });
  return g;
}

export function CinematicTransform() {
  const wrapRef      = useRef<HTMLDivElement>(null);
  const stickyRef    = useRef<HTMLDivElement>(null);
  const canvasWrapRef= useRef<HTMLDivElement>(null);
  const portraitRef  = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const wrap      = wrapRef.current;
    const sticky    = stickyRef.current;
    const canvasWrap= canvasWrapRef.current;
    if (!wrap || !sticky || !canvasWrap) return;

    let cancelled = false;
    const W = window.innerWidth, H = window.innerHeight;

    // ── Renderer — alpha:true so HTML portrait shows through ─────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);          // fully transparent clear
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    canvasWrap.appendChild(renderer.domElement);

    // ── Scene — no background (HTML handles it) ───────────────────────────────
    const scene = new THREE.Scene();
    // No scene.background — transparent, HTML image sits behind canvas

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // ── Camera ────────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 120);
    camera.position.set(0, 0.8, 6.5);
    camera.lookAt(0, 0.5, 0);

    // ── King piece ────────────────────────────────────────────────────────────
    const kingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xD4AF37),
      metalness: 0.98, roughness: 0.03,
      clearcoat: 1.0, clearcoatRoughness: 0.02,
      envMapIntensity: 2.4,
      emissive: new THREE.Color(0x1a0c00),
      emissiveIntensity: 0.2,
    });
    const king = buildCinematicKing(kingMat);
    king.scale.setScalar(1.15);
    king.position.set(0, 0.1, 0);
    king.rotation.y = Math.PI / 6;
    scene.add(king);

    // ── Particles ─────────────────────────────────────────────────────────────
    const PC = 800;
    const pPos = new Float32Array(PC * 3);
    for (let i = 0; i < PC; i++) {
      pPos[i * 3]     = (Math.random() - 0.5) * 22;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xC8A96B, size: 0.042, transparent: true, opacity: 0.06,
      sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const pts = new THREE.Points(pGeo, pMat);
    scene.add(pts);

    // ── Lighting ──────────────────────────────────────────────────────────────
    const ambient = new THREE.AmbientLight(0x110c06, 0.8);
    scene.add(ambient);

    const spot = new THREE.SpotLight(0xFFE490, 0.5, 30, Math.PI / 8, 0.2, 1.0);
    spot.position.set(3, 8, 5);
    spot.castShadow = true;
    spot.shadow.mapSize.set(2048, 2048);
    spot.shadow.bias = -0.001;
    scene.add(spot);
    scene.add(spot.target);
    spot.target.position.set(0, 0.5, 0);

    const rim = new THREE.DirectionalLight(0x3A7ADE, 0.6);
    rim.position.set(-4, 3, -7);
    scene.add(rim);

    const fill = new THREE.PointLight(0xFFD080, 0.3, 14);
    fill.position.set(-2.5, 2, 3);
    scene.add(fill);

    const underglow = new THREE.PointLight(0xD4AF37, 0, 6);
    underglow.position.set(0, -0.6, 0.5);
    scene.add(underglow);

    // ── Resize ────────────────────────────────────────────────────────────────
    const onResize = () => {
      const W = window.innerWidth, H = window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    // ── Render loop ───────────────────────────────────────────────────────────
    let t = 0;
    let progress = 0;
    const animate = () => {
      if (cancelled) return;
      requestAnimationFrame(animate);
      t += 0.011;

      king.rotation.y += 0.006;

      pts.rotation.y = t * 0.025;
      pts.rotation.x = t * 0.01;
      pMat.opacity = 0.06 + progress * 0.55;

      // Underglow pulse
      underglow.intensity = progress > 0.2
        ? ((progress - 0.2) / 0.3) * (0.5 + Math.sin(t * 1.8) * 0.15)
        : 0;

      spot.target.position.lerp(
        new THREE.Vector3(king.position.x, king.position.y + 0.3, king.position.z),
        0.06,
      );
      spot.target.updateMatrixWorld();

      renderer.render(scene, camera);
    };
    animate();

    // ── ScrollTrigger ─────────────────────────────────────────────────────────
    // 300vh — king visible from scroll=0, portrait fades on scroll
    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.8,
      pin: sticky,
      pinSpacing: false,
      onUpdate(self) {
        if (cancelled) return;
        const p = self.progress;
        progress = p;

        // ── HTML portrait opacity (DOM ref — no Three.js material needed) ──
        const img = portraitRef.current;
        if (img) {
          let imgOpacity: number;
          if      (p < 0.20) imgOpacity = 1.0;
          else if (p < 0.60) imgOpacity = 1.0 - ((p - 0.20) / 0.40);
          else               imgOpacity = 0;
          img.style.opacity = String(imgOpacity);
        }

        // ── King position ──────────────────────────────────────────────────
        let kingY: number;
        let kingScale: number;

        if (p < 0.30) {
          kingY     = 0.1;
          kingScale = 1.15 + p * 0.3;
        } else if (p < 0.65) {
          const tt  = (p - 0.30) / 0.35;
          kingY     = 0.1 + tt * 0.3;
          kingScale = 1.24;
        } else {
          const tt = (p - 0.65) / 0.35;
          const e  = tt * tt * (3 - 2 * tt);
          kingY     = 0.4 - e * 11.0;
          kingScale = 1.24 - e * 0.18;
          king.scale.setScalar(Math.max(0.8, kingScale));
        }

        king.position.y = kingY;
        if (p < 0.65) king.scale.setScalar(Math.max(0.9, kingScale));

        // ── Camera ────────────────────────────────────────────────────────
        let camZ: number, camY: number;
        if (p < 0.30) {
          camZ = 6.5 - p * 1.2;
          camY = 0.8;
        } else if (p < 0.65) {
          camZ = 6.1 - ((p - 0.30) / 0.35) * 1.0;
          camY = 0.8;
        } else {
          const tt = (p - 0.65) / 0.35;
          camZ = 5.1 + tt * 1.2;
          camY = 0.8 - tt * 2.4;
        }
        camera.position.z = camZ;
        camera.position.y = camY;
        camera.lookAt(0, king.position.y + 0.5, 0);

        // ── Lighting ramp ─────────────────────────────────────────────────
        spot.intensity    = 0.5  + Math.min(p / 0.30, 1) * 7.5;
        rim.intensity     = 0.6  + Math.min(p / 0.40, 1) * 2.0;
        fill.intensity    = 0.3  + Math.min(p / 0.40, 1) * 1.2;
        ambient.intensity = 0.8  + Math.min(p / 0.30, 1) * 0.6;
      },
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      st.kill();
      renderer.dispose();
      pGeo.dispose(); pMat.dispose(); kingMat.dispose();
      (scene.environment as THREE.Texture)?.dispose();
      if (canvasWrap.contains(renderer.domElement)) {
        canvasWrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ height: '300vh', position: 'relative' }}
      aria-label="Cinematic King transformation"
    >
      <div
        ref={stickyRef}
        style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: '#010103' }}
      >
        {/* ── Layer 1: Magnus photo — full image, no cropping ──────────────── */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#010103',
        }}>
          <img
            ref={portraitRef}
            src={magnusCinematicImg}
            alt="Magnus Carlsen"
            style={{
              /* contain = full image always visible, no cropping */
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'center top',
              display: 'block',
              opacity: 1,
              transition: 'opacity 0s',   // driven by JS, no CSS transition
              userSelect: 'none',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* ── Layer 2: Edge-blend gradients (merge image into black bg) ────── */}
        {/* Left edge */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'linear-gradient(to right, #010103 0%, rgba(1,1,3,0.65) 12%, transparent 28%)',
          zIndex: 2,
        }} />
        {/* Right edge */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'linear-gradient(to left, #010103 0%, rgba(1,1,3,0.65) 12%, transparent 28%)',
          zIndex: 2,
        }} />
        {/* Top edge */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'linear-gradient(to bottom, #010103 0%, rgba(1,1,3,0.55) 8%, transparent 22%)',
          zIndex: 2,
        }} />
        {/* Bottom edge — stronger fade so it blends into the next section */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'linear-gradient(to top, #010103 0%, rgba(1,1,3,0.8) 18%, transparent 40%)',
          zIndex: 2,
        }} />
        {/* Radial dark vignette to keep focus on center / king */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 75% 80% at 50% 50%, transparent 40%, rgba(1,1,3,0.55) 72%, rgba(1,1,3,0.9) 100%)',
          zIndex: 2,
        }} />

        {/* ── Layer 3: Three.js canvas (king + particles) — transparent bg ── */}
        <div
          ref={canvasWrapRef}
          style={{ position: 'absolute', inset: 0, zIndex: 3 }}
        />

        {/* ── Layer 4: UI overlay ───────────────────────────────────────────── */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none' }}>

          {/* Top label */}
          <div style={{
            position: 'absolute', top: 88, left: 'clamp(24px,5vw,72px)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ width: 20, height: 1, background: 'rgba(200,169,107,0.55)' }} />
            <span style={{
              fontFamily: 'Source Sans 3,sans-serif', fontSize: 10,
              letterSpacing: 5, color: 'rgba(200,169,107,0.5)', textTransform: 'uppercase',
            }}>The Transformation</span>
          </div>

          {/* Watermark ELO */}
          <div style={{
            position: 'absolute', top: 80, right: 'clamp(24px,5vw,72px)',
            fontFamily: 'Cinzel,serif', fontSize: 36, fontWeight: 900,
            color: 'rgba(200,169,107,0.06)', letterSpacing: 2, userSelect: 'none',
          }}>2882</div>

          {/* Bottom name */}
          <div style={{ position: 'absolute', bottom: '14%', left: 'clamp(24px,5vw,72px)' }}>
            <p style={{
              fontFamily: 'Source Sans 3,sans-serif', fontSize: 10,
              letterSpacing: 6, color: 'rgba(200,169,107,0.48)',
              textTransform: 'uppercase', marginBottom: 10,
            }}>Magnus Carlsen · 5× World Champion</p>
            <h2 style={{
              fontFamily: 'Cinzel,serif',
              fontSize: 'clamp(22px,3.2vw,42px)',
              fontWeight: 900, color: '#F5F1E8',
              letterSpacing: '0.05em',
              textShadow: '0 2px 48px rgba(0,0,0,0.95)',
              lineHeight: 1.05, margin: 0,
            }}>THE KING</h2>
          </div>

          {/* Scroll cue */}
          <div style={{
            position: 'absolute', bottom: '9%', right: 'clamp(24px,5vw,72px)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            animation: 'ct-bob 2.6s ease-in-out infinite',
          }}>
            <span style={{
              fontFamily: 'Source Sans 3,sans-serif', fontSize: 9,
              letterSpacing: 5, color: 'rgba(200,169,107,0.32)', textTransform: 'uppercase',
            }}>Scroll</span>
            <div style={{ width: 1, height: 42, background: 'linear-gradient(to bottom,rgba(200,169,107,0.35),transparent)' }} />
          </div>

          {/* Stage labels */}
          <div style={{
            position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {['Emergence', 'Reign', 'Descent'].map((l, i) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {i > 0 && <div style={{ width: 28, height: 1, background: 'rgba(200,169,107,0.12)' }} />}
                <span style={{
                  fontFamily: 'Source Sans 3,sans-serif', fontSize: 9,
                  letterSpacing: 3, color: 'rgba(200,169,107,0.28)', textTransform: 'uppercase',
                }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ct-bob {
          0%,100% { opacity:.7; transform:translateY(0); }
          50%      { opacity:.35; transform:translateY(7px); }
        }
      `}</style>
    </div>
  );
}