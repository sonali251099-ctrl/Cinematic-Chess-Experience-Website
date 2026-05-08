import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Chess } from 'chess.js';
import type { Move, Square } from 'chess.js';
import gsap from 'gsap';
import { RotateCcw, Undo2, Lightbulb, RefreshCw, Bot } from 'lucide-react';
import { useAchievements } from './AchievementSystem';

// ─── Piece geometry creation ──────────────────────────────────────────────────

function v2(r: number, y: number) { return new THREE.Vector2(r, y); }

const PROFILES: Record<string, THREE.Vector2[]> = {
  p: [v2(0,0),v2(0.32,0),v2(0.35,0.02),v2(0.32,0.06),v2(0.22,0.09),v2(0.14,0.17),v2(0.12,0.24),v2(0.12,0.28),v2(0.22,0.38),v2(0.27,0.46),v2(0.23,0.54),v2(0.05,0.58)],
  r: [v2(0,0),v2(0.34,0),v2(0.37,0.02),v2(0.34,0.06),v2(0.24,0.09),v2(0.17,0.14),v2(0.15,0.48),v2(0.21,0.5),v2(0.27,0.56),v2(0.27,0.7),v2(0.22,0.72),v2(0.22,0.78),v2(0.27,0.8),v2(0.27,0.88),v2(0.18,0.9),v2(0.04,0.92)],
  b: [v2(0,0),v2(0.33,0),v2(0.36,0.02),v2(0.33,0.06),v2(0.23,0.09),v2(0.15,0.14),v2(0.12,0.26),v2(0.12,0.3),v2(0.21,0.41),v2(0.26,0.5),v2(0.21,0.59),v2(0.1,0.68),v2(0.07,0.78),v2(0.04,0.88),v2(0.02,0.95),v2(0,0.98)],
  q: [v2(0,0),v2(0.35,0),v2(0.38,0.02),v2(0.35,0.06),v2(0.25,0.09),v2(0.17,0.16),v2(0.14,0.3),v2(0.14,0.34),v2(0.21,0.47),v2(0.25,0.56),v2(0.2,0.64),v2(0.11,0.71),v2(0.13,0.8),v2(0.15,0.86),v2(0.12,0.93),v2(0.03,0.98)],
  k: [v2(0,0),v2(0.35,0),v2(0.38,0.02),v2(0.35,0.06),v2(0.25,0.09),v2(0.17,0.16),v2(0.14,0.3),v2(0.14,0.34),v2(0.21,0.47),v2(0.25,0.56),v2(0.2,0.64),v2(0.11,0.71),v2(0.13,0.82),v2(0.17,0.88),v2(0.08,0.94),v2(0,0.97)],
};

function buildPieceMesh(type: string, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const segments = 32;

  if (type === 'n') {
    // Knight: lathe base + stylized head
    const baseProfile = [v2(0,0),v2(0.34,0),v2(0.37,0.02),v2(0.34,0.06),v2(0.24,0.09),v2(0.17,0.14),v2(0.15,0.38),v2(0.17,0.42),v2(0.17,0.5)];
    const base = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, segments), mat);
    g.add(base);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.2, 16), mat);
    neck.position.y = 0.6;
    neck.rotation.z = 0.15;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.34, 0.28), mat);
    head.position.set(0.03, 0.87, 0);
    head.rotation.z = -0.18;
    g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.22), mat);
    snout.position.set(0.06, 0.72, 0.06);
    snout.rotation.z = -0.25;
    g.add(snout);
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.08), mat);
    ear.position.set(0.04, 1.06, 0);
    g.add(ear);
  } else if (type === 'k') {
    const latheMesh = new THREE.Mesh(new THREE.LatheGeometry(PROFILES.k, segments), mat);
    g.add(latheMesh);
    // Cross
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), mat);
    v.position.y = 1.08;
    g.add(v);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), mat);
    h.position.y = 1.15;
    g.add(h);
  } else if (type === 'q') {
    const latheMesh = new THREE.Mesh(new THREE.LatheGeometry(PROFILES.q, segments), mat);
    g.add(latheMesh);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), mat);
    ball.position.y = 1.05;
    g.add(ball);
  } else if (type === 'b') {
    const latheMesh = new THREE.Mesh(new THREE.LatheGeometry(PROFILES.b, segments), mat);
    g.add(latheMesh);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), mat);
    ball.position.y = 0.98;
    g.add(ball);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 12), mat);
    tip.position.y = 1.1;
    g.add(tip);
  } else {
    const profile = PROFILES[type] || PROFILES.p;
    const latheMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, segments), mat);
    g.add(latheMesh);
  }

  g.traverse(child => { if ((child as THREE.Mesh).isMesh) (child as THREE.Mesh).castShadow = true; });
  return g;
}

// ─── Utility ─────────────────────────────────────────────────────────────────

function squareToWorld(sq: string): [number, number] {
  const file = sq.charCodeAt(0) - 97;
  const rank = parseInt(sq[1]) - 1;
  return [file - 3.5, 3.5 - rank];
}

