import React, { useEffect, useRef } from 'react';

interface Oklab {
  L: number;
  a: number;
  b: number;
}

interface ChapterLighting {
  selector: string;
  bg: Oklab;
  lightnessFlag: number; // 1 = travertino creme ensolarado, 0 = câmara escura obsidiana
  archIntensity: number;
  beamOpacity: number;
  goboOpacity: number;
  vignetteOpacity: number;
  dustDensity: number;
}

const CHAPTER_STOPS: ChapterLighting[] = [
  {
    selector: '[data-ambient-stop="salon"]',
    bg: { L: 0.8837, a: 0.0017, b: 0.0173 }, // #DED8CC Travertino Creme Ensolarado
    lightnessFlag: 1,
    archIntensity: 1.0,
    beamOpacity: 0.06,
    goboOpacity: 0.78,
    vignetteOpacity: 0.14,
    dustDensity: 0.68,
  },
  {
    selector: '[data-ambient-stop="rotunda"]',
    bg: { L: 0.8960, a: 0.0016, b: 0.0165 }, // #E3DDD2 Galeria Clara
    lightnessFlag: 1,
    archIntensity: 0.92,
    beamOpacity: 0.05,
    goboOpacity: 0.62,
    vignetteOpacity: 0.12,
    dustDensity: 0.56,
  },
  {
    selector: '[data-ambient-stop="atelier"]',
    bg: { L: 0.8640, a: 0.0016, b: 0.0170 }, // #D8D2C6 Ateliê Pedra Mineral Limpa
    lightnessFlag: 1,
    archIntensity: 0,
    beamOpacity: 0.03,
    goboOpacity: 0.42,
    vignetteOpacity: 0.12,
    dustDensity: 0.34,
  },
  {
    selector: '[data-ambient-stop="sanctuary"]',
    bg: { L: 0.8837, a: 0.0017, b: 0.0173 }, // #DED8CC Travertino Creme (Colecionadores)
    lightnessFlag: 1,
    archIntensity: 0.52,
    beamOpacity: 0.05,
    goboOpacity: 0.70,
    vignetteOpacity: 0.14,
    dustDensity: 0.48,
  },
  {
    selector: '[data-ambient-stop="faq"]',
    bg: { L: 0.1800, a: 0.0004, b: 0.0064 }, // #141310 Câmara Chiaroscuro (Perguntas)
    lightnessFlag: 0,
    archIntensity: 0.66,
    beamOpacity: 0.56,
    goboOpacity: 0,
    vignetteOpacity: 0.70,
    dustDensity: 0.68,
  },
  {
    selector: '[data-ambient-stop="finale"]',
    bg: { L: 0.8837, a: 0.0017, b: 0.0173 }, // #DED8CC Loggia Monumental Creme
    lightnessFlag: 1,
    archIntensity: 0.95,
    beamOpacity: 0.06,
    goboOpacity: 0.80,
    vignetteOpacity: 0.14,
    dustDensity: 0.62,
  },
];

const MASTER_AURA_SPECS: Record<string, { primary: string; secondary: string }> = {
  vangogh:    { primary: 'rgba(46, 74, 118, 0.10)',  secondary: 'rgba(186, 142, 54, 0.04)' },
  rembrandt:  { primary: 'rgba(148, 88, 42, 0.09)',  secondary: 'rgba(92, 58, 28, 0.04)' },
  davinci:    { primary: 'rgba(138, 107, 82, 0.08)', secondary: 'rgba(104, 88, 72, 0.03)' },
  klimt:      { primary: 'rgba(196, 152, 64, 0.10)', secondary: 'rgba(134, 96, 36, 0.04)' },
  monet:      { primary: 'rgba(92, 120, 104, 0.09)', secondary: 'rgba(132, 126, 156, 0.04)' },
  vermeer:    { primary: 'rgba(44, 78, 118, 0.10)',  secondary: 'rgba(182, 154, 68, 0.03)' },
  caravaggio: { primary: 'rgba(126, 36, 32, 0.10)',  secondary: 'rgba(72, 46, 28, 0.04)' },
  renoir:     { primary: 'rgba(138, 92, 74, 0.09)',  secondary: 'rgba(176, 134, 78, 0.03)' },
  neutral:    { primary: 'rgba(200, 174, 120, 0.05)', secondary: 'transparent' },
};

