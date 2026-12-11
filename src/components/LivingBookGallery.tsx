import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { MASTER_ARTISTS } from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';
import {
  BOOK_CELL_W,
  BOOK_VG_DX,
  BOOK_VG_DY,
  NATIVE_BOOK_W,
  computeSharedMatchCutImgW,
} from '../utils/matchCutMath';

export interface FloatingSlotSpec {
  id: number;
  leftDesktop: string;
  topDesktop: string;
  leftMobile: string;
  topMobile: string;
  leftDesktopNum: number;
  topDesktopNum: number;
  leftMobileNum: number;
  topMobileNum: number;
  sizeClass: string;
  rotX: number;
  rotY: number;
  rotZ: number;
  borderWidth: number;
  zIndex: number;
  floatAmpY: number;
  floatAmpRot: number;
  floatSpeed: number;
  floatPhase: number;
  parallaxDepth: number;
  scrollLag: number;
}

export const FLOATING_SLOT_SPECS: FloatingSlotSpec[] = [
  {
    id: 0,
    leftDesktop: '8.5%',
    topDesktop: '20%',
    leftMobile: '19%',
    topMobile: '15.5%',
    leftDesktopNum: 0.085,
    topDesktopNum: 0.2,
    leftMobileNum: 0.19,
    topMobileNum: 0.155,
    sizeClass: 'w-[78px] min-[390px]:w-[86px] min-[430px]:w-[94px] sm:w-[146px] md:w-[172px] lg:w-[196px] xl:w-[214px]',
    rotX: 3,
    rotY: 13,
    rotZ: -7.5,
    borderWidth: 8,
    zIndex: 35,
    floatAmpY: 11,
    floatAmpRot: 1.6,
    floatSpeed: 1.15,
    floatPhase: 0.0,
    parallaxDepth: 22,
    scrollLag: 1.18,
  },
  {
    id: 1,
    leftDesktop: '21%',
    topDesktop: '79%',
    leftMobile: '20%',
    topMobile: '84%',
    leftDesktopNum: 0.21,
    topDesktopNum: 0.79,
    leftMobileNum: 0.2,
    topMobileNum: 0.84,
    sizeClass: 'w-[74px] min-[390px]:w-[82px] min-[430px]:w-[90px] sm:w-[132px] md:w-[154px] lg:w-[176px] xl:w-[192px]',
    rotX: 5,
    rotY: 8,
    rotZ: -3.5,
    borderWidth: 7,
    zIndex: 28,
    floatAmpY: 9,
    floatAmpRot: 1.3,
    floatSpeed: 0.95,
    floatPhase: 1.7,
    parallaxDepth: 14,
    scrollLag: 0.88,
  },
  {
    id: 2,
    leftDesktop: '79%',
    topDesktop: '77%',
    leftMobile: '80%',
    topMobile: '84%',
    leftDesktopNum: 0.79,
    topDesktopNum: 0.77,
    leftMobileNum: 0.8,
    topMobileNum: 0.84,
    sizeClass: 'w-[74px] min-[390px]:w-[82px] min-[430px]:w-[90px] sm:w-[132px] md:w-[154px] lg:w-[176px] xl:w-[192px]',
    rotX: 5,
    rotY: -8,
    rotZ: 3.8,
    borderWidth: 7,
    zIndex: 28,
    floatAmpY: 9.5,
    floatAmpRot: 1.4,
    floatSpeed: 1.05,
    floatPhase: 3.2,
    parallaxDepth: 14,
    scrollLag: 0.94,
  },
  {
    id: 3,
    leftDesktop: '91.5%',
    topDesktop: '19%',
    leftMobile: '81%',
    topMobile: '15.5%',
    leftDesktopNum: 0.915,
    topDesktopNum: 0.19,
    leftMobileNum: 0.81,
    topMobileNum: 0.155,
    sizeClass: 'w-[78px] min-[390px]:w-[86px] min-[430px]:w-[94px] sm:w-[146px] md:w-[172px] lg:w-[196px] xl:w-[214px]',
    rotX: 3,
    rotY: -13,
    rotZ: 7.2,
    borderWidth: 8,
    zIndex: 35,
    floatAmpY: 11.5,
    floatAmpRot: 1.7,
    floatSpeed: 1.2,
    floatPhase: 4.6,
    parallaxDepth: 22,
    scrollLag: 1.12,
  },
];

interface LivingBookGalleryProps {
  leadMasterIdx: number;
  introActive: boolean;
  onPickMaster: (masterId: string) => void;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

export const LivingBookGallery: React.FC<LivingBookGalleryProps> = ({
  leadMasterIdx,
  introActive,
  onPickMaster,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const bookSlotRef = useRef<HTMLDivElement>(null);
  const bookCarrierRef = useRef<HTMLDivElement>(null);
  const book3DRef = useRef<HTMLDivElement>(null);
  const bookGlowRef = useRef<HTMLDivElement>(null);
  const bookSpineExtrasRef = useRef<HTMLDivElement>(null);
  const rightSpineShadowRef = useRef<HTMLDivElement>(null);
  const heroTurnPageRef = useRef<HTMLDivElement>(null);
  const heroPageFoldShadeRef = useRef<HTMLDivElement>(null);
  const floatInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const idleLeafRef = useRef<HTMLDivElement>(null);
  const idleLeafFrontShadeRef = useRef<HTMLDivElement>(null);
  const idleLeafBackShadeRef = useRef<HTMLDivElement>(null);
  const idleLeafCastShadowRef = useRef<HTMLDivElement>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [groupOffset, setGroupOffset] = useState<number>(0);
  const [isSwapping, setIsSwapping] = useState(false);

  const hoveredRef = useRef<number | null>(null);
  hoveredRef.current = hoveredIdx;
  const introActiveRef = useRef(introActive);
  introActiveRef.current = introActive;

  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });
  const rampRef = useRef(0);

