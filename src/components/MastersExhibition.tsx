import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MASTER_ARTISTS, type MasterArtist } from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';
import { FRAME_IMG_W_RATIO, computeSharedMatchCutImgW } from '../utils/matchCutMath';

interface MastersExhibitionProps {
  selectedMasterId: string;
  onChooseMaster: (masterId: string) => void;
  onInspectMaster: (master: MasterArtist) => void;
  onActiveMasterChange?: (masterId: string) => void;
  onScrollToY?: (y: number) => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const PULL_FRACTION = 0.26;

export const MastersExhibition: React.FC<MastersExhibitionProps> = ({
  onChooseMaster,
  onInspectMaster,
  onActiveMasterChange,
  onScrollToY,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const rotundaViewportRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const topProgressRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDraggingRotunda, setIsDraggingRotunda] = useState(false);
  const activeIndexRef = useRef(0);
  const pointerRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });
  const dragRef = useRef({ active: false, startX: 0, startScrollY: 0, moved: 0 });
  const inViewRef = useRef(false);
  const smoothFloatRef = useRef(0);
  const smoothPullOutRef = useRef(0);
  const travelRef = useRef(3200);
  const touchSwipeRef = useRef({
    active: false,
    axis: 'pending' as 'pending' | 'x' | 'y',
    startX: 0,
    startY: 0,
    startScrollY: 0,
    startIndex: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    movedX: 0,
  });

  const total = MASTER_ARTISTS.length;
  const activeMaster = MASTER_ARTISTS[activeIndex] || MASTER_ARTISTS[0];

  useEffect(() => {
    onActiveMasterChange?.(activeMaster.id);
  }, [activeMaster.id, onActiveMasterChange]);

  const scrollToMasterIndex = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(total - 1, idx));
      const rect = track.getBoundingClientRect();
      const trackTopDoc = window.scrollY + rect.top;
      const stickyH = rotundaViewportRef.current?.offsetHeight || window.innerHeight || 860;
      const travel = Math.max(1, track.offsetHeight - stickyH);
      const targetFrac = PULL_FRACTION + (clamped / (total - 1)) * (1 - PULL_FRACTION);
      const targetY = trackTopDoc + targetFrac * travel;
      if (onScrollToY) {
        onScrollToY(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [onScrollToY, total]
  );

  // Navegação por teclado ArrowLeft / ArrowRight quando a Rotunda está ativa na viewport
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!inViewRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToMasterIndex(activeIndexRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToMasterIndex(activeIndexRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scrollToMasterIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let isVisible = false;
    let rafId = 0;
    let smoothFloat = 0;
    let smoothPullOut = 0;
    let prev = performance.now();

    // Dimensões em cache (ZERO forced layout reads no loop rAF!)
    const geom = {
      vw: window.innerWidth || 1280,
      vh: window.innerHeight || 860,
      travel: 3200,
      card0W: 330,
      card0CenterOffsetY: -18,
    };

    const measureGeometry = () => {
      const stickyH = rotundaViewportRef.current?.offsetHeight || window.innerHeight || 860;
      geom.vw = window.innerWidth || 1280;
      geom.vh = stickyH;
      geom.travel = Math.max(1, track.offsetHeight - stickyH);
      travelRef.current = geom.travel;
      const card0El = cardRefs.current[0];
      if (card0El) {
        geom.card0W = card0El.offsetWidth || 330;
        const parentRect = card0El.parentElement?.getBoundingClientRect();
        const vpRect = rotundaViewportRef.current?.getBoundingClientRect();
        if (parentRect && vpRect) {
          const parentMidY = parentRect.top - vpRect.top + parentRect.height * 0.5;
          geom.card0CenterOffsetY = parentMidY - vpRect.height * 0.5;
        }
      }
    };

    measureGeometry();

    const computeTrackMetrics = () => {
      const rect = track.getBoundingClientRect();
      const rawP = clamp01(-rect.top / geom.travel);
      const isLockedAtTop = rect.top <= 2;
      const pullOut = isLockedAtTop ? clamp01(rawP / PULL_FRACTION) : 0;
      const carouselP = clamp01((rawP - PULL_FRACTION) / (1 - PULL_FRACTION));
      inViewRef.current = isLockedAtTop && rawP < 0.99;

      return {
        isLockedAtTop,
        targetFloat: carouselP * (total - 1),
        pullOut,
      };
    };

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      const { isLockedAtTop, targetFloat, pullOut } = computeTrackMetrics();
      if (prefersReduced) {
        smoothFloat = targetFloat;
        smoothPullOut = 1;
      } else {
        smoothFloat += (targetFloat - smoothFloat) * Math.min(1, dt * 11);
        smoothPullOut += (pullOut - smoothPullOut) * Math.min(1, dt * 10);
      }

      smoothFloatRef.current = smoothFloat;
      smoothPullOutRef.current = smoothPullOut;

      const po = smoothPullOut;
      const easedPO = easeOutCubic(po);

      if (rotundaViewportRef.current) {
        rotundaViewportRef.current.style.opacity = isLockedAtTop || prefersReduced ? '1' : '0';
        rotundaViewportRef.current.style.pointerEvents = isLockedAtTop || prefersReduced ? 'auto' : 'none';
      }

      const chromeAlpha = prefersReduced ? 1 : easeOutCubic(clamp01((po - 0.50) / 0.46));
      if (topBarRef.current) {
        topBarRef.current.style.opacity = chromeAlpha.toFixed(3);
        topBarRef.current.style.transform = `translate3d(0, ${((1 - chromeAlpha) * -14).toFixed(1)}px, 0)`;
      }
      if (bottomBarRef.current) {
        bottomBarRef.current.style.opacity = chromeAlpha.toFixed(3);
        bottomBarRef.current.style.transform = `translate3d(0, ${((1 - chromeAlpha) * 20).toFixed(1)}px, 0)`;
      }

      const nearest = Math.max(0, Math.min(total - 1, Math.round(smoothFloat)));
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }

      if (topProgressRef.current) {
        const pct = clamp01(smoothFloat / (total - 1));
        topProgressRef.current.style.transform = `scaleX(${Math.max(0.06, pct)})`;
      }

      pointerRef.current.cx += (pointerRef.current.tx - pointerRef.current.cx) * Math.min(1, dt * 7);
      pointerRef.current.cy += (pointerRef.current.ty - pointerRef.current.cy) * Math.min(1, dt * 7);

      if (watermarkRef.current) {
        const frac = smoothFloat - nearest;
        const wmShift = -frac * 115;
        watermarkRef.current.style.transform = `translate3d(${wmShift.toFixed(1)}px, 0, 0)`;
        watermarkRef.current.style.opacity = chromeAlpha.toFixed(3);
      }

      const fullSpacing =
        geom.vw < 640
          ? geom.vw * 0.72
          : geom.vw < 1024
          ? Math.min(350, geom.vw * 0.42)
          : Math.min(430, geom.vw * 0.30);

      // Escala exata sincronizada pixel-a-pixel com LivingBookGallery!
      const sharedImgW = computeSharedMatchCutImgW(geom.vw, geom.vh);
      const matchCutScale = sharedImgW / (geom.card0W * FRAME_IMG_W_RATIO);
      const neighborsReveal = prefersReduced ? 1 : easeOutCubic(clamp01((po - 0.30) / 0.68));

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = i - smoothFloat;
        const absD = Math.abs(d);

        if (absD > 3.25) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const focusWeight = clamp01(1 - absD * 1.15);

        if (i === 0 && po < 0.999) {
          const pullScale = matchCutScale + (1.05 - matchCutScale) * easedPO;
          const pullY = -geom.card0CenterOffsetY * (1 - easedPO);
          const x = d * fullSpacing;
          const mouseRotY = pointerRef.current.cx * 8.5 * easedPO;
          const mouseRotX = -pointerRef.current.cy * 6.5 * easedPO;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${pullY.toFixed(
            1
          )}px, 0px) rotateX(${mouseRotX.toFixed(1)}deg) rotateY(${mouseRotY.toFixed(
            1
          )}deg) scale(${pullScale.toFixed(4)})`;
          el.style.opacity = '1';
          el.style.zIndex = '60';
          el.style.pointerEvents = po > 0.7 ? 'auto' : 'none';
          continue;
        }

        const x = d * fullSpacing * (0.55 + 0.45 * neighborsReveal);
        const arcDropY = Math.min(90, absD * absD * 15);
        const z = -absD * 185 - (1 - neighborsReveal) * 260;
        const baseRotY = Math.max(-52, Math.min(52, -d * 23));
        const baseRotZ = d * 2.2;

        const mouseRotY = pointerRef.current.cx * 8.5 * focusWeight;
        const mouseRotX = -pointerRef.current.cy * 6.5 * focusWeight;

        const scale = Math.max(0.68, 1.05 - absD * 0.16) * (0.76 + 0.24 * neighborsReveal);
        // Mantém molduras vizinhas sólidas e escultóricas (não fantasmas transparentes!)
        const opacity = clamp01(1 - Math.max(0, absD - 1.75) * 0.72) * neighborsReveal;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${arcDropY.toFixed(
          1
        )}px, ${z.toFixed(1)}px) rotateX(${mouseRotX.toFixed(1)}deg) rotateY(${(
          baseRotY + mouseRotY
        ).toFixed(1)}deg) rotateZ(${baseRotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(50 - absD * 10));
        el.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible && !rafId) {
          const m = computeTrackMetrics();
          smoothFloat = m.targetFloat;
          smoothPullOut = m.pullOut;
          smoothFloatRef.current = smoothFloat;
          smoothPullOutRef.current = smoothPullOut;
          prev = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '500px 0px 500px 0px' }
    );
    obs.observe(track);
    window.addEventListener('resize', measureGeometry, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', measureGeometry);
    };
  }, [total]);

  // Swipe horizontal tátil nativo no mobile/touch com trava de eixo + snap inteligente por velocidade e distância
  useEffect(() => {
    const viewport = rotundaViewportRef.current;
    if (!viewport) return;

    const getCardSpacing = () => {
      const vw = window.innerWidth || 390;
      return vw < 640 ? vw * 0.72 : Math.min(350, vw * 0.42);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if ((e.target as HTMLElement | null)?.closest('button[data-no-drag]')) return;
      const t = e.touches[0];
      touchSwipeRef.current = {
        active: true,
        axis: 'pending',
        startX: t.clientX,
        startY: t.clientY,
        startScrollY: window.scrollY,
        startIndex: activeIndexRef.current,
        lastX: t.clientX,
        lastTime: performance.now(),
        vx: 0,
        movedX: 0,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const sw = touchSwipeRef.current;
      if (!sw.active || e.touches.length !== 1) return;

      const t = e.touches[0];
      const dx = t.clientX - sw.startX;
      const dy = t.clientY - sw.startY;

      if (sw.axis === 'pending') {
        if (Math.hypot(dx, dy) < 10) return;
        if (
          Math.abs(dx) > Math.abs(dy) * 1.15 &&
          inViewRef.current &&
          smoothPullOutRef.current >= 0.72
        ) {
          sw.axis = 'x';
          sw.startScrollY = window.scrollY;
          sw.startX = t.clientX;
          sw.lastX = t.clientX;
          sw.lastTime = performance.now();
          sw.vx = 0;
          sw.movedX = 0;
          setIsDraggingRotunda(true);
        } else {
          sw.axis = 'y';
          sw.active = false;
          return;
        }
      }

      if (sw.axis === 'x') {
        if (!inViewRef.current || smoothPullOutRef.current < 0.72) {
          sw.active = false;
          sw.axis = 'pending';
          setIsDraggingRotunda(false);
          return;
        }
        e.preventDefault();

        const now = performance.now();
        const dtMs = Math.max(1, now - sw.lastTime);
        const stepDx = t.clientX - sw.lastX;
        sw.vx = sw.vx * 0.4 + (stepDx / dtMs) * 0.6;
        sw.lastX = t.clientX;
        sw.lastTime = now;

        const totalDx = t.clientX - sw.startX;
        sw.movedX = totalDx;

        const track = trackRef.current;
        if (track) {
          const cardSpacing = getCardSpacing();
          const travel = travelRef.current;
          const carouselTravel = travel * (1 - PULL_FRACTION);
          const scrollPerCard = carouselTravel / Math.max(1, total - 1);
          const trackTopDoc = window.scrollY + track.getBoundingClientRect().top;
          const minCarouselY = trackTopDoc + PULL_FRACTION * travel;
          const maxCarouselY = trackTopDoc + travel;
          const rawY = sw.startScrollY - (totalDx / cardSpacing) * scrollPerCard;
          const clampedY = Math.max(minCarouselY, Math.min(maxCarouselY, rawY));
          window.scrollTo({ top: clampedY, behavior: 'auto' });
        }
      }
    };

    const onTouchEnd = () => {
      const sw = touchSwipeRef.current;
      if (!sw.active) return;

      const wasHorizontal = sw.axis === 'x';
      const totalDx = sw.movedX;
      const vx = sw.vx;
      const startIndex = sw.startIndex;

      sw.active = false;
      sw.axis = 'pending';

      if (!wasHorizontal) return;
      setIsDraggingRotunda(false);

      const cardSpacing = getCardSpacing();
      const currentFloat = smoothFloatRef.current;
      let targetIdx = Math.round(currentFloat);

      if (targetIdx === startIndex) {
        if (vx < -0.28 || totalDx < -cardSpacing * 0.22) {
          targetIdx = startIndex + 1;
        } else if (vx > 0.28 || totalDx > cardSpacing * 0.22) {
          targetIdx = startIndex - 1;
        }
      } else {
        if (vx < -0.55 && targetIdx <= Math.floor(currentFloat)) {
          targetIdx = Math.ceil(currentFloat);
        } else if (vx > 0.55 && targetIdx >= Math.ceil(currentFloat)) {
          targetIdx = Math.floor(currentFloat);
        }
      }

      targetIdx = Math.max(0, Math.min(total - 1, targetIdx));
      scrollToMasterIndex(targetIdx);
    };

    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: false });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      viewport.removeEventListener('touchend', onTouchEnd);
      viewport.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [scrollToMasterIndex, total]);

  // Arraste horizontal tátil no palco 3D converte movimento lateral em navegação fluida na Rotunda!
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button[data-no-drag]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollY: window.scrollY,
      moved: 0,
    };
    setIsDraggingRotunda(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointerRef.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      dragRef.current.moved = Math.abs(dx);
      const nextY = Math.max(0, dragRef.current.startScrollY - dx * 2.1);
      window.scrollTo({ top: nextY, behavior: 'auto' });
    }
  };

  const handleStagePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingRotunda(false);
  };

  const handlePointerLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
    if (dragRef.current.active) {
      dragRef.current.active = false;
      setIsDraggingRotunda(false);
    }
  };

  return (
    <div
      id="rotunda"
      ref={trackRef}
      data-ambient-stop="rotunda"
      className="relative z-20 -mt-[100svh] h-[340svh] w-full motion-reduce:mt-0 motion-reduce:h-auto sm:h-[460svh] md:h-[510svh]"
    >
      <div
        ref={rotundaViewportRef}
        style={{ opacity: 0 }}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerLeave={handlePointerLeave}
        data-cursor={isDraggingRotunda ? 'Soltar' : 'Explorar'}
        className={`sticky top-0 flex h-[100svh] w-full touch-pan-y flex-col justify-between overflow-hidden bg-transparent px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(4.5rem+env(safe-area-inset-top))] text-[#1a1714] select-none sm:px-6 sm:pb-8 sm:pt-20 md:px-12 md:pb-10 md:pt-24 ${
          isDraggingRotunda ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Gravação arquitetônica silenciosa atrás da rotunda 3D */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[46%] z-0 flex -translate-y-1/2 justify-center overflow-hidden select-none"
        >
          <div ref={watermarkRef} style={{ opacity: 0 }} className="will-change-transform">
            <span className="whitespace-nowrap font-display text-[20vw] font-normal not-italic leading-none tracking-[-0.04em] text-[#1a1714]/[0.042] lg:text-[15vw]">
              {activeMaster.shortName}
            </span>
          </div>
        </div>

        {/* BARRA SUPERIOR LIMPA */}
        <div
          ref={topBarRef}
          style={{ opacity: 0 }}
          className="relative z-30 mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 will-change-transform"
        >
          <div
            aria-hidden="true"
            className="h-[1px] w-28 overflow-hidden bg-[#1a1714]/14 sm:w-36"
          >
            <div
              ref={topProgressRef}
              className="h-full w-full origin-left bg-[#8c6a32]"
              style={{ transform: 'scaleX(0.06)' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="mono mr-1.5 text-[11px] tracking-[0.18em] text-[#6e6659]">
              <span className="text-[#1a1714]">0{activeIndex + 1}</span> / 0{total}
            </span>
            <button
              type="button"
              data-no-drag="true"
              onClick={() => scrollToMasterIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Mestre anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1714]/18 text-[#1a1714] transition-colors hover:border-[#1a1714] hover:bg-[#1a1714] hover:text-[#efeae0] disabled:opacity-25 sm:h-8 sm:w-8"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              data-no-drag="true"
              onClick={() => scrollToMasterIndex(activeIndex + 1)}
              disabled={activeIndex === total - 1}
              aria-label="Próximo mestre"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1a1714]/18 text-[#1a1714] transition-colors hover:border-[#1a1714] hover:bg-[#1a1714] hover:text-[#efeae0] disabled:opacity-25 sm:h-8 sm:w-8"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* PALCO 3D CURVO */}
        <div
          className="relative z-20 flex flex-1 items-center justify-center"
          style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
        >
          {MASTER_ARTISTS.map((master, idx) => {
            const isCenter = idx === activeIndex;
            return (
              <div
                key={master.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ opacity: idx === 0 ? 1 : 0 }}
                className={`absolute left-1/2 top-1/2 w-[220px] -translate-x-1/2 -translate-y-1/2 min-[390px]:w-[248px] min-[430px]:w-[264px] sm:w-[270px] md:w-[300px] lg:w-[325px] xl:w-[350px] ${
                  idx === 0 ? '' : 'will-change-transform'
                }`}
              >
                <button
                  type="button"
                  data-cursor={isCenter ? 'Ver obra' : 'Centralizar'}
                  onClick={() => {
                    if (dragRef.current.moved > 8) return;
                    if (isCenter) {
                      onInspectMaster(master);
                    } else {
                      scrollToMasterIndex(idx);
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Ver detalhes da obra de ${master.name}`
                      : `Centralizar obra de ${master.name}`
                  }
                  className="group relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a1714]"
                >
                  <MuseumFrame frameId="gold" shadowVariant="light">
                    <img
                      src={master.image}
                      alt={`Obra estilo ${master.name}`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    {isCenter && (
                      <span className="pointer-events-none absolute right-2.5 top-2.5 hidden items-center rounded-full border border-[#efeae0]/25 bg-[#12110e]/75 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#efeae0] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 sm:inline-flex">
                        Ver detalhes
                      </span>
                    )}
                  </MuseumFrame>
                </button>
              </div>
            );
          })}
        </div>

        {/* CARTELA EM CARVÃO + CÁPSULA LIQUID GLASS CLARA */}
        <div
          ref={bottomBarRef}
          style={{ opacity: 0 }}
          className="relative z-30 flex flex-col items-center gap-3.5 text-center will-change-transform"
        >
          <div key={activeMaster.id} className="animate-modal-in">
            <h2 className="font-display text-[clamp(1.65rem,2.4vw,2.25rem)] font-normal not-italic leading-none tracking-[-0.025em] text-[#1a1714]">
              {activeMaster.name}
            </h2>
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 text-[#4c453b]">
              <span className="font-display text-[14.5px] italic">{activeMaster.era}</span>
              <span aria-hidden="true" className="text-[#1a1714]/25">
                ·
              </span>
              <span className="mono text-[10px] uppercase tracking-[0.18em] text-[#6e6659]">
                {activeMaster.shortTag}
              </span>
            </p>
          </div>

          <div
            className="flex items-center justify-center sm:hidden"
            role="tablist"
            aria-label="Escolher mestre"
          >
            {MASTER_ARTISTS.map((m, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-no-drag="true"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={m.name}
                  title={m.name}
                  onClick={() => scrollToMasterIndex(idx)}
                  className="flex h-6 items-center justify-center px-1.5"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive ? 'h-[3px] w-5 bg-[#1a1714]' : 'h-1.5 w-1.5 bg-[#1a1714]/25'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="liquid-glass-light flex h-[48px] w-full max-w-[348px] flex-nowrap items-center justify-between gap-1.5 rounded-full p-1.5 sm:inline-flex sm:h-[44px] sm:w-auto sm:max-w-none sm:justify-center sm:px-2 sm:py-0">
            <div className="hidden items-center gap-1.5 px-2.5 sm:flex" role="tablist" aria-label="Escolher mestre">
              {MASTER_ARTISTS.map((m, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-no-drag="true"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={m.name}
                    title={m.name}
                    onClick={() => scrollToMasterIndex(idx)}
                    className={`rounded-full transition-all duration-300 ${
                      isActive
                        ? 'h-[3px] w-5 bg-[#1a1714]'
                        : 'h-1.5 w-1.5 bg-[#1a1714]/25 hover:bg-[#1a1714]/65'
                    }`}
                  />
                );
              })}
            </div>

            <span aria-hidden="true" className="hidden h-4 w-[1px] bg-[#1a1714]/14 sm:inline-block" />

            <button
              type="button"
              data-no-drag="true"
              onClick={() => onInspectMaster(activeMaster)}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-full px-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#4c453b] transition-colors hover:bg-[#1a1714]/6 hover:text-[#1a1714] sm:h-8"
            >
              Detalhes
            </button>

            <span aria-hidden="true" className="h-4 w-[1px] shrink-0 bg-[#1a1714]/14 sm:hidden" />

            <button
              type="button"
              data-no-drag="true"
              onClick={() => onChooseMaster(activeMaster.id)}
              className="inline-flex h-9 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-[#1a1714] px-4 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#efeae0] transition-colors hover:bg-[#2b2923] max-[374px]:px-3 max-[374px]:tracking-[0.07em] sm:h-8 sm:flex-initial sm:px-4"
            >
              Pintar com {activeMaster.shortName}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
