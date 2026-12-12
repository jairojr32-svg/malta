import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { NAV_CHAPTERS } from '../data/atelierData';
import { AtelierLogo } from './AtelierLogo';
import { MuseumFrame } from './MuseumFrame';

interface GrandFinaleFooterProps {
  onStartNow: () => void;
  onSelectMaster?: (masterId: string) => void;
  onJumpTo: (sectionId: string) => void;
  onReplayIntro: () => void;
}

interface SalonPiece {
  id: string;
  masterId: string;
  masterName: string;
  shortMaster: string;
  subject: string;
  size: string;
  price: string;
  src: string;
  refPhoto?: string;
  refLabel?: string;
  desktopWidthClass: string;
  desktopOffsetClass: string;
  parallaxY: number;
  parallaxX: number;
  tiltZ: number;
}

const SALON_WALL_PIECES: SalonPiece[] = [
  {
    id: 'salon-pet',
    masterId: 'rembrandt',
    masterName: 'Rembrandt van Rijn',
    shortMaster: 'Rembrandt',
    subject: 'Retrato Real de Pet',
    size: '27 × 36 cm',
    price: 'R$ 247',
    src: '/assets/demos/pet_oil.webp',
    refPhoto: '/assets/demos/pet_photo.webp',
    refLabel: 'Foto original',
    desktopWidthClass: 'lg:w-[170px] xl:w-[196px]',
    desktopOffsetClass: 'lg:-mt-10',
    parallaxY: -22,
    parallaxX: -14,
    tiltZ: -1.4,
  },
  {
    id: 'salon-vangogh',
    masterId: 'vangogh',
    masterName: 'Vincent van Gogh',
    shortMaster: 'Van Gogh',
    subject: 'Noite Estrelada · Casal',
    size: '36 × 48 cm',
    price: 'R$ 347',
    src: '/assets/demos/couple_vangogh.webp',
    desktopWidthClass: 'lg:w-[208px] xl:w-[238px]',
    desktopOffsetClass: 'lg:mt-10',
    parallaxY: 16,
    parallaxX: -7,
    tiltZ: -0.6,
  },
  {
    id: 'salon-rembrandt',
    masterId: 'rembrandt',
    masterName: 'Rembrandt van Rijn',
    shortMaster: 'Rembrandt',
    subject: 'Retrato de Casal · Obra Central',
    size: '46 × 64 cm',
    price: 'R$ 519',
    src: '/assets/demos/couple_rembrandt.webp',
    refPhoto: '/assets/demos/couple_photo.webp',
    refLabel: 'Foto do celular',
    desktopWidthClass: 'lg:w-[258px] xl:w-[294px]',
    desktopOffsetClass: 'lg:-mt-2',
    parallaxY: -8,
    parallaxX: 0,
    tiltZ: 0,
  },
  {
    id: 'salon-klimt',
    masterId: 'klimt',
    masterName: 'Gustav Klimt',
    shortMaster: 'Klimt',
    subject: 'Folha de Ouro · Casal',
    size: '36 × 48 cm',
    price: 'R$ 347',
    src: '/assets/demos/couple_klimt.webp',
    desktopWidthClass: 'lg:w-[208px] xl:w-[238px]',
    desktopOffsetClass: 'lg:-mt-8',
    parallaxY: -18,
    parallaxX: 7,
    tiltZ: 0.7,
  },
  {
    id: 'salon-renoir',
    masterId: 'renoir',
    masterName: 'Pierre-Auguste Renoir',
    shortMaster: 'Renoir',
    subject: 'Luz de Jardim · Infantil',
    size: '27 × 36 cm',
    price: 'R$ 247',
    src: '/assets/masters/renoir.webp',
    desktopWidthClass: 'lg:w-[170px] xl:w-[196px]',
    desktopOffsetClass: 'lg:mt-12',
    parallaxY: 22,
    parallaxX: 14,
    tiltZ: 1.4,
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export const GrandFinaleFooter: React.FC<GrandFinaleFooterProps> = ({
  onStartNow,
  onSelectMaster,
  onJumpTo,
  onReplayIntro,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const sunBandRef = useRef<HTMLDivElement>(null);
  const salonItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const wordmarkLeftRef = useRef<HTMLSpanElement>(null);
  const wordmarkRightRef = useRef<HTMLSpanElement>(null);
  const magneticBtnRef = useRef<HTMLButtonElement>(null);
  const magneticInnerRef = useRef<HTMLSpanElement>(null);

  const [focusedIdx, setFocusedIdx] = useState<number>(2); // Obra central Rembrandt em foco inicial
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeIdx = hoveredIdx !== null ? hoveredIdx : focusedIdx;
  const activePiece = SALON_WALL_PIECES[activeIdx] ?? SALON_WALL_PIECES[2];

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

  // Centraliza a obra heroica (idx 2) no trilho mobile ao montar
  useEffect(() => {
    const rail = mobileRailRef.current;
    if (!rail || window.innerWidth >= 1024) return;
    const centerCard = rail.children[2] as HTMLElement | undefined;
    if (!centerCard) return;
    const targetLeft = centerCard.offsetLeft - (rail.clientWidth - centerCard.offsetWidth) / 2;
    rail.scrollLeft = Math.max(0, targetLeft);
  }, []);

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
    let prev = performance.now();
    let smoothScrollP = 0;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const rawScrollP = clamp01((vh - rect.top) / (rect.height * 0.88));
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
        const sweepX = (smoothScrollP - 0.5) * 26 + p.cx * 6;
        sunBandRef.current.style.transform = `translate3d(${sweepX.toFixed(2)}%, 0, 0)`;
        sunBandRef.current.style.opacity = (0.38 + smoothScrollP * 0.52).toFixed(3);
      }

      const isDesktop = window.innerWidth >= 1024;
      if (isDesktop) {
        const depthFactor = 1 - easeOutCubic(clamp01(smoothScrollP * 1.15));
        for (let i = 0; i < SALON_WALL_PIECES.length; i++) {
          const node = salonItemRefs.current[i];
          if (!node) continue;
          const spec = SALON_WALL_PIECES[i];
          const scrollDy = depthFactor * spec.parallaxY * 1.4;
          const ptrX = p.cx * spec.parallaxX * 0.7;
          const ptrY = p.cy * 8;
          node.style.transform = `translate3d(${ptrX.toFixed(1)}px, ${(scrollDy + ptrY).toFixed(
            1
          )}px, 0) rotate(${spec.tiltZ}deg)`;
        }
      }

      const leftP = easeOutCubic(clamp01((smoothScrollP - 0.34) / 0.48));
      const rightP = easeOutCubic(clamp01((smoothScrollP - 0.4) / 0.48));

      if (wordmarkLeftRef.current) {
        const yPct = (1 - leftP) * 64;
        const sc = 0.94 + leftP * 0.06;
        wordmarkLeftRef.current.style.transform = `translate3d(0, ${yPct.toFixed(
          2
        )}%, 0) scale(${sc.toFixed(4)})`;
        wordmarkLeftRef.current.style.opacity = (0.2 + leftP * 0.8).toFixed(3);
      }

      if (wordmarkRightRef.current) {
        const yPct = (1 - rightP) * 70;
        const sc = 0.94 + rightP * 0.06;
        wordmarkRightRef.current.style.transform = `translate3d(0, ${yPct.toFixed(
          2
        )}%, 0) scale(${sc.toFixed(4)})`;
        wordmarkRightRef.current.style.opacity = (0.2 + rightP * 0.8).toFixed(3);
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
    magneticBtnRef.current.style.transform = `translate3d(${(dx * 8).toFixed(1)}px, ${(
      dy * 5
    ).toFixed(1)}px, 0)`;
    if (magneticInnerRef.current) {
      magneticInnerRef.current.style.transform = `translate3d(${(dx * 3).toFixed(1)}px, ${(
        dy * 2
      ).toFixed(1)}px, 0)`;
    }
  };

  const handleMagneticLeave = () => {
    if (magneticBtnRef.current) magneticBtnRef.current.style.transform = 'translate3d(0, 0, 0)';
    if (magneticInnerRef.current) magneticInnerRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const handlePickPiece = (piece: SalonPiece) => {
    if (onSelectMaster) {
      onSelectMaster(piece.masterId);
    } else {
      onStartNow();
    }
  };

  const handleMobileRailScroll = () => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const railCenter = rail.scrollLeft + rail.clientWidth / 2;
    let bestIdx = 2;
    let bestDist = Infinity;
    for (let i = 0; i < rail.children.length; i++) {
      const child = rail.children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - railCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    if (bestIdx !== focusedIdx) setFocusedIdx(bestIdx);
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
      className="relative overflow-x-clip bg-transparent text-[#1a1714]"
    >
      {/* Luz oblíqua da tarde romana atravessando o travertino */}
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

      {/* CONTEÚDO PRINCIPAL: CABEÇALHO EDITORIAL + PAREDE DO ATELIÊ (5 OBRAS ARABESCO) */}
      <div className="relative z-20 mx-auto w-full max-w-[1380px] px-5 pb-14 pt-20 sm:px-6 sm:pt-24 md:px-10 lg:px-14 lg:pb-16 lg:pt-28">
        {/* 1. CABEÇALHO ASSIMÉTRICO DE MAISON */}
        <div className="grid grid-cols-1 items-end gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#8c6a32]">
              A Última Sala · Acervo Vivo
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.55rem,6.2vw,5.4rem)] font-normal leading-[0.94] tracking-[-0.035em] text-[#1a1714]">
              A foto que você
              <br />
              <span className="editorial-italic">nunca apaga.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:col-span-5 lg:items-end lg:text-right">
            <p className="narrative-2 max-w-[38ch] text-[#4c453b]">
              Da galeria do celular à moldura Arabesco Dourada de museu. Veja sua obra pronta em
              60 segundos — e só pague se se emocionar.
            </p>

            <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
              <button
                ref={magneticBtnRef}
                type="button"
                onClick={onStartNow}
                onPointerMove={handleMagneticMove}
                onPointerLeave={handleMagneticLeave}
                data-cursor="Revelar"
                className="btn-primary group relative min-h-[50px] w-full justify-center overflow-hidden px-7 shadow-[0_18px_38px_rgba(26,23,20,0.18)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:w-auto sm:px-8"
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

              <a
                href="https://wa.me/5534997951358?text=Ol%C3%A1!%20Quero%20falar%20com%20o%20Atelier%20by%20Malta."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#1a1714]/20 bg-[#f4f2eb]/65 px-5 text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#1a1714] backdrop-blur-md transition-colors hover:border-[#1a1714] hover:bg-[#f4f2eb] sm:min-h-[50px] sm:w-auto"
              >
                <span>WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
              </a>
            </div>
          </div>
        </div>

        {/* 2. A PAREDE DO ATELIÊ — SALON HANG DE 5 OBRAS OFICIAIS EM ESCALA DE MUSEU */}
        <div className="relative mt-12 sm:mt-16 lg:mt-20">
          {/* Moldura arquitetônica sutil de galeria (trilho superior de pendura) */}
          <div
            aria-hidden="true"
            className="pointer-events-none mb-8 hidden items-center justify-between border-t border-[#1a1714]/14 pt-2.5 lg:flex"
          >
            <span className="mono text-[9.5px] uppercase tracking-[0.22em] text-[#6e6659]">
              Parede de Exposição · Moldura Arabesco Dourada 4 cm
            </span>
            <span className="mono text-[9.5px] uppercase tracking-[0.2em] text-[#8c6a32]">
              Clique em qualquer obra para criar nesse estilo
            </span>
          </div>

          {/* DESKTOP SALON WALL: 5 obras em composição museológica escalonada com paralaxe 3D */}
          <div
            onMouseLeave={() => setHoveredIdx(null)}
            className="hidden items-center justify-between gap-4 py-6 lg:flex xl:gap-7"
          >
            {SALON_WALL_PIECES.map((piece, idx) => {
              const isFocused = idx === activeIdx;
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
              return (
                <div
                  key={piece.id}
                  ref={(el) => {
                    salonItemRefs.current[idx] = el;
                  }}
                  className={`relative shrink-0 will-change-transform ${piece.desktopWidthClass} ${piece.desktopOffsetClass}`}
                >
                  <button
                    type="button"
                    data-cursor="Criar estilo"
                    onMouseEnter={() => {
                      setHoveredIdx(idx);
                      setFocusedIdx(idx);
                    }}
                    onFocus={() => setFocusedIdx(idx)}
                    onClick={() => handlePickPiece(piece)}
                    aria-label={`Criar obra no estilo ${piece.masterName} (${piece.subject})`}
                    className={`group relative block w-full text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8c6a32] ${
                      isFocused
                        ? 'z-20 -translate-y-2 scale-[1.03]'
                        : isDimmed
                        ? 'z-10 opacity-75 saturate-[0.92]'
                        : 'z-10 opacity-95'
                    }`}
                  >
                    <MuseumFrame
                      frameId="gold"
                      shadowVariant="light"
                      interactiveLighting={idx === 2}
                    >
                      <img
                        src={piece.src}
                        alt={`${piece.subject} — ${piece.masterName}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </MuseumFrame>

                    {/* Polaroid da foto original pinada na obra central (e no pet!) */}
                    {piece.refPhoto && (
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute z-30 origin-bottom-left transition-all duration-500 ${
                          idx === 2
                            ? '-bottom-4 -left-5 w-[82px] -rotate-[7deg] group-hover:-rotate-[3deg] group-hover:scale-105'
                            : '-bottom-3 -left-3 w-[56px] -rotate-[8deg] opacity-95 group-hover:scale-105'
                        }`}
                      >
                        <div className="overflow-hidden rounded-[4px] border border-[#1a1714]/15 bg-[#f7f4ec] p-1 pb-3 shadow-[0_12px_28px_rgba(26,23,20,0.34)]">
                          <img
                            src={piece.refPhoto}
                            alt=""
                            loading="lazy"
                            className="aspect-[4/5] w-full rounded-[2px] object-cover"
                          />
                          {idx === 2 && (
                            <p className="mt-1 text-center font-sans text-[7px] font-semibold uppercase tracking-[0.12em] text-[#4c453b]">
                              {piece.refLabel}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* MOBILE SALON WALL (< lg): Trilho horizontal centralizado com snap suave e obras vizinhas espiando */}
          <div
            ref={mobileRailRef}
            onScroll={handleMobileRailScroll}
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-[calc(50vw-112px)] py-5 lg:hidden"
          >
            {SALON_WALL_PIECES.map((piece, idx) => {
              const isFocused = idx === activeIdx;
              return (
                <div
                  key={piece.id}
                  className={`w-[224px] shrink-0 snap-center transition-all duration-400 ${
                    isFocused ? 'scale-100 opacity-100' : 'scale-[0.91] opacity-75'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handlePickPiece(piece)}
                    aria-label={`Criar obra no estilo ${piece.masterName}`}
                    className="relative block w-full text-left"
                  >
                    <MuseumFrame frameId="gold" shadowVariant="light">
                      <img
                        src={piece.src}
                        alt={`${piece.subject} — ${piece.masterName}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </MuseumFrame>

                    {piece.refPhoto && idx === 2 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 -left-3 z-30 w-[64px] -rotate-[7deg]"
                      >
                        <div className="overflow-hidden rounded-[4px] border border-[#1a1714]/15 bg-[#f7f4ec] p-1 pb-2.5 shadow-[0_10px_22px_rgba(26,23,20,0.3)]">
                          <img
                            src={piece.refPhoto}
                            alt=""
                            loading="lazy"
                            className="aspect-[4/5] w-full rounded-[2px] object-cover"
                          />
                          <p className="mt-0.5 text-center font-sans text-[6.5px] font-semibold uppercase tracking-[0.1em] text-[#4c453b]">
                            Original
                          </p>
                        </div>
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* PLACA CURATORIAL INTERATIVA DA PAREDE DE EXPOSIÇÃO */}
          <div className="mt-4 flex flex-col items-start justify-between gap-4 border-y border-[#1a1714]/14 py-4 sm:mt-6 sm:flex-row sm:items-center">
            <div key={activePiece.id} className="animate-modal-in flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="mono text-[10px] uppercase tracking-[0.2em] text-[#8c6a32]">
                0{activeIdx + 1} / 0{SALON_WALL_PIECES.length}
              </span>
              <span className="font-display text-[20px] leading-tight text-[#1a1714] sm:text-[22px]">
                {activePiece.masterName}
              </span>
              <span className="font-display text-[15px] italic text-[#4c453b]">
                — {activePiece.subject}
              </span>
              <span className="mono text-[10px] uppercase tracking-[0.15em] text-[#6e6659]">
                · {activePiece.size} · {activePiece.price}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handlePickPiece(activePiece)}
              className="group/pick inline-flex min-h-[40px] shrink-0 items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#1a1714] transition-colors hover:text-[#8c6a32]"
            >
              <span className="border-b border-[#1a1714]/35 pb-0.5 transition-colors group-hover/pick:border-[#8c6a32]">
                Criar no estilo {activePiece.shortMaster}
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/pick:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. COLOFÃO ARQUITETÔNICO DE MAISON + WORDMARK MONUMENTAL SCROLL-DRIVEN */}
      <div className="relative z-20 mx-auto w-full max-w-[1380px] px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-8 border-b border-[#1a1714]/12 pb-8 md:grid-cols-12 md:items-start">
          {/* Identidade da Maison */}
          <div className="flex items-start gap-3.5 md:col-span-5">
            <button
              type="button"
              onClick={() => onJumpTo('mestres')}
              aria-label="Voltar ao início — Atelier by Malta"
              className="mt-0.5 shrink-0 transition-transform hover:scale-105"
            >
              <AtelierLogo isLight />
            </button>
            <div>
              <p className="font-display text-[17px] font-medium leading-tight text-[#1a1714]">
                Atelier <span className="italic font-normal">by Malta</span>
              </p>
              <p className="mt-1.5 max-w-[34ch] text-[12px] leading-[1.6] text-[#6e6659]">
                Retratos fine art no estilo dos grandes mestres em moldura Arabesco Dourada 4 cm.
                Prévia grátis em 60 segundos · você só paga se amar.
              </p>
            </div>
          </div>

          {/* Capítulos */}
          <div className="md:col-span-3">
            <p className="mono mb-2.5 text-[9.5px] uppercase tracking-[0.22em] text-[#8c6a32]">
              Exposição
            </p>
            <nav
              aria-label="Navegação do rodapé"
              className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#4c453b] md:grid-cols-1 md:gap-y-2"
            >
              {NAV_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpTo(ch.id)}
                  className="inline-flex min-h-[38px] items-center gap-2 text-left transition-colors hover:text-[#1a1714] md:min-h-0"
                >
                  <span className="font-display text-[12px] italic normal-case tracking-normal opacity-55">
                    {ch.roman}
                  </span>
                  <span>{ch.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Ateliê & Filme */}
          <div className="md:col-span-4 md:text-right">
            <p className="mono mb-2.5 text-[9.5px] uppercase tracking-[0.22em] text-[#8c6a32]">
              Ateliê &amp; Curadoria
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#4c453b] md:flex-col md:items-end md:gap-y-2">
              <a
                href="https://wa.me/5534997951358?text=Ol%C3%A1!%20Quero%20falar%20com%20o%20Atelier%20by%20Malta."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 transition-colors hover:text-[#1a1714] md:min-h-0"
              >
                <span>WhatsApp da Curadoria</span>
                <ArrowUpRight className="h-3 w-3 opacity-65" />
              </a>
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex min-h-[38px] items-center gap-1.5 transition-colors hover:text-[#1a1714] md:min-h-0"
              >
                <Play className="h-2.5 w-2.5 fill-current opacity-70" />
                <span>Rever filme de abertura 4K</span>
              </button>
              <p className="mono mt-1 w-full text-[10px] uppercase tracking-[0.14em] text-[#6e6659] md:mt-2">
                © 2026 Atelier by Malta · Frete grátis com seguro Brasil
              </p>
            </div>
          </div>
        </div>

        {/* WORDMARK MONUMENTAL SCROLL-DRIVEN */}
        <div aria-hidden="true" className="mt-6 overflow-hidden pb-1 pt-2 text-center select-none sm:mt-8">
          <p className="whitespace-nowrap font-display text-[12.2vw] font-normal leading-[0.86] tracking-[-0.04em] sm:text-[11.2vw]">
            <span
              ref={wordmarkLeftRef}
              className="inline-block origin-bottom text-[#1a1714]/[0.10] will-change-transform"
            >
              Atelier&nbsp;
            </span>
            <span
              ref={wordmarkRightRef}
              className="inline-block origin-bottom italic text-[#1a1714]/[0.18] will-change-transform"
            >
              by Malta
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