  const visibleMasters = [0, 1, 2, 3].map(
    (slot) => MASTER_ARTISTS[(leadMasterIdx + groupOffset + slot) % MASTER_ARTISTS.length]
  );

  useEffect(() => {
    if (introActive) {
      setGroupOffset(0);
    } else {
      rampRef.current = 0;
    }
  }, [introActive]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isVisible = true;
    let rafId = 0;
    let simTime = 0;
    let prev = performance.now();
    let smoothDiveP = 0;

    // Dimensões em cache (ZERO forced synchronous layout dentro de tick()!)
    const geom = {
      vw: window.innerWidth || 1280,
      vh: window.innerHeight || 860,
      stageW: stage.clientWidth || 1280,
      stageH: stage.clientHeight || 600,
      slotW: 312,
      slotOffsetY: 118, // distância real do centro do bookSlotRef até vh/2!
      travel: 2400,
    };

    const measureGeometry = () => {
      const stickyH = stickyStageRef.current?.offsetHeight || window.innerHeight || 860;
      geom.vw = window.innerWidth || 1280;
      geom.vh = stickyH;
      geom.stageW = stage.clientWidth || geom.vw;
      geom.stageH = stage.clientHeight || geom.vh * 0.72;
      geom.travel = Math.max(1, track.offsetHeight - stickyH);

      if (bookSlotRef.current) {
        const sr = bookSlotRef.current.getBoundingClientRect();
        geom.slotW = bookSlotRef.current.offsetWidth || 312;
        // Só mede offset vertical quando a tela está em repouso (sticky top = 0 ou início)
        const stRect = stickyStageRef.current?.getBoundingClientRect();
        if (stRect) {
          const slotCenterInSticky = sr.top - stRect.top + sr.height * 0.5;
          geom.slotOffsetY = slotCenterInSticky - stRect.height * 0.5;
        }
      }
    };

    measureGeometry();

    const computeRawDiveP = () => {
      if (introActiveRef.current) return 0;
      const rect = track.getBoundingClientRect();
      return clamp01(-rect.top / geom.travel);
    };

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      if (!prefersReduced) {
        simTime += dt;
        if (!introActiveRef.current) {
          rampRef.current = Math.min(1, rampRef.current + dt * 0.72);
        }
      }

      // ÚNICA leitura DOM no topo do tick (zero layout thrashing!)
      const rotundaEl = track.nextElementSibling as HTMLElement | null;
      const rotundaTop = rotundaEl ? rotundaEl.getBoundingClientRect().top : 9999;
      const rawDive = computeRawDiveP();
      const pastHandoff = !prefersReduced && rotundaTop <= 2;

      // Damping cinematográfico que acelera próximo ao ponto de entrega para nunca cortar no meio do zoom!
      const dampRate = rawDive > 0.85 ? 28 : 14;
      smoothDiveP += (rawDive - smoothDiveP) * Math.min(1, dt * dampRate);
      if (rawDive >= 0.992) smoothDiveP = 1;
      const dp = prefersReduced ? 0 : smoothDiveP;

      // 1. Folha única 100% OPACA dupla-face de repouso (vira 1 folha de cada vez, pausa calma, ZERO fantasma translúcido!)
      const leafCycle = 3.5; // 2.0s virando + 1.5s aberto em repouso editorial
      const idlePhase = prefersReduced ? 0.95 : (simTime % leafCycle) / leafCycle;
      const isTurningPhase = idlePhase < 0.57;
      const idleHideByScroll = dp > 0.06;

      if (idleLeafRef.current) {
        if (idleHideByScroll || !isTurningPhase || prefersReduced) {
          idleLeafRef.current.style.visibility = 'hidden';
          if (idleLeafCastShadowRef.current) idleLeafCastShadowRef.current.style.opacity = '0';
        } else {
          const turnP = clamp01(idlePhase / 0.57);
          const easedTurn = easeInOutCubic(turnP);
          const angle = -1.5 - easedTurn * 177;
          // Sempre 100% opaca durante toda a curva (nunca acetato translúcido!)
          idleLeafRef.current.style.visibility = 'visible';
          idleLeafRef.current.style.opacity = '1';
          idleLeafRef.current.style.transform = `translateZ(3px) rotateY(${angle.toFixed(2)}deg)`;

          // Iluminação física do papel algodão conforme o ângulo da folha
          const midArc = Math.sin(easedTurn * Math.PI); // 0 nas pontas -> 1 aos 90°
          if (idleLeafFrontShadeRef.current) {
            const frontDark = Math.max(0, Math.sin(clamp01(easedTurn * 2) * (Math.PI / 2))) * 0.24;
            idleLeafFrontShadeRef.current.style.opacity = frontDark.toFixed(3);
          }
          if (idleLeafBackShadeRef.current) {
            const backDark = Math.max(0, 1 - clamp01((easedTurn - 0.5) * 2)) * 0.22;
            idleLeafBackShadeRef.current.style.opacity = backDark.toFixed(3);
          }
          if (idleLeafCastShadowRef.current) {
            idleLeafCastShadowRef.current.style.opacity = (midArc * 0.28).toFixed(3);
            idleLeafCastShadowRef.current.style.transform = `translateX(${((0.5 - easedTurn) * 180).toFixed(
              1
            )}px)`;
          }
        }
      }

      // 2. PÁGINA HEROICA DUPLA-FACE (100% OPACA durante toda a virada — ZERO texto espelhado ou fantasma!)
      if (heroTurnPageRef.current) {
        const heroIn = easeOutCubic(clamp01((dp - 0.14) / 0.14)); // entra plana a 0°
        const turnT = easeInOutCubic(clamp01((dp - 0.30) / 0.25)); // vira 100% opaca de 0° a -178°
        const heroOut = 1 - easeOutCubic(clamp01((dp - 0.58) / 0.06)); // sai já plana na esquerda
        const heroAlpha = heroIn * heroOut;
        if (heroAlpha < 0.005) {
          heroTurnPageRef.current.style.visibility = 'hidden';
        } else {
          heroTurnPageRef.current.style.visibility = 'visible';
          const heroAngle = -turnT * 178;
          heroTurnPageRef.current.style.transform = `translateZ(4px) rotateY(${heroAngle.toFixed(2)}deg)`;
          heroTurnPageRef.current.style.opacity = heroAlpha.toFixed(3);
          if (heroPageFoldShadeRef.current) {
            const foldDark = Math.sin((Math.abs(heroAngle) * Math.PI) / 180) * 0.22;
            heroPageFoldShadeRef.current.style.opacity = foldDark.toFixed(3);
          }
        }
      }

      // 3. Título e linha de base recuam no Ato 1
      const uiFade = 1 - easeOutCubic(clamp01(dp / 0.20));
      if (titleWrapRef.current) {
        titleWrapRef.current.style.opacity = uiFade.toFixed(3);
        titleWrapRef.current.style.transform = `translate3d(0, ${(-dp * 220).toFixed(1)}px, 0) scale(${(
          1 - dp * 0.12
        ).toFixed(3)})`;
      }
      if (bottomBarRef.current) {
        bottomBarRef.current.style.opacity = uiFade.toFixed(3);
        bottomBarRef.current.style.transform = `translate3d(0, ${(dp * 75).toFixed(1)}px, 0)`;
        bottomBarRef.current.style.pointerEvents = uiFade > 0.2 ? 'auto' : 'none';
      }

      // 4. Os 4 quadros laterais giram e mergulham em espiral 3D para dentro do livro (Ato 1)
      pointerRef.current.cx += (pointerRef.current.tx - pointerRef.current.cx) * Math.min(1, dt * 5);
      pointerRef.current.cy += (pointerRef.current.ty - pointerRef.current.cy) * Math.min(1, dt * 5);

      const isMobile = geom.vw < 640;
      const mobileFloatScale = isMobile ? 0.55 : 1;
      const bookTargetYFrac = 0.68 - easeInOutCubic(clamp01(dp / 0.44)) * 0.16;

      for (let i = 0; i < FLOATING_SLOT_SPECS.length; i++) {
        const inner = floatInnerRefs.current[i];
        if (!inner) continue;
        const spec = FLOATING_SLOT_SPECS[i];
        const isHov = hoveredRef.current === i && dp < 0.04;

        const stagger = i === 0 ? 0 : i === 3 ? 0.02 : i === 1 ? 0.045 : 0.06;
        const orbitT = easeInOutQuart(clamp01((dp - stagger) / 0.32));
        const amp = (prefersReduced || introActiveRef.current ? 0 : rampRef.current) * (1 - orbitT);
        const floatAmp = amp * mobileFloatScale;

        const leftFrac = isMobile ? spec.leftMobileNum : spec.leftDesktopNum;
        const topFrac = isMobile ? spec.topMobileNum : spec.topDesktopNum;

        const bobY = Math.sin(simTime * spec.floatSpeed + spec.floatPhase) * spec.floatAmpY * floatAmp;
        const driftX =
          Math.cos(simTime * (spec.floatSpeed * 0.7) + spec.floatPhase) * (spec.floatAmpY * 0.35) * floatAmp;
        const rotDriftZ =
          Math.sin(simTime * (spec.floatSpeed * 0.85) + spec.floatPhase) * spec.floatAmpRot * floatAmp;
        const rotDriftY =
          Math.cos(simTime * (spec.floatSpeed * 0.65) + spec.floatPhase) * (spec.floatAmpRot * 2.1) * floatAmp;

        const px = pointerRef.current.cx * spec.parallaxDepth * amp;
        const py = pointerRef.current.cy * (spec.parallaxDepth * 0.65) * amp;

        const sideSign = i < 2 ? -1 : 1;
        const dxToBook = (0.5 - leftFrac) * geom.stageW;
        const dyToBook = (bookTargetYFrac - topFrac) * geom.stageH;
        const arcSwingX = Math.sin(orbitT * Math.PI) * sideSign * (isMobile ? 28 : 65);
        const arcDropY = Math.sin(orbitT * Math.PI) * (isMobile ? 34 : 58);

        const spiralX = dxToBook * orbitT + arcSwingX;
        const spiralY = dyToBook * orbitT + arcDropY;

        const spinY = sideSign * orbitT * 115;
        const spinX = orbitT * 34;
        const spinZ = sideSign * Math.sin(orbitT * Math.PI) * -22 + spec.rotZ * (1 - orbitT * 0.6);

        const hoverScale = isHov ? 1.055 : 1;
        const hoverLiftY = isHov ? -10 : 0;
        const spiralScale = hoverScale * (1 - orbitT * 0.78);
        const spiralAlpha = 1 - easeOutCubic(clamp01((orbitT - 0.74) / 0.26));

        const finalX = driftX + px + spiralX;
        const finalY = bobY + py + hoverLiftY + spiralY;
        const finalRotX = spec.rotX + spinX - pointerRef.current.cy * 4 * amp;
        const finalRotY =
          (isHov ? spec.rotY * 0.35 : spec.rotY + rotDriftY) + spinY + pointerRef.current.cx * 6 * amp;
        const finalRotZ = isHov ? spec.rotZ * 0.35 : spinZ + rotDriftZ;

        inner.style.transform = `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(
          1
        )}px, 0) perspective(1300px) rotateX(${finalRotX.toFixed(1)}deg) rotateY(${finalRotY.toFixed(
          1
        )}deg) rotateZ(${finalRotZ.toFixed(1)}deg) scale(${spiralScale.toFixed(3)})`;
        inner.style.opacity = spiralAlpha.toFixed(3);
        inner.style.pointerEvents = spiralAlpha > 0.3 && dp < 0.08 ? 'auto' : 'none';
      }

      // 5. Pulso dourado suave quando os 4 quadros entram no livro
      if (bookGlowRef.current) {
        const pulse = Math.sin(clamp01((dp - 0.20) / 0.28) * Math.PI);
        bookGlowRef.current.style.opacity = (pulse * 0.85).toFixed(3);
        bookGlowRef.current.style.transform = `scale(${(0.85 + pulse * 0.45).toFixed(3)})`;
      }

      // 6. LIVRO 3D -> DOLLY-IN PIXEL-A-PIXEL EXATO NO VAN GOGH (SHARED MATCH-CUT MATH!)
      const baseRestScale = geom.slotW / NATIVE_BOOK_W;
      const heroOpenScale = isMobile
        ? Math.min(0.34, (geom.vw * 0.9) / NATIVE_BOOK_W)
        : Math.min(0.76, (geom.vw * 0.66) / NATIVE_BOOK_W);
      const sharedImgW = computeSharedMatchCutImgW(geom.vw, geom.vh);
      const targetFullScale = sharedImgW / BOOK_CELL_W;

      const receiveDip = Math.sin(clamp01(dp / 0.32) * Math.PI) * 26;
      const ascendT = easeInOutCubic(clamp01((dp - 0.22) / 0.34));
      // Termina dollyT em dp = 0.94 -> platô limpo de 6% em tela cheia antes do corte invisível!
      const dollyT = easeInOutQuart(clamp01((dp - 0.56) / 0.38));

      // Dissolve a sombra da lombada da página direita durante o dolly-in (zero faixa escura no match-cut!)
      if (rightSpineShadowRef.current) {
        rightSpineShadowRef.current.style.opacity = (1 - dollyT).toFixed(3);
      }

      if (bookCarrierRef.current) {
        const liftToCenterY = -ascendT * geom.slotOffsetY + receiveDip * (1 - dollyT);
        const scaleAfterAscend = baseRestScale + (heroOpenScale - baseRestScale) * ascendT;
        const scale = scaleAfterAscend + (targetFullScale - scaleAfterAscend) * dollyT;

        // Fórmula exata (multiplica por scale inteiro -> 0px de deslocamento residual em dollyT = 1!)
        const shiftToVanGoghX = -BOOK_VG_DX * scale * dollyT;
        const shiftToVanGoghY = -BOOK_VG_DY * scale * dollyT;

        bookCarrierRef.current.style.transform = `translate3d(${shiftToVanGoghX.toFixed(
          1
        )}px, ${(liftToCenterY + shiftToVanGoghY).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        bookCarrierRef.current.style.opacity = pastHandoff ? '0' : '1';
      }

      if (book3DRef.current) {
        const swayZ = Math.sin(clamp01(dp / 0.36) * Math.PI) * 7;
        const rx = 52 * (1 - ascendT);
        const rz = -11 * (1 - ascendT) + swayZ * (1 - ascendT);
        book3DRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(
          2
        )}deg)`;
        // Achata preserve-3d antes do zoom máximo para economizar VRAM da GPU!
        book3DRef.current.style.transformStyle = ascendT >= 0.995 ? 'flat' : 'preserve-3d';
      }
      if (bookSpineExtrasRef.current) {
        bookSpineExtrasRef.current.style.visibility = ascendT >= 0.96 ? 'hidden' : 'visible';
      }

      if (stickyStageRef.current) {
        stickyStageRef.current.style.pointerEvents = pastHandoff ? 'none' : 'auto';
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible && !rafId) {
          // Snap imediato ao acordar para evitar salto ao voltar subindo o scroll!
          smoothDiveP = computeRawDiveP();
          prev = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '500px 0px 500px 0px' }
    );
    obs.observe(track);
    window.addEventListener('resize', measureGeometry, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', measureGeometry);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointerRef.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };

  const handlePointerLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
  };

