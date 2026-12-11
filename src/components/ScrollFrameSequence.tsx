import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

export interface WordToken {
  text: string;
  italic?: boolean;
  lineBreakBefore?: boolean;
}

export interface ScrollWordAct {
  id: string;
  start: number;
  end: number;
  words: WordToken[];
  align?: 'bottom-left' | 'bottom-center';
  initialVisible?: boolean;
  scrollCueText?: string;
  stayUntilEnd?: boolean;
  cta?: {
    label: string;
    onClick: () => void;
  };
}

interface ScrollFrameSequenceProps {
  frameBaseUrl: string;
  frameCount: number;
  posterSrc: string;
  heightClass?: string;
  acts: ScrollWordAct[];
  eyebrow?: string;
  tone?: 'light' | 'dark';
  preloadImmediately?: boolean;
}

function padFrame(n: number): string {
  return String(n).padStart(4, '0');
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

type FrameSource = ImageBitmap | HTMLImageElement;

export const ScrollFrameSequence: React.FC<ScrollFrameSequenceProps> = ({
  frameBaseUrl,
  frameCount,
  posterSrc,
  heightClass = 'h-[300svh] lg:h-[360svh]',
  acts,
  eyebrow,
  tone = 'light',
  preloadImmediately = true,
}) => {
  const isLightTone = tone === 'light';
  const containerRef = useRef<HTMLDivElement>(null);
  const actCounterRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const bitmapsRef = useRef<(FrameSource | null)[]>(new Array(frameCount).fill(null));
  const shouldLoadRef = useRef<boolean>(preloadImmediately);

  const actContainerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const actCtaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const actCtaBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const actScrollCueRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordSpanRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const barFillRef = useRef<HTMLDivElement>(null);

  // Carregamento progressivo OFF-THREAD com resizeWidth adaptativo (proteção total contra OOM no iOS/mobile!)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let started = false;
    const isMobileDevice = window.innerWidth <= 768;
    const step = isMobileDevice ? 2 : 1; // mobile carrega 120 frames suaves (metade da banda e RAM)
    const targetResizeW = Math.min(
      1600,
      Math.max(640, Math.ceil(window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.5)))
    );

    const startLoading = () => {
      if (started || cancelled) return;
      started = true;

      const queue: number[] = [];
      const seen = new Set<number>();

      // Onda 1: keyframes a cada 8 frames
      for (let i = 0; i < frameCount; i += 8) {
        queue.push(i);
        seen.add(i);
      }
      // Onda 2: frames pares
      for (let i = 0; i < frameCount; i += 2) {
        if (!seen.has(i)) {
          queue.push(i);
          seen.add(i);
        }
      }
      // Onda 3: ímpares (apenas em desktop)
      if (step === 1) {
        for (let i = 0; i < frameCount; i++) {
          if (!seen.has(i)) queue.push(i);
        }
      }

      let cursor = 0;
      const CONCURRENCY = 4;
      const hasBitmap = typeof createImageBitmap === 'function';

      const loadNext = async () => {
        while (!cancelled && cursor < queue.length) {
          const idx = queue[cursor++];
          const url = `${frameBaseUrl}${padFrame(idx + 1)}.webp`;
          try {
            if (hasBitmap) {
              const res = await fetch(url);
              if (!res.ok || cancelled) continue;
              const blob = await res.blob();
              if (cancelled) continue;
              const bmp = await createImageBitmap(blob, {
                resizeWidth: targetResizeW,
                resizeQuality: 'medium',
              });
              if (cancelled) {
                bmp.close();
                return;
              }
              bitmapsRef.current[idx] = bmp;
            } else {
              await new Promise<void>((resolve) => {
                const img = new Image();
                img.decoding = 'async';
                img.onload = () => {
                  if (!cancelled) bitmapsRef.current[idx] = img;
                  resolve();
                };
                img.onerror = () => resolve();
                img.src = url;
              });
            }
          } catch {
            // ignora erro isolado
          }
        }
      };

      for (let w = 0; w < CONCURRENCY; w++) {
        void loadNext();
      }
    };

    if (shouldLoadRef.current) {
      startLoading();
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startLoading();
            obs.disconnect();
          }
        },
        { rootMargin: '1200px 0px 1200px 0px' }
      );
      obs.observe(el);
      return () => {
        cancelled = true;
        obs.disconnect();
        bitmapsRef.current.forEach((src, i) => {
          if (src && 'close' in src) src.close();
          bitmapsRef.current[i] = null;
        });
      };
    }

    return () => {
      cancelled = true;
      bitmapsRef.current.forEach((src, i) => {
        if (src && 'close' in src) src.close();
        bitmapsRef.current[i] = null;
      });
    };
  }, [frameBaseUrl, frameCount]);

  // Motor 60/120fps com pausa REAL de rAF fora da viewport e zero forced reflow no tick
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const posterImg = new Image();
    posterImg.src = posterSrc;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer =
      window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    let sectionTop = 0;
    let scrollable = 1;
    let smoothP = 0;
    let initializedP = false;
    let lastDrawnKey = '';
    let isVisible = true;
    let rafId = 0;

    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    if (hasFinePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const drawCoverOnce = (
      targetCtx: CanvasRenderingContext2D,
      cw: number,
      ch: number,
      src: FrameSource
    ) => {
      const iw = 'naturalWidth' in src ? src.naturalWidth : src.width;
      const ih = 'naturalHeight' in src ? src.naturalHeight : src.height;
      if (!iw || !ih) return;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;
      targetCtx.imageSmoothingEnabled = true;
      targetCtx.imageSmoothingQuality = 'high';
      targetCtx.drawImage(src, dx, dy, dw, dh);
    };

    const measure = () => {
      const rect = container.getBoundingClientRect();
      sectionTop = rect.top + window.scrollY;
      scrollable = Math.max(1, container.offsetHeight - window.innerHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cRect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(cRect.width * dpr));
      const h = Math.max(1, Math.floor(cRect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnKey = '';
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener('resize', measure, { passive: true });

    const findNearestLoaded = (idx: number): { src: FrameSource; key: string } | null => {
      const arr = bitmapsRef.current;
      if (arr[idx]) return { src: arr[idx]!, key: `f-${idx}` };
      for (let d = 1; d < 32; d++) {
        if (idx - d >= 0 && arr[idx - d]) return { src: arr[idx - d]!, key: `f-${idx - d}` };
        if (idx + d < frameCount && arr[idx + d]) return { src: arr[idx + d]!, key: `f-${idx + d}` };
      }
      if (posterImg.complete && posterImg.naturalWidth > 0) {
        return { src: posterImg, key: 'poster' };
      }
      return null;
    };

    const hiddenFlags = new Array(acts.length).fill(false);
    let prevTime = performance.now();

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const tSec = now * 0.001;

      const rawP = clamp01((window.scrollY - sectionTop) / scrollable);
      if (!initializedP || prefersReducedMotion) {
        smoothP = rawP;
        initializedP = true;
      } else {
        const alpha = 1 - Math.exp(-16 * dt);
        smoothP += (rawP - smoothP) * alpha;
      }

      // Respiração viva + parallax com sangria segura (1.04) sem jamais vazar bordas
      if (stage && !prefersReducedMotion) {
        const ptrAlpha = 1 - Math.exp(-4.5 * dt);
        smoothPtrX += (pointerX - smoothPtrX) * ptrAlpha;
        smoothPtrY += (pointerY - smoothPtrY) * ptrAlpha;
        const breathe = 1.04 + Math.sin(tSec * 0.5) * 0.008;
        const maxPanX = hasFinePointer ? 10 : 3;
        const maxPanY = hasFinePointer ? 6 : 2;
        const tx = Math.sin(tSec * 0.35) * 3 - smoothPtrX * maxPanX;
        const ty = Math.cos(tSec * 0.28) * 2 - smoothPtrY * maxPanY;
        stage.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
      }

      const frameIdx = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(smoothP * (frameCount - 1)))
      );
      const found = findNearestLoaded(frameIdx);
      if (found && found.key !== lastDrawnKey) {
        drawCoverOnce(ctx, canvas.width, canvas.height, found.src);
        lastDrawnKey = found.key;
      }

      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${Math.max(0.005, smoothP)})`;
      }

      if (actCounterRef.current && acts.length > 0) {
        let currentAct = 1;
        for (let a = 0; a < acts.length; a++) {
          if (smoothP >= acts[a].start - 0.02) currentAct = a + 1;
        }
        actCounterRef.current.textContent = `0${currentAct} / 0${acts.length}`;
      }

      for (let a = 0; a < acts.length; a++) {
        const act = acts[a];
        const box = actContainerRefs.current[a];
        if (!box) continue;

        const D = Math.max(0.001, act.end - act.start);
        const inRange =
          smoothP >= act.start - 0.02 &&
          (act.stayUntilEnd ? smoothP <= 1.02 : smoothP <= act.end + 0.02);

        if (!inRange) {
          if (!hiddenFlags[a]) {
            box.style.opacity = '0';
            box.style.visibility = 'hidden';
            box.style.pointerEvents = 'none';
            box.setAttribute('aria-hidden', 'true');
            const btn = actCtaBtnRefs.current[a];
            if (btn) btn.tabIndex = -1;
            hiddenFlags[a] = true;
          }
          continue;
        }

        hiddenFlags[a] = false;
        box.style.visibility = 'visible';
        box.setAttribute('aria-hidden', 'false');

        let eOut = 0;
        if (!act.stayUntilEnd) {
          const outStart = act.initialVisible ? act.start + D * 0.5 : act.start + D * 0.8;
          const v = clamp01((smoothP - outStart) / Math.max(0.001, act.end - outStart));
          eOut = v * v * v;
        }

        const blockAlpha = act.initialVisible
          ? 1 - eOut
          : clamp01((smoothP - act.start) / (D * 0.08)) * (1 - eOut);

        box.style.opacity = blockAlpha.toFixed(3);

        const cue = actScrollCueRefs.current[a];
        if (cue) {
          const cueAlpha = 1 - clamp01(smoothP / 0.06);
          cue.style.opacity = cueAlpha.toFixed(3);
          cue.style.transform = `translate3d(0, ${(-smoothP * 110).toFixed(1)}px, 0)`;
        }

        const words = wordSpanRefs.current[a] || [];
        const N = words.length;
        const dIn = (act.stayUntilEnd ? 0.56 : 0.55) * D;
        const overlap = 0.65;
        const wDur = dIn / Math.max(1, 1 + (N - 1) * (1 - overlap));

        for (let i = 0; i < N; i++) {
          const span = words[i];
          if (!span) continue;

          if (act.initialVisible) {
            const wordOutStart = act.start + D * 0.44 + (i / Math.max(1, N)) * D * 0.22;
            const uOut = clamp01((smoothP - wordOutStart) / (D * 0.34));
            const easeOut = uOut * uOut;
            const y = prefersReducedMotion ? 0 : -easeOut * 16;
            span.style.opacity = (1 - easeOut).toFixed(3);
            span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
          } else {
            const tStartI = act.start + i * wDur * (1 - overlap);
            const uIn = clamp01((smoothP - tStartI) / Math.max(0.001, wDur));
            const eIn = 1 - Math.pow(1 - uIn, 3);

            let wOut = 0;
            if (!act.stayUntilEnd) {
              const tOutI = act.start + D * 0.78 + i * 0.004;
              const vOut = clamp01((smoothP - tOutI) / Math.max(0.001, act.end - tOutI));
              wOut = vOut * vOut * vOut;
            }

            const opacity = eIn * (1 - wOut);
            const y = prefersReducedMotion ? 0 : (1 - eIn) * 20 - wOut * 14;
            const scale = prefersReducedMotion ? 1 : 0.96 + 0.04 * eIn - 0.015 * wOut;

            span.style.opacity = opacity.toFixed(3);
            span.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          }
        }

        const ctaEl = actCtaRefs.current[a];
        const ctaBtn = actCtaBtnRefs.current[a];
        if (ctaEl) {
          const ctaStart = act.start + D * 0.45;
          const uCta = clamp01((smoothP - ctaStart) / Math.max(0.001, D * 0.32));
          const ctaEase = 1 - Math.pow(1 - uCta, 3);
          const ctaOpacity = ctaEase * (1 - eOut);
          const ctaY = prefersReducedMotion ? 0 : (1 - ctaEase) * 14;
          const interactive = ctaOpacity > 0.45;
          ctaEl.style.opacity = ctaOpacity.toFixed(3);
          ctaEl.style.transform = `translate3d(0, ${ctaY.toFixed(1)}px, 0)`;
          ctaEl.style.pointerEvents = interactive ? 'auto' : 'none';
          box.style.pointerEvents = interactive ? 'auto' : 'none';
          if (ctaBtn) ctaBtn.tabIndex = interactive ? 0 : -1;
        } else {
          box.style.pointerEvents = 'none';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) startLoop();
      },
      { rootMargin: '180px 0px 180px 0px' }
    );
    visObs.observe(container);
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      visObs.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', measure);
      if (hasFinePointer) window.removeEventListener('pointermove', onPointerMove);
    };
  }, [acts, frameCount, isLightTone, posterSrc]);

  return (
    <div ref={containerRef} className={`relative w-full ${heightClass}`}>
      <div
        className={`sticky top-0 h-[100svh] w-full overflow-hidden ${
          isLightTone ? 'bg-[#dcdcd0]' : 'bg-[#12120e]'
        }`}
      >
        <div ref={stageRef} className="absolute inset-0 will-change-transform">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 block h-full w-full"
            data-rollout-canvas="true"
          />
        </div>

        {/* Vinheta radial localizada apenas no canto inferior esquerdo: 75% do vídeo fica 100% puro e o texto lê >7:1 */}
        {!isLightTone && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_68%_54%_at_10%_95%,rgba(14,13,10,0.74)_0%,rgba(14,13,10,0.28)_50%,transparent_78%)]"
          />
        )}

        {/* Plaqueta cinematográfica discreta no topo (ex: III — O OFÍCIO | 01 / 03) */}
        {eyebrow && (
          <div className="pointer-events-none absolute inset-x-0 top-24 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-14">
            <span
              className={`eyebrow ${isLightTone ? 'text-[#6e6a5e]' : 'text-[#f2efe8]/60'}`}
            >
              {eyebrow}
            </span>
            <span
              ref={actCounterRef}
              className={`mono text-[10.5px] tracking-[0.2em] ${
                isLightTone ? 'text-[#6e6a5e]' : 'text-[#f2efe8]/60'
              }`}
            >
              01 / 0{acts.length}
            </span>
          </div>
        )}

        {acts.map((act, aIdx) => {
          const isLeft = act.align === 'bottom-left';
          const HeadingTag = 'h2';
          return (
            <div
              key={act.id}
              ref={(el) => {
                actContainerRefs.current[aIdx] = el;
              }}
              aria-hidden={act.initialVisible ? 'false' : 'true'}
              style={{
                opacity: act.initialVisible ? 1 : 0,
                visibility: act.initialVisible ? 'visible' : 'hidden',
              }}
              className={`pointer-events-none absolute z-20 ${
                isLeft
                  ? 'bottom-10 left-6 max-w-[90vw] sm:max-w-[500px] md:bottom-16 md:left-14 lg:max-w-[680px]'
                  : 'inset-x-0 bottom-10 px-6 md:bottom-14 md:px-14'
              }`}
            >
              <div className={isLeft ? 'text-left' : 'mx-auto max-w-2xl text-center'}>
                <HeadingTag
                  className={`font-display font-normal tracking-[-0.03em] ${
                    isLightTone
                      ? 'text-[#161511]'
                      : 'text-[#f2efe8] drop-shadow-[0_2px_28px_rgba(12,11,9,0.45)]'
                  } ${
                    isLeft
                      ? 'text-[clamp(2.15rem,4.3vw,4.1rem)] leading-[0.98]'
                      : 'text-[clamp(2.25rem,4.5vw,4.25rem)] leading-[0.98]'
                  }`}
                >
                  {act.words.map((token, wIdx) => (
                    <React.Fragment key={`${act.id}-w-${wIdx}`}>
                      {token.lineBreakBefore && <br />}
                      <span
                        ref={(el) => {
                          if (!wordSpanRefs.current[aIdx]) wordSpanRefs.current[aIdx] = [];
                          wordSpanRefs.current[aIdx][wIdx] = el;
                        }}
                        className={`inline-block will-change-transform ${
                          token.italic ? 'editorial-italic' : ''
                        }`}
                        style={{
                          opacity: act.initialVisible ? 1 : 0,
                        }}
                      >
                        {token.text}
                      </span>{' '}
                    </React.Fragment>
                  ))}
                </HeadingTag>

                {act.scrollCueText && (
                  <div
                    ref={(el) => {
                      actScrollCueRefs.current[aIdx] = el;
                    }}
                    className={`mt-4 inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.2em] ${
                      isLightTone ? 'text-[#161511]' : 'text-[#f2efe8]'
                    }`}
                  >
                    <span>{act.scrollCueText}</span>
                    <ArrowDown
                      className={`animate-cue-drift h-3.5 w-3.5 ${
                        isLightTone ? 'text-[#8c6a32]' : 'text-[#c8ae78]'
                      }`}
                    />
                  </div>
                )}

                {act.cta && (
                  <div
                    ref={(el) => {
                      actCtaRefs.current[aIdx] = el;
                    }}
                    style={{ opacity: 0, pointerEvents: 'none' }}
                    className={`mt-6 flex ${isLeft ? 'justify-start' : 'justify-center'}`}
                  >
                    <button
                      ref={(el) => {
                        actCtaBtnRefs.current[aIdx] = el;
                      }}
                      type="button"
                      tabIndex={-1}
                      onClick={act.cta.onClick}
                      className={isLightTone ? 'btn-primary' : 'btn-primary-on-dark'}
                    >
                      <span>{act.cta.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[1px] ${
            isLightTone ? 'bg-[#161511]/12' : 'bg-[#f2efe8]/12'
          }`}
        >
          <div
            ref={barFillRef}
            className={`h-full w-full origin-left ${
              isLightTone ? 'bg-[#8c6a32]' : 'bg-[#c8ae78]/85'
            }`}
            style={{ transform: 'scaleX(0.005)' }}
          />
        </div>
      </div>
    </div>
  );
};