const PIECE_VALUES: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
const PIECE_SYMBOLS: Record<string, string> = { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' };

function evalBoard(chess: Chess): number {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? -30000 : 30000;
  if (chess.isDraw()) return 0;
  let s = 0;
  for (const row of chess.board()) for (const p of row) if (p) s += (p.color === 'w' ? 1 : -1) * (PIECE_VALUES[p.type] || 0);
  return s;
}

function minimax(chess: Chess, depth: number, alpha: number, beta: number, max: boolean): number {
  if (depth === 0 || chess.isGameOver()) return evalBoard(chess);
  const moves = chess.moves();
  if (max) {
    let best = -Infinity;
    for (const m of moves) { chess.move(m); best = Math.max(best, minimax(chess, depth-1, alpha, beta, false)); chess.undo(); alpha = Math.max(alpha, best); if (beta <= alpha) break; }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) { chess.move(m); best = Math.min(best, minimax(chess, depth-1, alpha, beta, true)); chess.undo(); beta = Math.min(beta, best); if (beta <= alpha) break; }
    return best;
  }
}

function getBestMove(chess: Chess): string | null {
  const moves = [...chess.moves()].sort(() => Math.random() - 0.5);
  if (!moves.length) return null;
  const max = chess.turn() === 'w';
  let bestMove = moves[0], bestVal = max ? -Infinity : Infinity;
  for (const m of moves) {
    chess.move(m);
    const val = minimax(chess, 2, -Infinity, Infinity, !max);
    chess.undo();
    if (max ? val > bestVal : val < bestVal) { bestVal = val; bestMove = m; }
  }
  return bestMove;
}

const MAGNUS_HINTS = [
  "Control the center. Pawns on e4 and d4 dominate.",
  "Develop your pieces before launching an attack.",
  "Connect your rooks — they become twice as powerful.",
  "Castle early. Your king needs safety.",
  "Look for forks — a knight attacking two pieces simultaneously.",
  "Passed pawns must be pushed.",
  "In the endgame, activate your king.",
  "Trade pieces when you're ahead in material.",
  "Don't move the same piece twice in the opening.",
  "Every move should have a clear purpose.",
  "Think about your opponent's threats first.",
  "Rooks belong on open files.",
];

// ─── Main Component ───────────────────────────────────────────────────────────

