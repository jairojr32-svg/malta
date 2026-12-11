import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { NAV_CHAPTERS } from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';

interface GrandFinaleFooterProps {
  onStartNow: () => void;
  onJumpTo: (sectionId: string) => void;
  onReplayIntro: () => void;
}

const FINALE_FRAMES = [
  {
    src: '/assets/masters/klimt.webp',
    alt: 'Obra estilo Gustav Klimt',
    posClass:
      'left-[-10px] top-6 w-[76px] sm:left-[4%] sm:top-8 sm:w-[98px] md:left-[6%] md:top-[10%] md:w-[116px] lg:left-[2.5%] lg:top-[18%] lg:w-[124px] xl:left-[5.5%] xl:w-[174px]',
    rotX: 4,
    rotY: 14,
    rotZ: -7,
    phase: 0.0,
    speed: 1.0,
    depth: 24,
    scrollParallax: -36,
  },
  {
    src: '/assets/masters/rembrandt.webp',
    alt: 'Obra estilo Rembrandt',
    posClass:
      'right-[-10px] top-10 w-[78px] sm:right-[4%] sm:top-12 sm:w-[100px] md:right-[6%] md:top-[12%] md:w-[118px] lg:right-[2.5%] lg:top-[15%] lg:w-[128px] xl:right-[5.5%] xl:w-[178px]',
    rotX: 3,
    rotY: -14,
    rotZ: 6.5,
    phase: 2.1,
    speed: 0.92,
    depth: 26,
    scrollParallax: 32,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const GrandFinaleFooter: React.FC<GrandFinaleFooterProps> = ({
  onStartNow,
  onJumpTo,
  onReplayIntro,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const sunBandRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glareRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordmarkLeftRef = useRef<HTMLSpanElement>(null);
  const wordmarkRightRef = useRef<HTMLSpanElement>(null);
  const magneticBtnRef = useRef<HTMLButtonElement>(null);
  const magneticInnerRef = useRef<HTMLSpanElement>(null);

  const pointerRef = useRef({
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0,
    px: 600,
    py: 300,
    spx: 600,
    spy: 300,
    spotAlpha: 0,
    spotTarget: 0,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (wordmarkLeftRef.current) wordmarkLeftRef.current.style.transform = 'none';
      if (wordmarkRightRef.current) wordmarkRightRef.current.style.transform = 'none';
      return;
    }

    let isVisible = false;
    let rafId = 0;
    let t = 0;
    let prev = performance.now();
    let smoothScrollP = 0;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      t += dt;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const rawScrollP = clamp01((vh - rect.top) / (rect.height * 0.92));
      smoothScrollP += (rawScrollP - smoothScrollP) * Math.min(1, dt * 8);

      const p = pointerRef.current;
      const k = Math.min(1, dt * 5.5);
      p.cx += (p.tx - p.cx) * k;
      p.cy += (p.ty - p.cy) * k;
      p.spx += (p.px - p.spx) * Math.min(1, dt * 7);
      p.spy += (p.py - p.spy) * Math.min(1, dt * 7);
      p.spotAlpha += (p.spotTarget - p.spotAlpha) * Math.min(1, dt * 5);

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${p.spx.toFixed(1)}px, ${p.spy.toFixed(
          1
        )}px, 0)`;
        spotlightRef.current.style.opacity = p.spotAlpha.toFixed(3);
      }

      if (sunBandRef.current) {
        const sweepX = (smoothScrollP - 0.5) * 28 + p.cx * 6;
        sunBandRef.current.style.transform = `translate3d(${sweepX.toFixed(2)}%, 0, 0)`;
        sunBandRef.current.style.opacity = (0.35 + smoothScrollP * 0.55).toFixed(3);
      }

      const motionScale = window.innerWidth < 1024 ? 0.42 : 1;

      for (let i = 0; i < FINALE_FRAMES.length; i++) {
        const node = frameRefs.current[i];
        if (!node) continue;
        const spec = FINALE_FRAMES[i];
        const bobY = Math.sin(t * spec.speed + spec.phase) * 9 * motionScale;
        const scrollY = (1 - smoothScrollP) * spec.scrollParallax * motionScale;
        const px = p.cx * spec.depth * motionScale;
        const py = p.cy * (spec.depth * 0.65) * motionScale;
        const ry = spec.rotY + p.cx * 8;
        const rx = spec.rotX - p.cy * 5.5;

        node.style.transform = `translate3d(${px.toFixed(1)}px, ${(bobY + py + scrollY).toFixed(
          1
        )}px, 0) perspective(1100px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(
          1
        )}deg) rotateZ(${spec.rotZ}deg)`;

        const glare = glareRefs.current[i];
        if (glare) {
          glare.style.transform = `translate3d(${(p.cx * 28).toFixed(1)}%, 0, 0) rotate(18deg)`;
          glare.style.opacity = (0.14 + Math.abs(p.cx) * 0.22).toFixed(3);
        }
      }

      const leftP = easeOutCubic(clamp01((smoothScrollP - 0.28) / 0.52));
      const rightP = easeOutCubic(clamp01((smoothScrollP - 0.35) / 0.52));

      if (wordmarkLeftRef.current) {
        const yPct = (1 - leftP) * 68;
        const sc = 0.93 + leftP * 0.07;
        wordmarkLeftRef.current.style.transform = `translate3d(0, ${yPct.toFixed(
          2
        )}%, 0) scale(${sc.toFixed(4)})`;
        wordmarkLeftRef.current.style.opacity = (0.18 + leftP * 0.82).toFixed(3);
      }

      if (wordmarkRightRef.current) {
        const yPct = (1 - rightP) * 74;
        const sc = 0.93 + rightP * 0.07;
        wordmarkRightRef.current.style.transform = `translate3d(0, ${yPct.toFixed(
          2
        )}%, 0) scale(${sc.toFixed(4)})`;
        wordmarkRightRef.current.style.opacity = (0.18 + rightP * 0.82).toFixed(3);
      }

      rafId = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible && !rafId) {
          prev = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '250px 0px 250px 0px' }
    );
    obs.observe(el);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    pointerRef.current.px = px;
    pointerRef.current.py = py;
    pointerRef.current.tx = (px / r.width - 0.5) * 2;
    pointerRef.current.ty = (py / r.height - 0.5) * 2;
    pointerRef.current.spotTarget = 1;
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !magneticBtnRef.current) return;
    const r = magneticBtnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    magneticBtnRef.current.style.transform = `translate3d(${(dx * 9).toFixed(1)}px, ${(
      dy * 6
    ).toFixed(1)}px, 0)`;
    if (magneticInnerRef.current) {
      magneticInnerRef.current.style.transform = `translate3d(${(dx * 3.5).toFixed(1)}px, ${(
        dy * 2.5
      ).toFixed(1)}px, 0)`;
    }
  };

  const handleMagneticLeave = () => {
    if (magneticBtnRef.current) magneticBtnRef.current.style.transform = 'translate3d(0, 0, 0)';
    if (magneticInnerRef.current) magneticInnerRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <footer
      ref={sectionRef}
      data-ambient-stop="finale"
      data-nav-theme="light"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
        pointerRef.current.spotTarget = 0;
      }}
      className="relative overflow-hidden bg-transparent text-[#1a1714]"
    >
      <div
        ref={sunBandRef}
        aria-hidden="true"
        className="finale-sunlight-band pointer-events-none absolute -inset-x-[25%] inset-y-0"
      />
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="gallery-spotlight-light hidden md:block"
      />

      {FINALE_FRAMES.map((fr, idx) => (
        <div
          key={fr.src}
          ref={(el) => {
            frameRefs.current[idx] = el;
          }}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 will-change-transform ${fr.posClass}`}
        >
          <MuseumFrame frameId="gold" shadowVariant="light" className="opacity-95">
            <img src={fr.src} alt={fr.alt} loading="lazy" className="h-full w-full object-cover" />
            <div
              ref={(el) => {
                glareRefs.current[idx] = el;
              }}
              style={{ opacity: 0.14 }}
              className="pointer-events-none absolute -inset-y-8 -left-1/2 w-[200%] bg-gradient-to-r from-transparent via-[#fff8e4]/45 to-transparent will-change-transform"
            />
          </MuseumFrame>
        </div>
      ))}

      {/* FECHAMENTO MONUMENTAL SOBRE TRAVERTINO CREME */}
      <div className="relative z-20 mx-auto flex min-h-[70svh] w-full max-w-[960px] flex-col items-center justify-center px-5 pb-16 pt-36 text-center sm:min-h-[76svh] sm:px-6 sm:pb-20 sm:pt-40 md:px-10 lg:py-24">
        <h2 className="headline-1 text-[clamp(2.35rem,10.2vw,5.25rem)] leading-[0.98] text-[#1a1714] sm:leading-[0.94]">
          A foto que você
          <br />
          <span className="editorial-italic">nunca apaga.</span>
        </h2>
        <p className="narrative-1 mt-5 max-w-[40ch] text-[#4c453b] sm:mt-6">
          Da galeria do celular à moldura de museu. Prévia gratuita em 60 segundos.
        </p>

        <div className="mt-8 w-full max-w-[300px] p-1 sm:mt-9 sm:w-auto sm:max-w-none sm:p-2">
          <button
            ref={magneticBtnRef}
            type="button"
            onClick={onStartNow}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
            data-cursor="Revelar"
            className="btn-primary group relative min-h-[52px] w-full justify-center overflow-hidden px-8 shadow-[0_18px_40px_rgba(26,23,20,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:min-h-[50px] sm:w-auto sm:px-9"
          >
            <span
              aria-hidden="true"
              className="btn-magnetic-shimmer pointer-events-none absolute inset-0"
            />
            <span
              ref={magneticInnerRef}
              className="relative z-10 inline-flex items-center gap-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span>Revelar minha obra</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4c453b] sm:mt-5 sm:gap-5">
          <a
            href="https://wa.me/5534997951358?text=Ol%C3%A1!%20Quero%20falar%20com%20o%20Atelier%20by%20Malta."
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex min-h-[40px] items-center transition-colors hover:text-[#1a1714]"
          >
            <span className="border-b border-transparent pb-0.5 transition-colors group-hover/link:border-[#1a1714]/40">
              WhatsApp do ateliê
            </span>
          </a>
          <span aria-hidden="true" className="text-[#1a1714]/25">
            ·
          </span>
          <button
            type="button"
            onClick={onReplayIntro}
            className="group/link inline-flex min-h-[40px] items-center transition-colors hover:text-[#1a1714]"
          >
            <span className="border-b border-transparent pb-0.5 transition-colors group-hover/link:border-[#1a1714]/40">
              Rever filme 4K
            </span>
          </button>
        </div>
      </div>

      {/* COLOFÃO ARQUITETÔNICO + WORDMARK MONUMENTAL SCROLL-DRIVEN */}
      <div className="relative z-20 mx-auto w-full max-w-[1360px] border-t border-[#1a1714]/12 px-5 pt-7 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#6e6659] sm:flex sm:flex-wrap sm:items-center sm:gap-6">
            {NAV_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpTo(ch.id)}
                className="inline-flex min-h-[40px] items-center gap-2 text-left transition-colors hover:text-[#1a1714] sm:min-h-0"
              >
                <span className="font-display text-[12px] italic normal-case tracking-normal opacity-60 sm:hidden">
                  {ch.roman}
                </span>
                <span>{ch.label}</span>
              </button>
            ))}
          </div>

          <p className="mono text-[10.5px] uppercase tracking-[0.16em] text-[#6e6659]">
            © 2026 Atelier by Malta · Prévia grátis · Você só paga se amar
          </p>
        </div>

        <div aria-hidden="true" className="mt-8 overflow-hidden pb-1 pt-2 text-center select-none">
          <p className="whitespace-nowrap font-display text-[12.2vw] font-normal leading-[0.86] tracking-[-0.04em] sm:text-[11.4vw]">
            <span
              ref={wordmarkLeftRef}
              className="inline-block origin-bottom text-[#1a1714]/[0.095] will-change-transform"
            >
              Atelier&nbsp;
            </span>
            <span
              ref={wordmarkRightRef}
              className="inline-block origin-bottom italic text-[#1a1714]/[0.165] will-change-transform"
            >
              by Malta
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