interface DustMote3D {
  x: number;
  y: number;
  z: number;
  r: number;
  baseAlpha: number;
  vy: number;
  phase: number;
  twinkleFreq: number;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smootherstep = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function createBokehSprite(coreRgba: string, midRgba: string): HTMLCanvasElement {
  const size = 32;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0.0, coreRgba);
  g.addColorStop(0.25, coreRgba);
  g.addColorStop(0.58, midRgba);
  g.addColorStop(1.0, 'rgba(255, 245, 220, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

interface AmbientStageProps {
  activeMasterId?: string;
  paused?: boolean;
}

export const AmbientStage: React.FC<AmbientStageProps> = ({
  activeMasterId = 'neutral',
  paused = false,
}) => {
  const stageRootRef = useRef<HTMLDivElement>(null);
  const darkPlasterRef = useRef<HTMLDivElement>(null);
  const lightPlasterRef = useRef<HTMLDivElement>(null);
  const beamPrimaryRef = useRef<HTMLDivElement>(null);
  const goboRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const space3DCanvasRef = useRef<HTMLCanvasElement>(null);

  const slotARef = useRef<HTMLDivElement>(null);
  const slotBRef = useRef<HTMLDivElement>(null);
  const activeSlotRef = useRef<0 | 1>(0);
  const lastMasterRef = useRef<string>('');
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const key = activeMasterId || 'neutral';
    if (key === lastMasterRef.current) return;
    lastMasterRef.current = key;

    const spec = MASTER_AURA_SPECS[key] || MASTER_AURA_SPECS.neutral;
    const nextSlot: 0 | 1 = activeSlotRef.current === 0 ? 1 : 0;
    const incoming = nextSlot === 0 ? slotARef.current : slotBRef.current;
    const outgoing = nextSlot === 0 ? slotBRef.current : slotARef.current;

    if (!incoming) return;
    incoming.style.background = [
      `radial-gradient(60% 52% at 50% 46%, ${spec.primary} 0%, transparent 72%)`,
      spec.secondary !== 'transparent'
        ? `radial-gradient(44% 40% at 62% 56%, ${spec.secondary} 0%, transparent 70%)`
        : '',
    ]
      .filter(Boolean)
      .join(', ');

    requestAnimationFrame(() => {
      incoming.style.opacity = '1';
      incoming.style.transform = 'translate3d(0,0,0) scale(1)';
      if (outgoing) {
        outgoing.style.opacity = '0';
        outgoing.style.transform = 'translate3d(0,0,0) scale(0.96)';
      }
      activeSlotRef.current = nextSlot;
    });
  }, [activeMasterId]);