export function ChessGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef   = useRef<HTMLElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const pieceMeshes = useRef<Map<string, THREE.Group>>(new Map());
  const squareMeshes = useRef<Map<string, THREE.Mesh>>(new Map());
  const highlightGroup = useRef<THREE.Group | null>(null);
  const chessRef = useRef(new Chess());
  const animating = useRef(false);
  const rafId = useRef(0);
  const mouseDownPos = useRef({ x: 0, y: 0 });
  const selectedRef = useRef<string | null>(null);
  const legalRef = useRef<string[]>([]);
  const turnRef = useRef<'w' | 'b'>('w');
  const isAIModeRef = useRef(true);
  const materialCache = useRef<{w: THREE.MeshPhysicalMaterial, b: THREE.MeshPhysicalMaterial} | null>(null);
  const kingLandedRef = useRef(false);

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<{ w: string[], b: string[] }>({ w: [], b: [] });
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [gameStatus, setGameStatus] = useState('Playing — Your Turn');
  const [magnusMsg, setMagnusMsg] = useState("Your move. Show me what you've got.");
  const [isThinking, setIsThinking] = useState(false);
  const [isAIMode, setIsAIMode] = useState(true);
  const [hint, setHint] = useState('');
  const [showHint, setShowHint] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);

  const { unlockAchievement, addXP } = useAchievements();

  // ── King landing: fires when chess section scrolls INTO VIEW ─────────────
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const doLanding = () => {
      if (kingLandedRef.current) return;
      const scene   = sceneRef.current;
      const meshMap = pieceMeshes.current;
      if (!scene) return;
      const kingMesh = meshMap.get('e8');
      if (!kingMesh) return;

      kingLandedRef.current = true;

      // Restore scale (was 0.01), king is at y≈12 above board
      kingMesh.scale.set(1, 1, 1);

      // Dramatic fall: drop from high → hover → bounce onto e8
      gsap.timeline()
        .to(kingMesh.position, { y: 2.8, duration: 0.85, ease: 'power2.in' })
        .to(kingMesh.position, { y: 0.025, duration: 0.42, ease: 'bounce.out' })
        .fromTo(
          kingMesh.rotation,
          { y: Math.PI * 3.5 },
          { y: 0, duration: 1.25, ease: 'power3.out' },
          0 // start spin same time as fall
        );

      // Effects timed to actual landing impact
      const landDelay = 1270;
      setTimeout(() => {
        if (!sceneRef.current) return;
        const sc = sceneRef.current;

        // Gold particle burst from e8 square
        const [ex, ez] = squareToWorld('e8');
        const COUNT = 100;
        const bPos = new Float32Array(COUNT * 3);
        for (let i = 0; i < COUNT; i++) {
          bPos[i * 3]     = ex + (Math.random() - 0.5) * 0.2;
          bPos[i * 3 + 1] = 0.04;
          bPos[i * 3 + 2] = ez + (Math.random() - 0.5) * 0.2;
        }
        const bGeo = new THREE.BufferGeometry();
        bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
        const bMat = new THREE.PointsMaterial({
          color: 0xFFD700, size: 0.10, transparent: true, opacity: 1,
          sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
        });
        const burst = new THREE.Points(bGeo, bMat);
        sc.add(burst);

        const vels = Array.from({ length: COUNT }, () => {
          const a = Math.random() * Math.PI * 2;
          const sp = Math.random() * 0.10 + 0.025;
          return { vx: Math.cos(a) * sp, vy: Math.random() * 0.16 + 0.05, vz: Math.sin(a) * sp };
        });
        let frame = 0;
        const animBurst = () => {
          frame++;
          const pos = bGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < COUNT; i++) {
            pos.setX(i, pos.getX(i) + vels[i].vx);
            pos.setY(i, pos.getY(i) + vels[i].vy);
            pos.setZ(i, pos.getZ(i) + vels[i].vz);
            vels[i].vy -= 0.0035;
          }
          pos.needsUpdate = true;
          bMat.opacity = Math.max(0, 1 - frame / 60);
          if (frame < 65) requestAnimationFrame(animBurst);
          else { sc.remove(burst); bGeo.dispose(); bMat.dispose(); }
        };
        animBurst();

        // e8 square glow
        const e8Sq = squareMeshes.current.get('e8');
        if (e8Sq) {
          const orig = e8Sq.material as THREE.MeshPhysicalMaterial;
          const glow = orig.clone();
          glow.emissive = new THREE.Color(0xFFD700);
          glow.emissiveIntensity = 0.85;
          e8Sq.material = glow;
          gsap.to(glow, {
            emissiveIntensity: 0, duration: 1.6, ease: 'power2.out',
            onComplete: () => { e8Sq.material = orig; glow.dispose(); },
          });
        }

        // Cinematic camera: zoom to king, then settle into play angle
        const cam = cameraRef.current;
        const ctrl = controlsRef.current;
        if (cam) {
          if (ctrl) ctrl.enabled = false;
          gsap.timeline({
            onComplete: () => { if (ctrl) ctrl.enabled = true; },
          })
            .to(cam.position, {
              x: 1.5, y: 3.5, z: 3.5,
              duration: 0.9, ease: 'power3.inOut',
              onUpdate: () => cam.lookAt(0, 0, 0),
            })
            .to(cam.position, {
              x: 0, y: 9.5, z: 9,
              duration: 1.3, ease: 'power2.inOut',
              onUpdate: () => cam.lookAt(0, 0, 0),
            });
        }
      }, landDelay);
    };

    // Retry wrapper: waits for Three.js to finish initialising
    let retryTimer: ReturnType<typeof setTimeout>;
    let attempts = 0;
    const tryLand = () => {
      if (kingLandedRef.current) return;
      if (sceneRef.current && pieceMeshes.current.get('e8')) {
        doLanding();
      } else if (attempts < 30) {
        attempts++;
        retryTimer = setTimeout(tryLand, 250);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          tryLand();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      clearTimeout(retryTimer);
    };
  }, []);

  // ─── Three.js setup ────────────────────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cleanup: (() => void) | null = null;
    let cancelled = false;

    // Wait for layout so clientWidth/clientHeight are non-zero
    const initThree = () => {
      if (cancelled) return;
      if (container.clientWidth === 0) {
        requestAnimationFrame(initThree);
        return;
      }

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040408);
    scene.fog = new THREE.Fog(0x040408, 18, 35);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 9.5, 9);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 6;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.minPolarAngle = Math.PI / 6;
    controlsRef.current = controls;

    // ── Materials ──────────────────────────────────────────────────────────
    const wMat = new THREE.MeshPhysicalMaterial({
      color: 0xD4AF37, metalness: 0.75, roughness: 0.18,
      clearcoat: 0.9, clearcoatRoughness: 0.1,
    });
    const bMat = new THREE.MeshPhysicalMaterial({
      color: 0x080810, metalness: 0.9, roughness: 0.12,
      clearcoat: 1.0, clearcoatRoughness: 0.05,
    });
    materialCache.current = { w: wMat, b: bMat };

    const lightSqMat = new THREE.MeshPhysicalMaterial({ color: 0xB8935A, metalness: 0.35, roughness: 0.45 });
    const darkSqMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0d14, metalness: 0.5, roughness: 0.35 });
    const borderMat = new THREE.MeshPhysicalMaterial({ color: 0x100a04, metalness: 0.3, roughness: 0.7 });

    // ── Board ──────────────────────────────────────────────────────────────
    // Border frame
    const borderGeo = new THREE.BoxGeometry(9.6, 0.12, 9.6);
    const border = new THREE.Mesh(borderGeo, borderMat);
    border.position.y = -0.06;
    border.receiveShadow = true;
    scene.add(border);

    // Squares
    const sqGroup = new THREE.Group();
    for (let col = 0; col < 8; col++) {
      for (let row = 0; row < 8; row++) {
        const isLight = (col + row) % 2 === 0;
        const geo = new THREE.BoxGeometry(1, 0.05, 1);
        const mesh = new THREE.Mesh(geo, isLight ? lightSqMat : darkSqMat);
        const x = col - 3.5, z = 3.5 - row;
        mesh.position.set(x, 0, z);
        mesh.receiveShadow = true;
        const sq = 'abcdefgh'[col] + (row + 1);
        mesh.userData = { type: 'square', square: sq, isLight, originalMat: isLight ? lightSqMat : darkSqMat };
        squareMeshes.current.set(sq, mesh);
        sqGroup.add(mesh);
      }
    }
    scene.add(sqGroup);

    // Highlight group (for selected + legal moves)
    const hGroup = new THREE.Group();
    scene.add(hGroup);
    highlightGroup.current = hGroup;

    // ── Lighting ───────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xfff8e8, 0.5));

    const keyLight = new THREE.DirectionalLight(0xfff5e0, 2.2);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xC8A96B, 0.9);
    rimLight.position.set(-6, 8, -8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x6080ff, 0.25);
    fillLight.position.set(-4, 4, 6);
    scene.add(fillLight);

    const boardGlow = new THREE.PointLight(0xC8A96B, 0.6, 12);
    boardGlow.position.set(0, 3, 0);
    scene.add(boardGlow);

    // Animated boardGlow
    gsap.to(boardGlow, { intensity: 0.3, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    // ── Initial pieces ────────────────────────────────────────────────────
    spawnAllPieces(scene, chessRef.current, pieceMeshes.current, materialCache.current!);

    // ── Camera intro animation ────────────────────────────────────────────
    gsap.from(camera.position, {
      y: 20, z: 18, duration: 2, ease: 'power3.out', delay: 0.5,
      onUpdate: () => camera.lookAt(0, 0, 0),
    });

    // ── Render loop ───────────────────────────────────────────────────────
    const animate = () => {
      rafId.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // ── Resize ────────────────────────────────────────────────────────────
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // ── Click handling ─────────────────────────────────────────────────────
    const onMouseDown = (e: MouseEvent) => { mouseDownPos.current = { x: e.clientX, y: e.clientY }; };
    const onMouseUp = (e: MouseEvent) => {
      const dx = e.clientX - mouseDownPos.current.x;
      const dy = e.clientY - mouseDownPos.current.y;
      if (Math.sqrt(dx*dx + dy*dy) < 6) handleClick(e, renderer, camera, scene);
    };
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    renderer.domElement.addEventListener('mouseup', onMouseUp);

    cleanup = () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      renderer.domElement.removeEventListener('mouseup', onMouseUp);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      pieceMeshes.current.clear();
      squareMeshes.current.clear();
    };
    };

    initThree();

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  // ─── Spawn all pieces from chess.js board state ─────────────────────────
  function spawnAllPieces(
    scene: THREE.Scene,
    chess: Chess,
    meshMap: Map<string, THREE.Group>,
    mats: { w: THREE.MeshPhysicalMaterial, b: THREE.MeshPhysicalMaterial }
  ) {
    // Clear old meshes
    meshMap.forEach(m => scene.remove(m));
    meshMap.clear();

    const board = chess.board();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (!piece) continue;
        const sq = 'abcdefgh'[col] + (8 - row);
        const [x, z] = squareToWorld(sq);
        const group = buildPieceMesh(piece.type, piece.color === 'w' ? mats.w : mats.b);

        // Black king starts high above board for cinematic landing
        const isBlackKing = piece.type === 'k' && piece.color === 'b';
        if (isBlackKing && !kingLandedRef.current) {
          group.position.set(x, 12, z); // High above — off camera
          group.scale.setScalar(0.01);   // Near-invisible until landing
        } else {
          group.position.set(x, 0.025, z);
        }

        group.userData = { type: 'piece', square: sq, color: piece.color, pieceType: piece.type };
        group.traverse(child => { child.userData = group.userData; });
        scene.add(group);
        meshMap.set(sq, group);
      }
    }
  }

  // ─── Highlight helpers ─────────────────────────────────────────────────
  function clearHighlights() {
    if (!highlightGroup.current) return;
    highlightGroup.current.clear();
  }

  function showHighlight(sq: string, color: number, opacity: number, y = 0.03) {
    if (!highlightGroup.current) return;
    const [x, z] = squareToWorld(sq);
    const geo = new THREE.PlaneGeometry(0.95, 0.95);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    highlightGroup.current.add(mesh);
  }

  function showDot(sq: string) {
    if (!highlightGroup.current) return;
    const [x, z] = squareToWorld(sq);
    const geo = new THREE.CircleGeometry(0.22, 20);
    const mat = new THREE.MeshBasicMaterial({ color: 0xC8A96B, transparent: true, opacity: 0.55, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.031, z);
    highlightGroup.current.add(mesh);
  }

  // ─── Click handler ─────────────────────────────────────────────────────
  function handleClick(e: MouseEvent, renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, scene: THREE.Scene) {
    if (animating.current) return;
    if (turnRef.current !== 'w') return; // Only player can click

    const canvas = renderer.domElement;
    const rect = canvas.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    // Collect all interactable objects
    const clickTargets: THREE.Object3D[] = [];
    squareMeshes.current.forEach(m => clickTargets.push(m));
    pieceMeshes.current.forEach(g => g.traverse(c => clickTargets.push(c)));

    const hits = raycaster.intersectObjects(clickTargets, false);
    if (!hits.length) { clearSelectionState(); return; }

    const hit = hits[0].object;
    const data = hit.userData as { type?: string; square?: string; color?: string };

    if (!data.type) { clearSelectionState(); return; }

    if (data.type === 'piece' && data.color === 'w') {
      // Select white piece
      if (selectedRef.current === data.square) { clearSelectionState(); return; }
      selectPieceAt(data.square!);
    } else if (data.type === 'square' || (data.type === 'piece' && data.color === 'b')) {
      const targetSq = data.square!;
      if (selectedRef.current && legalRef.current.includes(targetSq)) {
        executeMoveAnimated(selectedRef.current, targetSq);
      } else {
        clearSelectionState();
      }
    }
  }

  function selectPieceAt(sq: string) {
    clearHighlights();
    selectedRef.current = sq;
    setSelectedSquare(sq);

    const chess = chessRef.current;
    const moves = chess.moves({ square: sq as Square, verbose: true }) as Move[];
    const legalSquares = moves.map(m => m.to);
    legalRef.current = legalSquares;

    showHighlight(sq, 0xFFD700, 0.5);
    legalSquares.forEach(s => {
      const hasPiece = chess.get(s as Square);
      if (hasPiece) showHighlight(s, 0xFF4444, 0.35);
      else showDot(s);
    });

    // Lift selected piece
    const mesh = pieceMeshes.current.get(sq);
    if (mesh) gsap.to(mesh.position, { y: 0.25, duration: 0.2, ease: 'power2.out' });
  }

  function clearSelectionState() {
    const prev = selectedRef.current;
    if (prev) {
      const mesh = pieceMeshes.current.get(prev);
      if (mesh) gsap.to(mesh.position, { y: 0.025, duration: 0.2, ease: 'power2.out' });
    }
    selectedRef.current = null;
    legalRef.current = [];
    setSelectedSquare(null);
    clearHighlights();
  }

  // ─── Execute move with animation ───────────────────────────────────────
  function executeMoveAnimated(from: string, to: string, isAI = false) {
    const chess = chessRef.current;
    if (animating.current) return;
    animating.current = true;

    const pieceMesh = pieceMeshes.current.get(from);
    if (!pieceMesh) { animating.current = false; return; }

    // Check for capture
    const capturedPiece = pieceMeshes.current.get(to);
    const [tx, tz] = squareToWorld(to);

    // Arc animation
    const tl = gsap.timeline({
      onComplete: () => {
        const result = chess.move({ from: from as Square, to: to as Square, promotion: 'q' });
        if (!result) { animating.current = false; return; }

        // Update mesh map
        pieceMeshes.current.delete(from);
        if (capturedPiece) {
          sceneRef.current?.remove(capturedPiece);
          pieceMeshes.current.delete(to);
        }

        // Handle castling
        if (result.flags.includes('k')) moveCastlingRook(to, false);
        if (result.flags.includes('q')) moveCastlingRook(to, true);

        // Handle en passant
        if (result.flags.includes('e')) {
          const epSq = to[0] + from[1];
          const epMesh = pieceMeshes.current.get(epSq);
          if (epMesh) { sceneRef.current?.remove(epMesh); pieceMeshes.current.delete(epSq); }
        }

        pieceMesh.position.set(tx, 0.025, tz);
        pieceMeshes.current.set(to, pieceMesh);
        pieceMesh.userData.square = to;
        pieceMesh.traverse(c => { c.userData = pieceMesh.userData; });

        // Handle promotion - rebuild as queen
        if (result.promotion) {
          sceneRef.current?.remove(pieceMesh);
          pieceMeshes.current.delete(to);
          const color = result.color;
          const mat = materialCache.current![color];
          const newGroup = buildPieceMesh('q', mat);
          newGroup.position.set(tx, 0.025, tz);
          newGroup.userData = { type: 'piece', square: to, color, pieceType: 'q' };
          newGroup.traverse(c => { c.userData = newGroup.userData; });
          sceneRef.current?.add(newGroup);
          pieceMeshes.current.set(to, newGroup);
        }

        clearHighlights();
        clearSelectionState();
        animating.current = false;

        updateGameState(result, isAI);
      }
    });

    tl.to(pieceMesh.position, { y: 1.4, duration: 0.22, ease: 'power2.out' })
      .to(pieceMesh.position, { x: tx, z: tz, duration: 0.3, ease: 'power1.inOut' }, '-=0.1')
      .to(pieceMesh.position, { y: 0.025, duration: 0.18, ease: 'power2.in' });

    // Remove captured piece mid-flight
    if (capturedPiece) {
      gsap.to(capturedPiece.scale, { x: 0, y: 0, z: 0, duration: 0.25, delay: 0.28, ease: 'back.in(2)',
        onComplete: () => { sceneRef.current?.remove(capturedPiece); }
      });
    }
  }

  function moveCastlingRook(kingTo: string, queenside: boolean) {
    const rank = kingTo[1];
    const rookFrom = (queenside ? 'a' : 'h') + rank;
    const rookTo = (queenside ? 'd' : 'f') + rank;
    const rookMesh = pieceMeshes.current.get(rookFrom);
    if (!rookMesh) return;
    const [tx, tz] = squareToWorld(rookTo);
    gsap.to(rookMesh.position, { x: tx, z: tz, duration: 0.4, ease: 'power2.inOut' });
    pieceMeshes.current.delete(rookFrom);
    pieceMeshes.current.set(rookTo, rookMesh);
    rookMesh.userData.square = rookTo;
    rookMesh.traverse(c => { c.userData = rookMesh.userData; });
  }

  function updateGameState(result: Move, isAI: boolean) {
    const chess = chessRef.current;
    const newTurn = chess.turn();
    turnRef.current = newTurn;
    setTurn(newTurn);

    // Move history
    setMoveHistory(chess.history());

    // Captured pieces
    const caps = { w: [] as string[], b: [] as string[] };
    chess.history({ verbose: true }).forEach((m: Move) => {
      if (m.captured) {
        const side = m.color === 'w' ? 'b' : 'w';
        caps[side].push(m.captured);
      }
    });
    setCapturedPieces(caps);

    // Achievements
    if (!isAI) {
      addXP(10);
      if (chess.history().length === 1) unlockAchievement('first_move');
      if (result.captured) unlockAchievement('first_capture');
      if (chess.isCheck()) unlockAchievement('first_check');
      if (result.flags.includes('k') || result.flags.includes('q')) unlockAchievement('castle');
      if (chess.history().length >= 40) unlockAchievement('endgame_survivor');
    }

    // Game status
    if (chess.isCheckmate()) {
      const winner = newTurn === 'w' ? 'Black' : 'White';
      setGameStatus(`Checkmate! ${winner} wins`);
      if (newTurn === 'b') { unlockAchievement('first_win'); if (chess.history().length <= 20) unlockAchievement('tactical_genius'); }
      setMagnusMsg(newTurn === 'b' ? "Incredible! You defeated Magnus's AI. Truly masterful." : "That's checkmate. Even the best lose sometimes. Study this position.");
      return;
    }
    if (chess.isStalemate()) { setGameStatus('Stalemate — Draw'); setMagnusMsg("Stalemate. A clever escape or a missed win."); return; }
    if (chess.isDraw()) { setGameStatus('Draw'); setMagnusMsg("A solid draw. Sometimes that's the best result."); return; }
    if (chess.isCheck()) {
      setGameStatus(newTurn === 'w' ? 'You are in check!' : 'Magnus is in check');
      setMagnusMsg(newTurn === 'w' ? "You're in check. Deal with your king's safety first." : "Nice check! Now find the follow-up.");
    } else {
      setGameStatus(newTurn === 'w' ? 'Your Turn' : 'Magnus is thinking...');
    }

    // Trigger AI
    if (isAIModeRef.current && newTurn === 'b' && !chess.isGameOver()) {
      triggerMagnusMove();
    }

    // Scroll history
    setTimeout(() => {
      if (historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }, 50);
  }

  function triggerMagnusMove() {
    setIsThinking(true);
    const delay = 800 + Math.random() * 600;
    setTimeout(() => {
      const chess = chessRef.current;
      if (chess.isGameOver() || chess.turn() !== 'b') { setIsThinking(false); return; }
      const bestMove = getBestMove(chess);
      if (!bestMove) { setIsThinking(false); return; }
      const move = chess.move(bestMove);
      if (!move) { setIsThinking(false); return; }
      chess.undo();

      setIsThinking(false);
      executeMoveAnimated(move.from, move.to, true);

      const msgs = [
        "There. That's the move.", "Consider that square carefully.",
        "Precision. Every tempo matters.", "The position demands this.",
        "I see your plan. Here's mine.", "Controlling the initiative.",
      ];
      setMagnusMsg(msgs[Math.floor(Math.random() * msgs.length)]);
    }, delay);
  }

  // ─── Controls ──────────────────────────────────────────────────────────

  const handleUndo = useCallback(() => {
    if (animating.current) return;
    const chess = chessRef.current;
    chess.undo(); // Undo AI move
    if (isAIModeRef.current) chess.undo(); // Undo player move too
    if (!sceneRef.current || !materialCache.current) return;
    spawnAllPieces(sceneRef.current, chess, pieceMeshes.current, materialCache.current);
    clearHighlights();
    clearSelectionState();
    turnRef.current = chess.turn();
    setTurn(chess.turn());
    setMoveHistory(chess.history());
    const caps = { w: [] as string[], b: [] as string[] };
    chess.history({ verbose: true }).forEach((m: Move) => {
      if (m.captured) { const side = m.color === 'w' ? 'b' : 'w'; caps[side].push(m.captured); }
    });
    setCapturedPieces(caps);
    setGameStatus('Your Turn');
    setMagnusMsg("You took back a move. A wise player learns from mistakes.");
  }, []);

  const handleRestart = useCallback(() => {
    if (animating.current) return;
    chessRef.current.reset();
    if (!sceneRef.current || !materialCache.current) return;
    spawnAllPieces(sceneRef.current, chessRef.current, pieceMeshes.current, materialCache.current);
    clearHighlights();
    clearSelectionState();
    turnRef.current = 'w';
    setTurn('w');
    setMoveHistory([]);
    setCapturedPieces({ w: [], b: [] });
    setGameStatus("Playing — Your Turn");
    setMagnusMsg("New game. Let's see if you've improved.");
  }, []);

  const handleRotate = useCallback(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const currentAngle = Math.atan2(camera.position.x, camera.position.z);
    const radius = Math.sqrt(camera.position.x ** 2 + camera.position.z ** 2);
    const newAngle = currentAngle + Math.PI;
    gsap.to(camera.position, {
      x: radius * Math.sin(newAngle),
      z: radius * Math.cos(newAngle),
      duration: 1.2, ease: 'power3.inOut',
      onUpdate: () => camera.lookAt(0, 0, 0),
    });
  }, []);

  const handleHint = useCallback(() => {
    const chess = chessRef.current;
    if (chess.isGameOver()) return;
    const h = MAGNUS_HINTS[Math.floor(Math.random() * MAGNUS_HINTS.length)];
    setHint(h);
    setShowHint(true);
    setMagnusMsg(h);
    setTimeout(() => setShowHint(false), 6000);
  }, []);

  const toggleAI = useCallback(() => {
    setIsAIMode(prev => {
      isAIModeRef.current = !prev;
      return !prev;
    });
  }, []);

  const pieceIcon = (type: string) => PIECE_SYMBOLS[type] || '?';

  return (
    <section
      ref={sectionRef}
      id="play"
      aria-labelledby="play-heading"
      style={{
        background: '#040408',
        padding: '100px 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 59px, rgba(200,169,107,0.02) 60px), repeating-linear-gradient(90deg, transparent, transparent 59px, rgba(200,169,107,0.02) 60px)',
        backgroundSize: '60px 60px', pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px' }}>
        {/* Section title */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <p style={{ fontFamily: 'Source Sans 3, sans-serif', fontSize: 11, letterSpacing: 5, color: '#C8A96B', textTransform: 'uppercase', marginBottom: 12 }}>
            Interactive Experience
          </p>
          <h2 id="play-heading" style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 800, color: '#F5F1E8', letterSpacing: -1, margin: 0 }}>
            PLAY WITH MAGNUS
          </h2>
          <p style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic', color: '#9A9080', marginTop: 12, fontSize: 18 }}>
            Face the AI inspired by the world's greatest player
          </p>
        </div>

        {/* Chess Arena */}
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'center' }}>

          {/* Left Panel - History */}
          <div style={{
            flex: '0 0 200px', background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(200,169,107,0.15)', borderRadius: 8, padding: 20,
            display: 'flex', flexDirection: 'column', gap: 16, maxHeight: 580,
          }}>
            {/* Status */}
            <div>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: 10, letterSpacing: 2, color: '#C8A96B', marginBottom: 8, textTransform: 'uppercase' }}>Status</div>
              <div
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className={gameStatus.toLowerCase().includes('check') ? 'status-check' : 'status-normal'}
                style={{
                  borderRadius: 6, padding: '8px 12px',
                  fontFamily: 'Source Sans 3', fontSize: 13, color: '#F5F1E8',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                {gameStatus.toLowerCase().includes('check') && <span aria-hidden="true">⚠</span>}
                {gameStatus}
              </div>
            </div>

            {/* Captured */}
            <div>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: 10, letterSpacing: 2, color: '#C8A96B', marginBottom: 8, textTransform: 'uppercase' }}>Captured</div>
              <div aria-label={`White captured: ${capturedPieces.w.join(', ') || 'none'}`} style={{ fontSize: 16, marginBottom: 4 }}>{capturedPieces.w.map(p => pieceIcon(p)).join('') || <span style={{ color: '#7A7060', fontSize: 11 }}>—</span>}</div>
              <div aria-label={`Black captured: ${capturedPieces.b.join(', ') || 'none'}`} style={{ fontSize: 16 }}>{capturedPieces.b.map(p => pieceIcon(p)).join('') || <span style={{ color: '#7A7060', fontSize: 11 }}>—</span>}</div>
            </div>

            {/* Move History */}
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: 10, letterSpacing: 2, color: '#C8A96B', marginBottom: 8, textTransform: 'uppercase' }}>Moves</div>
              <div ref={historyRef} role="log" aria-live="polite" aria-label="Move history" style={{ overflowY: 'auto', flex: 1, scrollbarWidth: 'thin', scrollbarColor: '#C8A96B22 transparent' }}>
                {moveHistory.length === 0 ? (
                  <div style={{ color: '#7A7060', fontFamily: 'Source Sans 3', fontSize: 12, fontStyle: 'italic' }}>No moves yet</div>
                ) : (
                  Array.from({ length: Math.ceil(moveHistory.length / 2) }, (_, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '3px 0', borderBottom: '1px solid rgba(200,169,107,0.06)' }}>
                      <span style={{ color: '#7A7060', fontFamily: 'Source Sans 3', fontSize: 11, minWidth: 20 }}>{i+1}.</span>
                      <span aria-label={`White: ${moveHistory[i*2]}`} style={{ color: '#C8A96B', fontFamily: 'monospace', fontSize: 12 }}>{moveHistory[i*2]}</span>
                      {moveHistory[i*2+1] && <span aria-label={`Black: ${moveHistory[i*2+1]}`} style={{ color: '#B8B0A0', fontFamily: 'monospace', fontSize: 12 }}>{moveHistory[i*2+1]}</span>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Center - Chess Board */}
          <div style={{ flex: '1 1 500px', maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Turn indicator */}
            <div role="status" aria-live="polite" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', background: 'rgba(10,10,15,0.6)', border: '1px solid rgba(200,169,107,0.1)', borderRadius: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>{turn === 'w' ? '⬜' : '⬛'}</span>
                <span style={{ fontFamily: 'Source Sans 3', fontSize: 13, color: '#F5F1E8' }}>{turn === 'w' ? 'Your turn (White)' : 'Magnus (Black)'}</span>
              </div>
              {isThinking && (
                <span aria-live="polite" style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: '#C8A96B', animation: 'pulse 1s ease infinite' }}>Thinking…</span>
              )}
            </div>

            {/* Three.js Canvas Container */}
            <div
              ref={containerRef}
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: 8,
                overflow: 'hidden',
                border: '1px solid rgba(200,169,107,0.2)',
                boxShadow: '0 0 60px rgba(200,169,107,0.08), 0 20px 60px rgba(0,0,0,0.5)',
                cursor: 'pointer',
              }}
            />

            {/* Controls */}
            <div role="toolbar" aria-label="Game controls" style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { icon: <Undo2 size={15} aria-hidden="true" />, label: 'Undo', ariaLabel: 'Undo last move', action: handleUndo },
                { icon: <RefreshCw size={15} aria-hidden="true" />, label: 'Restart', ariaLabel: 'Restart game', action: handleRestart },
                { icon: <Lightbulb size={15} aria-hidden="true" />, label: 'Hint', ariaLabel: 'Get a hint', action: handleHint },
                { icon: <RotateCcw size={15} aria-hidden="true" />, label: 'Rotate', ariaLabel: 'Rotate board view', action: handleRotate },
              ].map(btn => (
                <button
                  key={btn.label}
                  onClick={btn.action}
                  aria-label={btn.ariaLabel}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'rgba(200,169,107,0.08)', border: '1px solid rgba(200,169,107,0.25)',
                    borderRadius: 6, padding: '8px 18px', cursor: 'pointer',
                    fontFamily: 'Source Sans 3', fontSize: 12, color: '#C8A96B',
                    transition: 'all 0.2s', letterSpacing: 1,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(200,169,107,0.18)'; e.currentTarget.style.borderColor = '#C8A96B'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(200,169,107,0.08)'; e.currentTarget.style.borderColor = 'rgba(200,169,107,0.25)'; }}
                >
                  {btn.icon} {btn.label}
                </button>
              ))}
              <button
                onClick={toggleAI}
                aria-pressed={isAIMode}
                aria-label={isAIMode ? 'Disable Magnus AI — currently on' : 'Enable Magnus AI — currently off'}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: isAIMode ? 'rgba(200,169,107,0.2)' : 'rgba(10,10,15,0.8)',
                  border: `1px solid ${isAIMode ? '#C8A96B' : 'rgba(200,169,107,0.25)'}`,
                  borderRadius: 6, padding: '8px 18px', cursor: 'pointer',
                  fontFamily: 'Source Sans 3', fontSize: 12, color: isAIMode ? '#E9C98A' : '#C8A96B',
                  transition: 'all 0.2s', letterSpacing: 1,
                }}
              >
                <Bot size={15} aria-hidden="true" /> {isAIMode ? 'AI On' : 'AI Off'}
              </button>
            </div>
          </div>

          {/* Right Panel - Magnus Analysis */}
          <div style={{
            flex: '0 0 220px', background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(200,169,107,0.15)', borderRadius: 8, padding: 20,
            display: 'flex', flexDirection: 'column', gap: 20,
          }}>
            {/* Magnus Avatar */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%', margin: '0 auto 12px',
                background: 'linear-gradient(135deg, #1a1208, #2a1e0a)',
                border: '2px solid rgba(200,169,107,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28,
                boxShadow: isThinking ? '0 0 20px rgba(200,169,107,0.4)' : '0 0 8px rgba(200,169,107,0.1)',
                transition: 'box-shadow 0.4s',
              }}>
                ♔
              </div>
              <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, fontWeight: 700, color: '#C8A96B' }}>Magnus</div>
              <div style={{ fontFamily: 'Source Sans 3', fontSize: 11, color: '#7A7060', marginTop: 2 }}>2882 Peak ELO</div>
            </div>

            {/* Analysis Message */}
            <div style={{
              background: 'rgba(200,169,107,0.06)', border: '1px solid rgba(200,169,107,0.15)',
              borderRadius: 8, padding: 14, position: 'relative',
            }}>
              <div style={{ position: 'absolute', top: -8, left: 16, background: '#040408', padding: '0 6px', fontFamily: 'Cinzel', fontSize: 9, letterSpacing: 2, color: '#C8A96B', textTransform: 'uppercase' }}>Analysis</div>
              <p style={{ fontFamily: 'Playfair Display', fontStyle: 'italic', fontSize: 14, color: '#F5F1E8', lineHeight: 1.7, margin: 0 }}>
                "{magnusMsg}"
              </p>
              {isThinking && (
                <div style={{ display: 'flex', gap: 4, marginTop: 10, justifyContent: 'center' }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#C8A96B', animation: `thinking-dot 1.2s ${i * 0.2}s ease-in-out infinite` }} />
                  ))}
                </div>
              )}
            </div>

            {/* Hint display */}
            {showHint && (
              <div style={{
                background: 'rgba(200,169,107,0.1)', border: '1px solid rgba(200,169,107,0.3)',
                borderRadius: 8, padding: 12, animation: 'fadeIn 0.3s ease',
              }}>
                <div style={{ fontFamily: 'Cinzel', fontSize: 9, letterSpacing: 2, color: '#C8A96B', marginBottom: 6, textTransform: 'uppercase' }}>💡 Hint</div>
                <p style={{ fontFamily: 'Source Sans 3', fontSize: 13, color: '#F5F1E8', margin: 0, lineHeight: 1.6 }}>{hint}</p>
              </div>
            )}

            {/* Quick hint button */}
            <button
              onClick={handleHint}
              style={{
                background: 'linear-gradient(135deg, #C8A96B, #E9C98A)',
                border: 'none', borderRadius: 6, padding: '12px', cursor: 'pointer',
                fontFamily: 'Cinzel', fontSize: 11, fontWeight: 700, letterSpacing: 2, color: '#050505',
                textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(200,169,107,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
            >
              <Lightbulb size={14} /> Ask Magnus
            </button>

            {/* Move count */}
            <div style={{ borderTop: '1px solid rgba(200,169,107,0.1)', paddingTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Source Sans 3', fontSize: 12, color: '#7A7060' }}>Moves</span>
                <span style={{ fontFamily: 'Cinzel', fontSize: 14, color: '#C8A96B' }}>{moveHistory.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                <span style={{ fontFamily: 'Source Sans 3', fontSize: 12, color: '#7A7060' }}>Material</span>
                <span style={{ fontFamily: 'Cinzel', fontSize: 14, color: '#C8A96B' }}>
                  {(() => {
                    const w = capturedPieces.w.reduce((s, p) => s + (PIECE_VALUES[p] || 0), 0);
                    const b = capturedPieces.b.reduce((s, p) => s + (PIECE_VALUES[p] || 0), 0);
                    const diff = w - b;
                    return diff > 0 ? `+${diff} W` : diff < 0 ? `+${Math.abs(diff)} B` : '=';
                  })()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }
        @keyframes thinking-dot { 0%, 80%, 100% { transform: scale(1); opacity: 0.4 } 40% { transform: scale(1.4); opacity: 1 } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-6px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>
    </section>
  );
}