  const handleCycleMasters = () => {
    setIsSwapping(true);
    window.setTimeout(() => {
      setGroupOffset((v) => (v === 0 ? 4 : 0));
      setIsSwapping(false);
    }, 220);
  };

  const rightPageMasters = [
    MASTER_ARTISTS[0],
    MASTER_ARTISTS[1],
    MASTER_ARTISTS[2],
    MASTER_ARTISTS[3],
  ];
  const leftPageMasters = [
    MASTER_ARTISTS[4],
    MASTER_ARTISTS[5],
    MASTER_ARTISTS[6],
    MASTER_ARTISTS[7],
  ];

  return (
    <div
      ref={trackRef}
      data-ambient-stop="salon"
      className="relative z-30 h-[300svh] w-full motion-reduce:h-auto sm:h-[360svh] md:h-[420svh]"
    >
      <div
        ref={stickyStageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(4.5rem+env(safe-area-inset-top))] text-[#1a1714] sm:pb-6 sm:pt-20 md:pb-8 md:pt-24"
      >
        <div
          ref={stageRef}
          className="relative mx-auto flex min-h-0 w-full max-w-[1540px] flex-1 flex-col items-center justify-center overflow-visible px-4 md:px-8 lg:px-10"
        >
          {/* 4 OBRAS-FOLHAS FLUTUANTES COM MOLDURA BARROCA ARABESCO 4 CM REAL */}
          {FLOATING_SLOT_SPECS.map((spec, idx) => {
            const master = visibleMasters[idx];
            const isHov = hoveredIdx === idx;
            return (
              <div
                key={spec.id}
                data-portal-slot={spec.id}
                style={{
                  zIndex: isHov ? 60 : spec.zIndex,
                  ['--slot-left-m' as string]: spec.leftMobile,
                  ['--slot-top-m' as string]: spec.topMobile,
                  ['--slot-left-d' as string]: spec.leftDesktop,
                  ['--slot-top-d' as string]: spec.topDesktop,
                }}
                className={`absolute left-[var(--slot-left-m)] top-[var(--slot-top-m)] -translate-x-1/2 -translate-y-1/2 sm:left-[var(--slot-left-d)] sm:top-[var(--slot-top-d)] ${spec.sizeClass}`}
              >
                <div
                  ref={(el) => {
                    floatInnerRefs.current[idx] = el;
                  }}
                  style={{
                    transform: `perspective(1300px) rotateX(${spec.rotX}deg) rotateY(${spec.rotY}deg) rotateZ(${spec.rotZ}deg)`,
                  }}
                  className="will-change-transform"
                >
                  <button
                    type="button"
                    data-cursor="Escolher"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() => onPickMaster(master.id)}
                    aria-label={`Escolher escola ${master.name}`}
                    style={{
                      opacity: introActive || isSwapping ? 0 : 1,
                      // ZERO blink no handoff da abertura (só anima opacity no swap manual!)
                      transition: isSwapping ? 'opacity 220ms ease' : 'none',
                    }}
                    className="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ae78]"
                  >
                    <MuseumFrame frameId="gold" shadowVariant="light">
                      <img
                        src={master.image}
                        alt={`Obra estilo ${master.name}`}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </MuseumFrame>

                    <div
                      className={`pointer-events-none absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[3px] border border-[#1a1714]/12 bg-[#f4f2eb]/96 px-3.5 py-1.5 text-center shadow-lg backdrop-blur-md transition-all duration-200 ${
                        isHov ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                      }`}
                    >
                      <span className="block font-display text-[13.5px] font-medium leading-tight text-[#1a1714]">
                        {master.name}
                      </span>
                      <span className="mono mt-0.5 block text-[9.5px] uppercase tracking-[0.16em] text-[#6e6659]">
                        {master.era}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            );
          })}

          {/* NÚCLEO CENTRAL: TÍTULO + LIVRO 3D 4× RETINA */}
          <div className="relative z-40 flex flex-col items-center text-center">
            <div ref={titleWrapRef} className="max-w-2xl px-4 will-change-transform lg:max-w-3xl">
              <h1 className="headline-1 text-[#1a1714] max-sm:text-[clamp(2rem,8.6vw,2.65rem)] max-sm:leading-[0.98]">
                Oito mestres,
                <br />
                <span className="editorial-italic">uma única memória.</span>
              </h1>
            </div>

            <div
              ref={bookSlotRef}
              aria-hidden="true"
              className="relative z-20 mt-6 flex h-[112px] w-[196px] select-none items-center justify-center min-[390px]:mt-7 min-[390px]:h-[124px] min-[390px]:w-[216px] sm:mt-16 sm:h-[148px] sm:w-[262px] lg:mt-20 lg:h-[172px] lg:w-[306px]"
            >
              <div
                ref={bookGlowRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute -inset-24 rounded-full bg-[radial-gradient(circle,rgba(206,168,94,0.34)_0%,rgba(206,168,94,0.08)_45%,transparent_72%)]"
              />

              <div
                ref={bookCarrierRef}
                className="shrink-0"
                style={{
                  perspective: '4400px',
                  transform: 'scale(0.245)',
                }}
              >
                <div
                  ref={book3DRef}
                  className="relative h-[704px] w-[1248px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: 'rotateX(52deg) rotateZ(-11deg)',
                  }}
                >
                  {/* EXTRUSÃO 3D FÍSICA DO LIVRO: Capa dura fina de linho + Bloco grosso de 200+ folhas algodão empilhadas + Cabeceado costurado */}
                  <div
                    ref={bookSpineExtrasRef}
                    className="pointer-events-none absolute inset-0"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Sombra suave de contato na mesa de travertino (sem bloco preto gigante!) */}
                    <div
                      className="absolute -inset-x-[24px] -inset-y-[18px] rounded-[24px] bg-[#1a1714]/26 blur-[34px]"
                      style={{ transform: 'translateZ(-58px) translateY(22px)' }}
                    />

                    {/* CAPA DURA DE LINHO ESPRESSO (encaixada rente ao bloco de folhas: apenas 14px de sobra real!) */}
                    <div
                      className="absolute -inset-x-[14px] -inset-y-[12px] rounded-[12px] border-[3px] border-[#c8ae78]/45"
                      style={{
                        transform: 'translateZ(-46px)',
                        transformStyle: 'preserve-3d',
                        background:
                          'linear-gradient(135deg, #2c261f 0%, #1d1915 52%, #29231c 100%)',
                        boxShadow: '0 8px 24px rgba(18,15,12,0.34)',
                      }}
                    >
                      {/* Borda frontal fina da própria capa dura (10px de papelão entelado — elegante, nunca um bloco preto!) */}
                      <div
                        className="absolute inset-x-0 top-full h-[10px] rounded-b-[4px]"
                        style={{
                          transformOrigin: 'top center',
                          transform: 'rotateX(-90deg)',
                          background:
                            'linear-gradient(180deg, #322b23 0%, #1e1a15 55%, #14110e 100%)',
                          borderBottom: '1px solid rgba(200,174,120,0.35)',
                        }}
                      />
                      {/* Borda lateral direita fina da capa dura */}
                      <div
                        className="absolute inset-y-0 left-full w-[10px]"
                        style={{
                          transformOrigin: 'left center',
                          transform: 'rotateY(90deg)',
                          background: 'linear-gradient(90deg, #2a241d 0%, #191511 100%)',
                        }}
                      />
                      {/* Borda lateral esquerda fina da capa dura */}
                      <div
                        className="absolute inset-y-0 right-full w-[10px]"
                        style={{
                          transformOrigin: 'right center',
                          transform: 'rotateY(-90deg)',
                          background: 'linear-gradient(270deg, #26201a 0%, #15120e 100%)',
                        }}
                      />
                    </div>

                    {/* BLOCO FRONTAL DE FOLHAS EMPILHADAS (46px de papel algodão estriado — vista principal da câmera!) */}
                    <div
                      className="absolute inset-x-[2px] top-full flex h-[46px] overflow-hidden rounded-b-[4px]"
                      style={{
                        transformOrigin: 'top center',
                        transform: 'rotateX(-90deg)',
                        boxShadow: 'inset 0 -4px 10px rgba(26,23,20,0.22)',
                      }}
                    >
                      {/* Metade esquerda do bloco de folhas */}
                      <div
                        className="relative h-full w-1/2"
                        style={{
                          backgroundImage:
                            'linear-gradient(90deg, rgba(26,23,20,0.14) 0%, rgba(255,252,244,0.18) 28%, rgba(255,252,244,0.06) 82%, rgba(26,23,20,0.34) 100%), repeating-linear-gradient(to bottom, #f7f3ea 0px, #f7f3ea 2px, #dfd6c4 2px, #dfd6c4 3.5px, #eee8db 3.5px, #eee8db 5.5px, #cec2ab 5.5px, #cec2ab 6.5px)',
                        }}
                      />
                      {/* Metade direita do bloco de folhas */}
                      <div
                        className="relative h-full w-1/2"
                        style={{
                          backgroundImage:
                            'linear-gradient(90deg, rgba(26,23,20,0.34) 0%, rgba(255,252,244,0.12) 18%, rgba(255,252,244,0.22) 72%, rgba(26,23,20,0.12) 100%), repeating-linear-gradient(to bottom, #f8f5ed 0px, #f8f5ed 2px, #e1d8c6 2px, #e1d8c6 3.5px, #f0eae0 3.5px, #f0eae0 5.5px, #d1c6b0 5.5px, #d1c6b0 6.5px)',
                        }}
                      />
                      {/* Cabeceado de seda costurado (headband) na lombada central */}
                      <div
                        className="absolute inset-y-0 left-1/2 w-[26px] -translate-x-1/2"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(26,22,18,0.68) 0%, #3a3228 24%, #201b16 50%, #3a3228 76%, rgba(26,22,18,0.68) 100%)',
                        }}
                      >
                        <div
                          className="absolute inset-x-[3px] top-[2px] h-[9px] rounded-b-[4px]"
                          style={{
                            backgroundImage:
                              'repeating-linear-gradient(90deg, #e7decb 0px, #e7decb 3px, #b8944f 3px, #b8944f 6px)',
                          }}
                        />
                      </div>
                    </div>

                    {/* BLOCO LATERAL ESQUERDO DE FOLHAS EMPILHADAS (fore-edge esquerda) */}
                    <div
                      className="absolute inset-y-[2px] right-full w-[46px]"
                      style={{
                        transformOrigin: 'right center',
                        transform: 'rotateY(-90deg)',
                        backgroundImage:
                          'linear-gradient(180deg, rgba(26,23,20,0.12) 0%, rgba(255,252,244,0.12) 50%, rgba(26,23,20,0.22) 100%), repeating-linear-gradient(to left, #f5f1e7 0px, #f5f1e7 2px, #dad0bd 2px, #dad0bd 3.5px, #eae3d5 3.5px, #eae3d5 5.5px, #c8bca4 5.5px, #c8bca4 6.5px)',
                      }}
                    />

                    {/* BLOCO LATERAL DIREITO DE FOLHAS EMPILHADAS (fore-edge direita) */}
                    <div
                      className="absolute inset-y-[2px] left-full w-[46px]"
                      style={{
                        transformOrigin: 'left center',
                        transform: 'rotateY(90deg)',
                        backgroundImage:
                          'linear-gradient(180deg, rgba(26,23,20,0.08) 0%, rgba(255,252,244,0.2) 50%, rgba(26,23,20,0.18) 100%), repeating-linear-gradient(to right, #f8f5ed 0px, #f8f5ed 2px, #ded5c3 2px, #ded5c3 3.5px, #efe9dc 3.5px, #efe9dc 5.5px, #cfc3ac 5.5px, #cfc3ac 6.5px)',
                      }}
                    />

                    {/* FOLHAS ESCALONADAS SOB A PÁGINA ABERTA (dá leitura orgânica de múltiplas páginas por cima!) */}
                    <div
                      className="absolute -inset-x-[4px] inset-y-[2px] rounded-[6px] border border-[#c7bca7] bg-[#efe9dc]"
                      style={{ transform: 'translateZ(-4px)' }}
                    />
                    <div
                      className="absolute -inset-x-[7px] inset-y-[4px] rounded-[6px] border border-[#beb29c] bg-[#e6decb]"
                      style={{ transform: 'translateZ(-9px)' }}
                    />
                  </div>

                  {/* Miolo esquerdo em ALTA RESOLUÇÃO 4× — 100% OPACO com curvatura de lombada */}
                  <div className="absolute bottom-0 left-0 top-0 w-1/2 overflow-hidden rounded-l-[6px] border-y-[2px] border-l-[2px] border-[#c8bea8] bg-[#f5f1e8] p-8">
                    <div className="grid h-full grid-cols-2 grid-rows-2 gap-6">
                      {leftPageMasters.map((m) => (
                        <img
                          key={m.id}
                          src={m.image}
                          alt=""
                          decoding="async"
                          className="h-full w-full rounded-[4px] object-cover ring-1 ring-[#1a1714]/12"
                        />
                      ))}
                    </div>
                    {/* Curvatura orgânica da página mergulhando na costura central */}
                    <div
                      className="pointer-events-none absolute inset-y-0 right-0 w-36"
                      style={{
                        background:
                          'linear-gradient(270deg, rgba(26,22,17,0.34) 0%, rgba(26,22,17,0.13) 22%, rgba(255,253,248,0.28) 54%, transparent 100%)',
                      }}
                    />
                  </div>

                  {/* Miolo direito em ALTA RESOLUÇÃO 4× — Van Gogh nítido 100% OPACO! */}
                  <div className="absolute bottom-0 right-0 top-0 w-1/2 overflow-hidden rounded-r-[6px] border-y-[2px] border-r-[2px] border-[#c8bea8] bg-[#f7f4ec] p-8">
                    <div className="grid h-full grid-cols-2 grid-rows-2 gap-6">
                      {rightPageMasters.map((m) => (
                        <img
                          key={m.id}
                          src={m.image}
                          alt=""
                          decoding="async"
                          className="h-full w-full rounded-[4px] object-cover ring-1 ring-[#1a1714]/12"
                        />
                      ))}
                    </div>
                    <div
                      ref={rightSpineShadowRef}
                      className="pointer-events-none absolute inset-y-0 left-0 w-36"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(26,22,17,0.34) 0%, rgba(26,22,17,0.13) 22%, rgba(255,253,248,0.32) 54%, transparent 100%)',
                      }}
                    />
                  </div>

                  {/* Sombra dinâmica projetada pela folha que está virando sobre o miolo */}
                  <div
                    ref={idleLeafCastShadowRef}
                    style={{ opacity: 0, transform: 'translateZ(1px)' }}
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-56 -ml-28 bg-gradient-to-r from-transparent via-[#1a1611]/55 to-transparent blur-md"
                  />

                  {/* FOLHA ÚNICA DE REPOUSO 100% OPACA DUPLA-FACE (RECTO + VERSO — ZERO FANTASMA TRANSLÚCIDO!) */}
                  <div
                    ref={idleLeafRef}
                    style={{
                      visibility: 'hidden',
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute bottom-0 right-0 top-0 z-20 w-1/2"
                  >
                    {/* FRENTE (RECTO): papel algodão 100% sólido */}
                    <div
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      className="absolute inset-0 overflow-hidden rounded-r-[6px] border-[2px] border-[#c8bea8] bg-[#f7f4ec] p-8 shadow-[0_14px_38px_rgba(23,22,18,0.18)]"
                    >
                      <div className="grid h-full grid-cols-2 grid-rows-2 gap-6">
                        {rightPageMasters.map((m) => (
                          <img
                            key={`recto-${m.id}`}
                            src={m.image}
                            alt=""
                            decoding="async"
                            className="h-full w-full rounded-[4px] object-cover ring-1 ring-[#1a1714]/12"
                          />
                        ))}
                      </div>
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 w-28"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(26,22,17,0.28) 0%, rgba(255,253,248,0.2) 45%, transparent 100%)',
                        }}
                      />
                      <div
                        ref={idleLeafFrontShadeRef}
                        style={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-0 bg-[#1a1611]"
                      />
                    </div>

                    {/* VERSO (BACKFACE): lado de trás verdadeiro da folha, 100% sólido e nunca espelhado! */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-[6px] border-[2px] border-[#c8bea8] bg-[#f5f1e8] p-8 shadow-[0_14px_38px_rgba(23,22,18,0.18)]"
                    >
                      <div className="grid h-full grid-cols-2 grid-rows-2 gap-6">
                        {leftPageMasters.map((m) => (
                          <img
                            key={`verso-${m.id}`}
                            src={m.image}
                            alt=""
                            decoding="async"
                            className="h-full w-full rounded-[4px] object-cover ring-1 ring-[#1a1714]/12"
                          />
                        ))}
                      </div>
                      <div
                        className="pointer-events-none absolute inset-y-0 right-0 w-28"
                        style={{
                          background:
                            'linear-gradient(270deg, rgba(26,22,17,0.28) 0%, rgba(255,253,248,0.2) 45%, transparent 100%)',
                        }}
                      />
                      <div
                        ref={idleLeafBackShadeRef}
                        style={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-0 bg-[#1a1611]"
                      />
                    </div>
                  </div>

                  {/* PÁGINA HEROICA DUPLA-FACE REAL (RECTO + VERSO — ZERO TEXTO ESPELHADO!) */}
                  <div
                    ref={heroTurnPageRef}
                    style={{
                      opacity: 0,
                      visibility: 'hidden',
                      transformOrigin: 'left center',
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute bottom-0 right-0 top-0 z-30 w-1/2"
                  >
                    {/* FRENTE (RECTO): Folha de rosto curatorial */}
                    <div
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      className="absolute inset-0 overflow-hidden rounded-r-[6px] border-[2px] border-[#c8bea8] bg-[#f5f1e8] p-8 shadow-[0_24px_64px_rgba(23,22,18,0.22)]"
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-[6px] border-[3px] border-[#8c6a32]/30 bg-[#ede7db] px-12 text-center">
                        <p className="font-sans text-[28px] font-medium uppercase tracking-[0.34em] text-[#6e6659]">
                          Atelier by Malta
                        </p>
                        <span className="my-8 block h-[3px] w-28 bg-[#8c6a32]/50" />
                        <p className="font-display text-[74px] font-normal italic leading-[0.98] text-[#1a1714]">
                          Oito Grandes
                          <br />
                          Mestres
                        </p>
                        <p className="mt-8 font-sans text-[24px] uppercase tracking-[0.26em] text-[#8c6a32]">
                          I · Vincent van Gogh
                        </p>
                      </div>
                      <div
                        ref={heroPageFoldShadeRef}
                        style={{ opacity: 0 }}
                        className="pointer-events-none absolute inset-0 bg-[#171612]"
                      />
                    </div>

                    {/* VERSO (BACKFACE): Colofão de arquivo virado corretamente quando passa de -90°! */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 overflow-hidden rounded-l-[6px] border-[2px] border-[#c8bea8] bg-[#efeae0] p-8 shadow-[0_24px_64px_rgba(23,22,18,0.18)]"
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-[6px] border-[2px] border-[#1a1714]/12 px-14 text-center">
                        <p className="font-sans text-[22px] font-medium uppercase tracking-[0.3em] text-[#8c6a32]">
                          Edição de Galeria
                        </p>
                        <span className="my-6 block h-[2px] w-20 bg-[#1a1714]/20" />
                        <p className="font-display text-[42px] italic leading-[1.2] text-[#4c453b]">
                          Papel Algodão 310g
                          <br />
                          Moldura Arabesco 4 cm
                        </p>
                      </div>
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#171612]/14 to-transparent" />
                    </div>
                  </div>

                  {/* Vinco sutil da costura central da lombada */}
                  <div
                    style={{ transform: 'translateZ(1px)' }}
                    className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-30 w-[3px] -translate-x-1/2 bg-[#1a1611]/45"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Linha de base arquitetônica */}
        <div
          ref={bottomBarRef}
          className="relative z-40 mx-auto mt-2 flex w-full max-w-[1440px] items-center justify-between gap-2 px-4 will-change-transform sm:grid sm:grid-cols-3 sm:items-end sm:gap-4 sm:px-6 md:px-10"
        >
          <div className="shrink-0 sm:justify-self-start">
            <button
              type="button"
              onClick={handleCycleMasters}
              className="group inline-flex min-h-[44px] items-center whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.1em] text-[#4c453b] transition-colors hover:text-[#1a1714] sm:min-h-0 sm:text-[10.5px] sm:tracking-[0.15em]"
            >
              <span className="inline-flex items-center gap-1.5 border-b border-[#1a1714]/25 pb-1 transition-colors group-hover:border-[#1a1714] sm:gap-2">
                <RefreshCw className={`h-3 w-3 shrink-0 ${isSwapping ? 'animate-spin' : ''}`} />
                <span>Outros 4 mestres</span>
                <span className="mono text-[9.5px] text-[#6e6659] sm:text-[10px]">
                  {groupOffset === 0 ? '01–04' : '05–08'}
                </span>
              </span>
            </button>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-1.5 whitespace-nowrap sm:hidden">
            <span className="mono text-[9px] uppercase tracking-[0.14em] text-[#6e6659]">
              Entrar no livro
            </span>
            <span aria-hidden="true" className="animate-cue-drift h-3.5 w-[1px] bg-[#8c6a32]/75" />
          </div>

          <div className="hidden flex-col items-center gap-2 sm:flex">
            <span aria-hidden="true" className="animate-cue-drift h-4 w-[1px] bg-[#8c6a32]/75" />
            <span className="mono text-[10px] uppercase tracking-[0.22em] text-[#6e6659]">
              Entrar no livro
            </span>
          </div>

          <div className="hidden sm:block" />
        </div>
      </div>
    </div>
  );
};