  useEffect(() => {
    const stageRoot = stageRootRef.current;
    const canvas = space3DCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isFinePointer =
      window.matchMedia?.('(pointer: fine) and (hover: hover)').matches ?? false;

    const goldSpriteDark = createBokehSprite('rgba(255, 246, 224, 1)', 'rgba(224, 190, 122, 0.45)');
    const goldSpriteLight = createBokehSprite('rgba(196, 152, 74, 0.95)', 'rgba(255, 248, 232, 0.4)');

    interface MeasuredBoundary {
      y: number;
      halfBand: number;
      from: ChapterLighting;
      to: ChapterLighting;
    }

    let boundaries: MeasuredBoundary[] = [];
    let firstStop: ChapterLighting = CHAPTER_STOPS[0];
    let docMaxScroll = 1;
    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 860;
    let isMobile = vw < 768;
    let lastCssKey = '';

    // Buffers pré-alocados (ZERO GC por frame!)
    const ptsX = new Float32Array(40);
    const ptsY = new Float32Array(40);

    const cam = { tx: 0, ty: 0, cx: 0, cy: 0, smoothZ: 0 };
    const motes: DustMote3D[] = [];
    const Z_MAX = 2200;

    const initMotes = () => {
      motes.length = 0;
      const count = isMobile ? 18 : 54;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: (Math.random() - 0.5) * 1800,
          y: (Math.random() - 0.5) * 1050,
          z: 160 + Math.random() * (Z_MAX - 160),
          r: 1.4 + Math.random() * 2.1,
          baseAlpha: 0.16 + Math.random() * 0.26,
          vy: -(6 + Math.random() * 11),
          phase: Math.random() * Math.PI * 2,
          twinkleFreq: 0.6 + Math.random() * 0.9,
        });
      }
    };

    const resizeCanvas = (force = false) => {
      const nextVw = window.innerWidth || 1280;
      const nextVh = window.innerHeight || 860;
      if (!force && Math.abs(nextVw - vw) <= 1 && Math.abs(nextVh - vh) <= 140) {
        return;
      }
      vw = nextVw;
      vh = nextVh;
      isMobile = vw < 768;
      if (!canvas || !ctx) return;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initMotes();
    };

    const measure = () => {
      const sy = window.scrollY;
      docMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const found = CHAPTER_STOPS.map((stop) => ({
        stop,
        el: document.querySelector<HTMLElement>(stop.selector),
      })).filter((x): x is { stop: ChapterLighting; el: HTMLElement } => Boolean(x.el));

      if (!found.length) return;
      firstStop = found[0].stop;
      const ys = found.map((f) => f.el.getBoundingClientRect().top + sy);
      boundaries = [];
      for (let i = 1; i < found.length; i++) {
        const crossing = Math.abs(found[i - 1].stop.lightnessFlag - found[i].stop.lightnessFlag) > 0.5;
        const gapPrev = Math.max(120, ys[i] - ys[i - 1]);
        const gapNext = i + 1 < ys.length ? Math.max(120, ys[i + 1] - ys[i]) : vh * 2;
        const baseBand = crossing ? vh * 0.20 : vh * 0.30;
        const clampedHalf = reduced ? 0 : Math.min(baseBand, gapPrev * 0.44, gapNext * 0.44);
        boundaries.push({
          y: ys[i],
          halfBand: clampedHalf,
          from: found[i - 1].stop,
          to: found[i].stop,
        });
      }
    };

    const sampleLighting = (sy: number) => {
      const refY = sy + vh * 0.46;

      let bg = firstStop.bg;
      let lightnessFlag = firstStop.lightnessFlag;
      let archIntensity = firstStop.archIntensity;
      let beamOpacity = firstStop.beamOpacity;
      let goboOpacity = firstStop.goboOpacity;
      let vignetteOpacity = firstStop.vignetteOpacity;
      let dustDensity = firstStop.dustDensity;

      for (let i = 0; i < boundaries.length; i++) {
        const b = boundaries[i];
        if (refY < b.y - b.halfBand) break;
        if (b.halfBand <= 0 || refY >= b.y + b.halfBand) {
          bg = b.to.bg;
          lightnessFlag = b.to.lightnessFlag;
          archIntensity = b.to.archIntensity;
          beamOpacity = b.to.beamOpacity;
          goboOpacity = b.to.goboOpacity;
          vignetteOpacity = b.to.vignetteOpacity;
          dustDensity = b.to.dustDensity;
          continue;
        }
        const rawT = (refY - (b.y - b.halfBand)) / (b.halfBand * 2);
        const t = smootherstep(rawT);
        const crossing = Math.abs(b.from.lightnessFlag - b.to.lightnessFlag) > 0.5;
        const bell = crossing ? 4 * t * (1 - t) : 0;
        bg = {
          L: lerp(b.from.bg.L, b.to.bg.L, t),
          a: lerp(b.from.bg.a, b.to.bg.a, t) + bell * 0.004,
          b: lerp(b.from.bg.b, b.to.bg.b, t) + bell * 0.012,
        };
        lightnessFlag = lerp(b.from.lightnessFlag, b.to.lightnessFlag, t);
        archIntensity = lerp(b.from.archIntensity, b.to.archIntensity, t);
        beamOpacity = lerp(b.from.beamOpacity, b.to.beamOpacity, t);
        goboOpacity = lerp(b.from.goboOpacity, b.to.goboOpacity, t);
        vignetteOpacity = lerp(b.from.vignetteOpacity, b.to.vignetteOpacity, t);
        dustDensity = lerp(b.from.dustDensity, b.to.dustDensity, t);
        break;
      }

      return {
        bg,
        lightnessFlag,
        archIntensity,
        beamOpacity,
        goboOpacity,
        vignetteOpacity,
        dustDensity,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cam.tx = (e.clientX / Math.max(1, vw) - 0.5) * 2;
      cam.ty = (e.clientY / Math.max(1, vh) - 0.5) * 2;
    };

    const draw3DScene = (
      L: ReturnType<typeof sampleLighting>,
      simTime: number,
      dt: number,
      camZ: number
    ) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, vw, vh);

      const focal = Math.min(vw, vh) * 0.78;
      const cxScreen = vw * 0.5;
      const cyScreen = vh * 0.5;
      const camX = cam.cx * 110;
      const camY = cam.cy * 58;
      const yaw = cam.cx * 0.052;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      // Interpolação CONTÍNUA de RGB & opacidade no cruzamento claro <-> escuro (ZERO snap de 1 frame!)
      const lf = L.lightnessFlag;
      const crossDip = 1 - 0.55 * (4 * lf * (1 - lf));
      const sR = Math.round(lerp(239, 38, lf));
      const sG = Math.round(lerp(234, 32, lf));
      const sB = Math.round(lerp(224, 24, lf));
      const strokeBaseRGB = `${sR}, ${sG}, ${sB}`;
      const hR = Math.round(lerp(226, 255, lf));
      const hG = Math.round(lerp(196, 250, lf));
      const hB = Math.round(lerp(134, 238, lf));
      const highlightRGB = `${hR}, ${hG}, ${hB}`;
      const archStrokeScale = lerp(0.165, 0.145, lf) * crossDip;
      const archHighlightScale = lerp(0.14, 0.42, lf) * crossDip;

      // 1. ARCADAS RENASCENTISTAS EM 3D REAL
      if (L.archIntensity > 0.04) {
        const archSpacing = isMobile ? 340 : 280;
        const numArches = isMobile ? 6 : 9;
        const halfW = Math.max(540, vw * 0.54);
        const floorY = 390;
        const springY = -120;
        const archRadX = halfW;
        const archRadY = 270;
        const steps = isMobile ? 10 : 26;

        // Linhas de piso em perspectiva
        const floorCols = isMobile ? [-1, -0.35, 0.35, 1] : [-1, -0.62, -0.25, 0.25, 0.62, 1];
        for (let c = 0; c < floorCols.length; c++) {
          const wx = floorCols[c] * halfW;
          const dxN = wx - camX;
          const dyN = floorY - camY;
          const rxN = dxN * cosY - 130 * sinY;
          const rzN = dxN * sinY + 130 * cosY;
          const rxF = dxN * cosY - Z_MAX * sinY;
          const rzF = dxN * sinY + Z_MAX * cosY;
          if (rzN < 35 || rzF < 35) continue;

          const sN = focal / rzN;
          const sF = focal / rzF;
          const sxN = cxScreen + rxN * sN;
          const syN = cyScreen + dyN * sN;
          const sxF = cxScreen + rxF * sF;
          const syF = cyScreen + dyN * sF;

          const baseA =
            (c === 0 || c === floorCols.length - 1 ? 0.135 : 0.072) * L.archIntensity * crossDip;
          ctx.beginPath();
          ctx.moveTo(sxN, syN);
          ctx.lineTo(sxF, syF);
          ctx.strokeStyle = `rgba(${strokeBaseRGB}, ${(baseA * 0.72).toFixed(3)})`;
          ctx.lineWidth = c === 0 || c === floorCols.length - 1 ? 1.1 : 0.8;
          ctx.stroke();
        }

        // Arcadas clássicas
        const zOffset = ((camZ % archSpacing) + archSpacing) % archSpacing;
        for (let a = numArches - 1; a >= 0; a--) {
          const wz = 140 + a * archSpacing - zOffset;
          if (wz < 60 || wz > Z_MAX) continue;

          const nearFade = clamp01((wz - 70) / 210);
          const farFade = Math.pow(1 - clamp01(wz / Z_MAX), 1.45);
          const depthAlpha = nearFade * farFade * L.archIntensity;
          if (depthAlpha < 0.015) continue;

          let count = 0;
          const pushPt = (wx: number, wy: number) => {
            const dx = wx - camX;
            const dy = wy - camY;
            const rx = dx * cosY - wz * sinY;
            const rz = dx * sinY + wz * cosY;
            if (rz < 35) return;
            const s = focal / rz;
            ptsX[count] = cxScreen + rx * s;
            ptsY[count] = cyScreen + dy * s;
            count++;
          };

          pushPt(-halfW, floorY);
          pushPt(-halfW, springY);
          for (let s = 1; s < steps; s++) {
            const ang = Math.PI - (s / steps) * Math.PI;
            pushPt(Math.cos(ang) * archRadX, springY - Math.sin(ang) * archRadY);
          }
          pushPt(halfW, springY);
          pushPt(halfW, floorY);

          if (count < 6) continue;

          ctx.beginPath();
          ctx.moveTo(ptsX[0], ptsY[0]);
          for (let k = 1; k < count; k++) ctx.lineTo(ptsX[k], ptsY[k]);
          ctx.strokeStyle = `rgba(${strokeBaseRGB}, ${(depthAlpha * archStrokeScale).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.65, (focal / wz) * 0.92);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(ptsX[0] + 1.5, ptsY[0] + 1.2);
          for (let k = 1; k < count; k++) ctx.lineTo(ptsX[k] + 1.5, ptsY[k] + 1.2);
          ctx.strokeStyle = `rgba(${highlightRGB}, ${(depthAlpha * archHighlightScale).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, (focal / wz) * 0.68);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(ptsX[0], ptsY[0]);
          ctx.lineTo(ptsX[count - 1], ptsY[count - 1]);
          ctx.strokeStyle = `rgba(${strokeBaseRGB}, ${(depthAlpha * 0.08 * crossDip).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // 2. PARTÍCULAS DOURADAS EM ESPAÇO 3D REAL (CROSSFADE SUAVE CLARO <-> ESCURO!)
      if (L.dustDensity > 0.02) {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          if (!reduced) {
            m.y += m.vy * dt;
            if (m.y < -560) m.y = 560;
          }
          let wz = (m.z - (camZ % Z_MAX)) % Z_MAX;
          if (wz < 90) wz += Z_MAX;

          const wx = m.x + Math.sin(simTime * 0.25 + m.phase) * 24;
          const dx = wx - camX;
          const dy = m.y - camY;
          const rx = dx * cosY - wz * sinY;
          const rz = dx * sinY + wz * cosY;
          if (rz < 45) continue;

          const s = focal / rz;
          const sx = cxScreen + rx * s;
          const sy = cyScreen + dy * s;
          if (sx < -20 || sx > vw + 20 || sy < -20 || sy > vh + 20) continue;

          const nearFade = clamp01((wz - 110) / 180);
          const farFade = 1 - clamp01(wz / Z_MAX);
          const glint = reduced ? 0.88 : 0.65 + 0.35 * Math.sin(simTime * m.twinkleFreq + m.phase);
          const alpha = m.baseAlpha * nearFade * farFade * glint * L.dustDensity;
          if (alpha < 0.015) continue;

          const drawR = Math.min(9, Math.max(1.8, m.r * s * 2.2));
          if (lf > 0.05) {
            ctx.globalAlpha = alpha * lf;
            ctx.drawImage(goldSpriteLight, sx - drawR, sy - drawR, drawR * 2, drawR * 2);
          }
          if (lf < 0.95) {
            ctx.globalAlpha = alpha * (1 - lf);
            ctx.drawImage(goldSpriteDark, sx - drawR, sy - drawR, drawR * 2, drawR * 2);
          }
        }
        ctx.globalAlpha = 1;
      }
    };

    const renderFrame = (dt: number) => {
      const sy = window.scrollY;
      const globalP = clamp01(sy / docMaxScroll);

      const damp = 1 - Math.exp(-dt * 3.4);
      cam.cx += (cam.tx - cam.cx) * damp;
      cam.cy += (cam.ty - cam.cy) * damp;
      const targetZ = sy * 0.48 + (reduced ? 0 : simTime * 10);
      cam.smoothZ += (targetZ - cam.smoothZ) * (1 - Math.exp(-dt * 6.5));

      const L = sampleLighting(sy);

      // Escreve tokens no stageRoot isolado (contain: strict -> ZERO style invalidation global!)
      const cssKey = `${L.bg.L.toFixed(3)}|${L.bg.a.toFixed(3)}|${L.bg.b.toFixed(
        3
      )}|${L.lightnessFlag.toFixed(3)}`;
      if (stageRoot && cssKey !== lastCssKey) {
        lastCssKey = cssKey;
        const okBg = `oklab(${L.bg.L.toFixed(4)} ${L.bg.a.toFixed(4)} ${L.bg.b.toFixed(4)})`;
        stageRoot.style.setProperty('--ambient-bg', okBg);
        stageRoot.style.setProperty('--ambient-lightness', L.lightnessFlag.toFixed(3));
      }

      if (!isMobile) {
        const wallDriftY = reduced ? 0 : (globalP - 0.5) * -5;
        const darkOp = (1 - L.lightnessFlag) * 0.34;
        const lightOp = L.lightnessFlag * 0.34;

        if (darkPlasterRef.current) {
          if (darkOp < 0.005) {
            darkPlasterRef.current.style.visibility = 'hidden';
          } else {
            darkPlasterRef.current.style.visibility = 'visible';
            darkPlasterRef.current.style.opacity = darkOp.toFixed(3);
            darkPlasterRef.current.style.transform = `translate3d(0, ${wallDriftY.toFixed(2)}%, 0) scale(1.08)`;
          }
        }
        if (lightPlasterRef.current) {
          if (lightOp < 0.005) {
            lightPlasterRef.current.style.visibility = 'hidden';
          } else {
            lightPlasterRef.current.style.visibility = 'visible';
            lightPlasterRef.current.style.opacity = lightOp.toFixed(3);
            lightPlasterRef.current.style.transform = `translate3d(0, ${wallDriftY.toFixed(2)}%, 0) scale(1.08)`;
          }
        }
      }

      const cloudBreathe = reduced ? 1 : 0.92 + 0.08 * Math.sin(simTime * 0.24);
      if (beamPrimaryRef.current) {
        const bOp = L.beamOpacity * cloudBreathe;
        beamPrimaryRef.current.style.visibility = bOp < 0.005 ? 'hidden' : 'visible';
        if (bOp >= 0.005) {
          beamPrimaryRef.current.style.opacity = bOp.toFixed(3);
          beamPrimaryRef.current.style.transform = `translate3d(${(cam.cx * -3).toFixed(
            2
          )}%, 0, 0) rotate(${(-22 + cam.cx * -2).toFixed(2)}deg)`;
        }
      }
      if (goboRef.current) {
        const gOp = L.goboOpacity * cloudBreathe;
        goboRef.current.style.visibility = gOp < 0.005 ? 'hidden' : 'visible';
        if (gOp >= 0.005) {
          goboRef.current.style.opacity = gOp.toFixed(3);
          goboRef.current.style.transform = `translate3d(${(cam.cx * -2.2).toFixed(
            2
          )}%, 0, 0) rotate(${(-28 + cam.cx * -1.8).toFixed(2)}deg)`;
        }
      }
      if (vignetteRef.current) {
        vignetteRef.current.style.opacity = L.vignetteOpacity.toFixed(3);
      }

      draw3DScene(L, simTime, dt, cam.smoothZ);
    };

    let rafId = 0;
    let simTime = 0;
    let prev = performance.now();
    let tabHidden = document.hidden;

    const tick = (now: number) => {
      if (tabHidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      if (!pausedRef.current) {
        if (!reduced) simTime += dt;
        renderFrame(dt);
      }

      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (!tabHidden && !rafId && !reduced) {
        prev = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onReducedScroll = () => {
      if (reduced && !pausedRef.current) renderFrame(0.016);
    };

    const onResize = () => {
      resizeCanvas(false);
      measure();
      if (reduced) renderFrame(0.016);
    };

    // ResizeObserver acompanha abertura/fechamento do FAQ mantendo as fronteiras OKLab 100% exatas!
    let roRaf = 0;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (roRaf) return;
            roRaf = requestAnimationFrame(() => {
              roRaf = 0;
              measure();
              if (reduced) renderFrame(0.016);
            });
          })
        : null;
    ro?.observe(document.documentElement);

    resizeCanvas(true);
    measure();
    const remeasureTid = window.setTimeout(() => {
      measure();
      if (reduced) renderFrame(0.016);
    }, 600);

    if (isFinePointer) window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    if (reduced) window.addEventListener('scroll', onReducedScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(remeasureTid);
      if (roRaf) cancelAnimationFrame(roRaf);
      ro?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (isFinePointer) window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      if (reduced) window.removeEventListener('scroll', onReducedScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      ref={stageRootRef}
      aria-hidden="true"
      style={{
        backgroundColor: 'var(--ambient-bg)',
        contain: 'strict',
        isolation: 'isolate',
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh] overflow-hidden"
    >
      <div
        ref={darkPlasterRef}
        style={{ opacity: 0, visibility: 'hidden', transform: 'translate3d(0,0,0) scale(1.08)' }}
        className="ambient-plaster-layer absolute inset-0 md:will-change-[opacity,transform]"
      >
        <img
          src="/assets/walls/smoked_venetian_concrete.webp"
          alt=""
          className="h-full w-full object-cover object-center mix-blend-soft-light"
        />
      </div>
      <div
        ref={lightPlasterRef}
        style={{ opacity: 0.34, transform: 'translate3d(0,0,0) scale(1.08)' }}
        className="ambient-plaster-layer absolute inset-0 md:will-change-[opacity,transform]"
      >
        <img
          src="/assets/walls/roman_travertine_plaster.webp"
          alt=""
          className="h-full w-full object-cover object-center mix-blend-multiply"
        />
      </div>

      <div className="museum-plaster-wash absolute inset-0" />
      <div ref={beamPrimaryRef} style={{ opacity: 0, visibility: 'hidden' }} className="museum-beam-plane museum-beam-primary" />
      <div ref={goboRef} style={{ opacity: 0.78 }} className="museum-gobo-plane" />

      <div
        ref={slotARef}
        style={{ opacity: 0, transform: 'translate3d(0,0,0) scale(0.96)' }}
        className="absolute -inset-[16%] transition-[opacity,transform] duration-[1100ms] ease-out will-change-[opacity,transform]"
      />
      <div
        ref={slotBRef}
        style={{ opacity: 0, transform: 'translate3d(0,0,0) scale(0.96)' }}
        className="absolute -inset-[16%] transition-[opacity,transform] duration-[1100ms] ease-out will-change-[opacity,transform]"
      />

      <canvas ref={space3DCanvasRef} className="absolute inset-0 h-full w-full" />

      <div ref={vignetteRef} className="museum-cove-vignette" />
      <div className="ambient-mineral-grain absolute inset-0" />
    </div>
  );
};
