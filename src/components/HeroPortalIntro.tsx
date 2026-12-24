import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { MASTER_ARTISTS } from '../data/atelierData';
import { FLOATING_SLOT_SPECS } from './LivingBookGallery';
import { MuseumFrame } from './MuseumFrame';

interface HeroPortalIntroProps {
  active: boolean;
  onLeadMasterChange: (idx: number) => void;
  onProgress: (p: number) => void;
  onComplete: () => void;
  onBuyNow?: () => void;
  onBuyNowComplete?: () => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// Mapeia o segundo exato do vídeo 4K para o mestre que está dentro da moldura naquele instante
function masterForVideoTime(tSec: number): number {
  if (tSec < 2.17) return 1; // Rembrandt
  if (tSec < 5.21) return 0; // Van Gogh
  if (tSec < 7.75) return 3; // Klimt
  return 4;                  // Monet
}

export const HeroPortalIntro: React.FC<HeroPortalIntroProps> = ({
  active,
  onLeadMasterChange,
  onProgress,
  onComplete,
  onBuyNow,
  onBuyNowComplete,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoLayerRef = useRef<HTMLDivElement>(null);
  const salonBackdropRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);

  const divingRef = useRef(false);
  const completedRef = useRef(false);
  const rafRef = useRef<number>(0);
  const buyTimerRef = useRef<number | null>(null);

  const [leadMasterIdx, setLeadMasterIdx] = useState(1);

  const handleBuyNowClick = () => {
    if (divingRef.current || completedRef.current) return;
    divingRef.current = true;
    completedRef.current = true;

    const v = videoRef.current;
    if (v) v.pause();

    onBuyNow?.();

    const root = rootRef.current;
    if (root) {
      root.style.transition = 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      root.style.pointerEvents = 'none';
      requestAnimationFrame(() => {
        if (rootRef.current) rootRef.current.style.opacity = '0';
      });
    }

    buyTimerRef.current = window.setTimeout(() => {
      onBuyNowComplete?.();
    }, 330);
  };

  // Calcula centro EXATO da moldura barroca no vídeo 16:9 sob object-cover object-top
  const computeFrameRect = (videoTimeSec: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const vidAspect = 16 / 9;
    const coverH = Math.max(vh, vw / vidAspect);
    const coverW = coverH * vidAspect;
    const alignX = vw < 640 ? 0.67 : 0.5;
    const offsetX = (vw - coverW) * alignX;
    const offsetY = 0;

    const tNorm = clamp01(videoTimeSec / 10);
    const fx = 0.6136 + (0.6366 - 0.6136) * tNorm;
    const fy = 0.3859 + (0.3752 - 0.3859) * tNorm;
    const fw = 0.16 + (0.1941 - 0.16) * tNorm;
    const fh = 0.36 + (0.4405 - 0.36) * tNorm;

    return {
      cx: offsetX + fx * coverW,
      cy: offsetY + fy * coverH,
      w: fw * coverW,
      h: fh * coverH,
    };
  };

  // Mesmos 4 mestres que ficarão flutuando na Seção I após o pouso
  const leafMasterIndices = [0, 1, 2, 3].map(
    (slot) => (leadMasterIdx + slot) % MASTER_ARTISTS.length
  );

  const triggerDive = () => {
    if (divingRef.current || completedRef.current) return;
    divingRef.current = true;

    window.scrollTo({ top: 0, behavior: 'auto' });

    const v = videoRef.current;
    const snapTime = v && Number.isFinite(v.currentTime) ? v.currentTime : 0;
    if (v) v.pause();

    const lead = masterForVideoTime(snapTime);
    setLeadMasterIdx(lead);
    onLeadMasterChange(lead);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 640;
    const rect = computeFrameRect(snapTime);

    const layer = videoLayerRef.current;
    const backdrop = salonBackdropRef.current;
    const ui = uiRef.current;

    if (layer) {
      layer.style.transformOrigin = `${rect.cx.toFixed(1)}px ${rect.cy.toFixed(1)}px`;
    }

    // Mede PIXEL-A-PIXEL os 4 slots finais do LivingBookGallery na tela atual!
    const measuredTargets = FLOATING_SLOT_SPECS.map((spec) => {
      const slotEl = document.querySelector(`[data-portal-slot="${spec.id}"]`) as HTMLElement | null;
      if (slotEl) {
        const r = slotEl.getBoundingClientRect();
        return {
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
          w: r.width,
          rotX: spec.rotX,
          rotY: spec.rotY,
          rotZ: spec.rotZ,
        };
      }
      return {
        cx: vw * (isMobile ? spec.leftMobileNum : spec.leftDesktopNum),
        cy: vh * (isMobile ? spec.topMobileNum : spec.topDesktopNum),
        w: isMobile ? (vw < 390 ? 78 : 86) : Math.min(218, vw * 0.16),
        rotX: spec.rotX,
        rotY: spec.rotY,
        rotZ: spec.rotZ,
      };
    });

    // Posições iniciais de abertura das 4 cartas GRANDES saindo do zoom no centro da tela!
    const startOffsets = isMobile
      ? [
          { ox: -vw * 0.105, oy: -vh * 0.08, startScale: 1.85, spinY: -20 },
          { ox: -vw * 0.045, oy:  vh * 0.09, startScale: 1.65, spinY: -14 },
          { ox:  vw * 0.045, oy:  vh * 0.09, startScale: 1.65, spinY:  14 },
          { ox:  vw * 0.105, oy: -vh * 0.08, startScale: 1.85, spinY:  20 },
        ]
      : [
          { ox: -vw * 0.14, oy: -vh * 0.06, startScale: 2.35, spinY: -28 },
          { ox: -vw * 0.05, oy:  vh * 0.08, startScale: 2.05, spinY: -18 },
          { ox:  vw * 0.05, oy:  vh * 0.08, startScale: 2.05, spinY:  18 },
          { ox:  vw * 0.14, oy: -vh * 0.06, startScale: 2.35, spinY:  28 },
        ];

    // Aplica a largura final uma única vez antes de iniciar o rAF (zero reflow por frame)
    measuredTargets.forEach((tgt, i) => {
      const leaf = leafRefs.current[i];
      if (leaf) leaf.style.width = `${tgt.w.toFixed(1)}px`;
    });

    const zoomDelta = isMobile ? 1.75 : 2.65;
    const startRotZ = isMobile ? 10 : 14;
    const durationMs = isMobile ? 1550 : 1850;
    const t0 = performance.now();

    const step = (now: number) => {
      const raw = clamp01((now - t0) / durationMs);

      // FASE A (0.00 -> 0.50): Zoom cinematográfico forte mergulhando DENTRO da moldura do vídeo 4K!
      const zoomT = easeInOutCubic(clamp01(raw / 0.52));
      if (layer) {
        const sc = 1 + zoomT * zoomDelta;
        const vAlpha = 1 - easeInOutCubic(clamp01((raw - 0.22) / 0.34));
        layer.style.transform = `perspective(1400px) scale(${sc.toFixed(4)})`;
        layer.style.opacity = vAlpha.toFixed(3);
      }

      if (backdrop) {
        const bgIn = easeOutCubic(clamp01((raw - 0.16) / 0.26));
        const bgOut = easeInOutCubic(clamp01((raw - 0.52) / 0.36));
        backdrop.style.opacity = (bgIn * (1 - bgOut)).toFixed(3);
      }

      if (ui) {
        ui.style.opacity = Math.max(0, 1 - raw * 6).toFixed(3);
      }

      for (let i = 0; i < 4; i++) {
        const leaf = leafRefs.current[i];
        if (!leaf) continue;

        const tgt = measuredTargets[i];
        const st = startOffsets[i];

        const delay = i * 0.04;
        const lt = clamp01((raw - (0.14 + delay)) / (0.84 - delay));
        const fly = easeOutQuart(lt);

        const originX = vw * 0.5 + st.ox;
        const originY = vh * 0.48 + st.oy;

        const curX = originX + (tgt.cx - originX) * fly;
        const curY = originY + (tgt.cy - originY) * fly;

        const curScale = st.startScale + (1 - st.startScale) * fly;
        const curRotX = (1 - fly) * 10 + tgt.rotX * fly;
        const curRotY = (1 - fly) * st.spinY + tgt.rotY * fly;
        const curRotZ = (1 - fly) * (i < 2 ? -startRotZ : startRotZ) + tgt.rotZ * fly;
        const alphaIn = easeOutCubic(clamp01(lt / 0.22));

        leaf.style.opacity = alphaIn.toFixed(3);
        leaf.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
          2
        )}px, 0) translate(-50%, -50%) perspective(1300px) rotateX(${curRotX.toFixed(
          2
        )}deg) rotateY(${curRotY.toFixed(2)}deg) rotateZ(${curRotZ.toFixed(
          2
        )}deg) scale(${curScale.toFixed(4)})`;
      }

      // FASE C (0.40 -> 0.90): A parede grafitada, o título e o Livro 3D surgem suavemente por trás das 4 cartas!
      const siteReveal = easeOutCubic(clamp01((raw - 0.38) / 0.52));
      onProgress(siteReveal);

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        completedRef.current = true;
        onProgress(1);
        onComplete();
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (!active) return;

    divingRef.current = false;
    completedRef.current = false;
    onProgress(0);

    if (rootRef.current) {
      rootRef.current.style.transition = '';
      rootRef.current.style.opacity = '1';
      rootRef.current.style.pointerEvents = '';
    }
    if (videoLayerRef.current) {
      videoLayerRef.current.style.transform = 'perspective(1400px) scale(1)';
      videoLayerRef.current.style.opacity = '1';
    }
    if (salonBackdropRef.current) salonBackdropRef.current.style.opacity = '0';
    if (uiRef.current) uiRef.current.style.opacity = '1';
    leafRefs.current.forEach((el) => {
      if (el) el.style.opacity = '0';
    });

    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    const onTimeUpdate = () => {
      if (!v) return;
      const dur = v.duration || 10;
      const pct = clamp01(v.currentTime / dur);
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.005, pct)})`;
      }
      if (!divingRef.current && v.currentTime >= dur - 0.45) {
        triggerDive();
      }
    };

    const onEnded = () => {
      if (!divingRef.current) triggerDive();
    };

    let touchStartY = 0;
    let touchOnButton = false;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!divingRef.current && e.deltaY > 14) {
        triggerDive();
      }
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
      touchOnButton = Boolean((e.target as HTMLElement | null)?.closest('button'));
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = touchStartY - (e.touches[0]?.clientY ?? touchStartY);
      if (touchOnButton && Math.abs(dy) < 10) return;
      e.preventDefault();
      if (!divingRef.current && dy > 24) {
        triggerDive();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter' || e.key === 'PageDown') {
        e.preventDefault();
        if (!divingRef.current) triggerDive();
      }
    };

    v?.addEventListener('timeupdate', onTimeUpdate);
    v?.addEventListener('ended', onEnded);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (buyTimerRef.current !== null) window.clearTimeout(buyTimerRef.current);
      v?.removeEventListener('timeupdate', onTimeUpdate);
      v?.removeEventListener('ended', onEnded);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      ref={rootRef}
      aria-label="Abertura cinematográfica Atelier by Malta"
      className="fixed inset-0 z-[10000] overflow-hidden"
    >
      {/* Fundo travertino creme #ded8cc para ponte limpa entre o vídeo 4K e o Salão claro */}
      <div
        ref={salonBackdropRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-0 bg-[#ded8cc]"
      />

      {/* Vídeo 4K UHD com zoom forte cravado no centro da moldura */}
      <div
        ref={videoLayerRef}
        className="absolute inset-0 z-10 h-full w-full bg-[#11100d] will-change-transform"
      >
        <video
          ref={videoRef}
          src="/videos/hero_v6d_4k.mp4"
          poster="/assets/hero_v6_poster.webp"
          autoPlay
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-[67%_0%] sm:object-top"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#0f0e0b]/80 via-[#0f0e0b]/30 to-transparent sm:h-40 sm:from-[#0f0e0b]/45 sm:via-transparent"
        />
      </div>

      {/* 4 CARTAS-OBRAS COM MOLDURA ARABESCO REAL: shadowVariant="light" idêntico ao Salão (zero salto!) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {leafMasterIndices.map((mIdx, i) => {
          const master = MASTER_ARTISTS[mIdx];
          const spec = FLOATING_SLOT_SPECS[i];
          return (
            <div
              key={i}
              ref={(el) => {
                leafRefs.current[i] = el;
              }}
              style={{ opacity: 0, zIndex: spec.zIndex }}
              className="absolute left-0 top-0 will-change-transform"
            >
              <MuseumFrame frameId="gold" shadowVariant="light">
                <img src={master.image} alt="" className="h-full w-full object-cover" />
              </MuseumFrame>
            </div>
          );
        })}
      </div>

      {/* Controles discretos na base com respiro limpo acima do filete */}
      <div
        ref={uiRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] sm:gap-2.5 sm:px-6 sm:pb-9"
      >
        <button
          type="button"
          onClick={handleBuyNowClick}
          className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#f2efe8]/28 bg-[#12120e]/60 px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#f2efe8] backdrop-blur-md transition-all hover:border-[#f2efe8] hover:bg-[#f2efe8] hover:text-[#161511] sm:h-[42px] sm:min-h-[42px]"
        >
          <span>Compre agora</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <div className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#f2efe8]/80">
          <span className="sm:hidden">ou deslize para atravessar</span>
          <span className="hidden sm:inline">ou role para atravessar o quadro</span>
          <ArrowDown className="animate-cue-drift h-3 w-3 text-[#c8ae78]" />
        </div>
      </div>

      {/* Filete fino de progresso do vídeo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[1.5px] bg-[#f2efe8]/15"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-[#c8ae78]"
          style={{ transform: 'scaleX(0.005)' }}
        />
      </div>
    </div>
  );
};
