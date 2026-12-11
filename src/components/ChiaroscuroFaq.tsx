import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { FAQ_ITEMS } from '../data/atelierData';

const TRUST_PILLARS = [
  {
    num: '01',
    title: 'Prévia Grátis em 60s',
    detail: 'Receba sua obra pintada antes de qualquer compromisso.',
  },
  {
    num: '02',
    title: 'Só Paga se Amar',
    detail: 'Aprovação visual integral antes de enviar à marcenaria.',
  },
  {
    num: '03',
    title: 'Frete Grátis Brasil',
    detail: 'Embalagem museológica com seguro total até sua porta.',
  },
  {
    num: '04',
    title: 'Privacidade Total',
    detail: 'Sua foto original é apagada automaticamente após a entrega.',
  },
] as const;

export const ChiaroscuroFaq: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [revealed, setRevealed] = useState(false);

  const spotStateRef = useRef({
    tx: 480,
    ty: 280,
    cx: 480,
    cy: 280,
    targetAlpha: 0,
    alpha: 0,
    rafId: 0,
    visible: false,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        const isVis = entries.some((e) => e.isIntersecting);
        spotStateRef.current.visible = isVis;
        if (isVis) setRevealed(true);
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0.08 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (spotStateRef.current.rafId) cancelAnimationFrame(spotStateRef.current.rafId);
    };
  }, []);

  const wakeSpotlight = () => {
    const s = spotStateRef.current;
    if (s.rafId || !s.visible) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const tick = () => {
      if (!s.visible) {
        s.rafId = 0;
        return;
      }

      s.cx += (s.tx - s.cx) * 0.085;
      s.cy += (s.ty - s.cy) * 0.085;
      s.alpha += (s.targetAlpha - s.alpha) * 0.08;

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${s.cx.toFixed(1)}px, ${s.cy.toFixed(
          1
        )}px, 0)`;
        spotlightRef.current.style.opacity = s.alpha.toFixed(3);
      }

      const settled =
        Math.abs(s.tx - s.cx) < 0.35 &&
        Math.abs(s.ty - s.cy) < 0.35 &&
        Math.abs(s.targetAlpha - s.alpha) < 0.005;

      if (settled) {
        s.rafId = 0;
        return;
      }
      s.rafId = requestAnimationFrame(tick);
    };

    s.rafId = requestAnimationFrame(tick);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const s = spotStateRef.current;
    s.tx = e.clientX - rect.left;
    s.ty = e.clientY - rect.top;
    s.targetAlpha = 1;
    wakeSpotlight();
  };

  const handlePointerLeave = () => {
    spotStateRef.current.targetAlpha = 0;
    wakeSpotlight();
  };

  return (
    <section
      ref={sectionRef}
      id="duvidas"
      data-ambient-stop="faq"
      data-nav-theme="dark"
      data-revealed={revealed ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden bg-transparent text-[#efeae0]"
    >
      {/* Spotlight 3000K em GPU (translate3d puro, zero repaint!) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="gallery-spotlight-3000k hidden md:block"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-6 sm:py-24 md:px-10 lg:px-14 lg:py-32">
        {/* 4 Pilares de Confiança em grade arquitetônica 2×2 mobile / 4 colunas desktop */}
        <div className="mb-12 grid grid-cols-2 border-y border-[#efeae0]/12 sm:mb-16 lg:mb-20 lg:grid-cols-4">
          {TRUST_PILLARS.map((pillar, i) => {
            const hairlineCls = [
              i % 2 === 1 ? 'border-l border-[#efeae0]/10' : '',
              i >= 2 ? 'border-t border-[#efeae0]/10 lg:border-t-0' : '',
              i > 0 ? 'lg:border-l lg:border-[#efeae0]/10' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div
                key={pillar.num}
                style={{ transitionDelay: revealed ? `${i * 75}ms` : '0ms' }}
                className={`group relative p-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 sm:py-6 lg:px-6 ${hairlineCls} ${
                  revealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left scale-x-0 bg-gradient-to-r from-[#c8ae78]/70 via-[#c8ae78]/30 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <span className="mono text-[10px] tracking-[0.18em] text-[#c8ae78]/85">
                  {pillar.num}
                </span>
                <p className="mt-1.5 font-display text-[15.5px] font-normal leading-snug tracking-[-0.01em] text-[#efeae0] sm:text-[17px]">
                  {pillar.title}
                </p>
                <p className="mt-1.5 text-[12px] leading-[1.5] text-[#9b9385] sm:text-[12.5px] sm:leading-[1.55]">
                  {pillar.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 className="headline-2 text-[#efeae0]">
                <span className="editorial-reveal-mask">
                  <span className="editorial-reveal-line">Antes de enviar</span>
                </span>
                <br />
                <span className="editorial-reveal-mask">
                  <span
                    className="editorial-reveal-line editorial-italic"
                    style={{ transitionDelay: '90ms' }}
                  >
                    sua foto.
                  </span>
                </span>
              </h2>
              <p className="narrative-2 mt-4 max-w-[30ch] text-[#b8afa0]">
                Transparência absoluta em cada etapa do processo — da primeira pincelada digital à
                entrega em sua parede.
              </p>
              <a
                href="https://wa.me/5534997951358?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%20os%20quadros%20do%20Atelier%20by%20Malta."
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Conversar"
                className="group/wa mt-6 inline-flex min-h-[44px] items-center text-[11px] font-medium uppercase tracking-[0.15em] text-[#efeae0] transition-colors hover:text-[#c8ae78] sm:mt-8"
              >
                <span className="inline-flex items-center gap-2.5 border-b border-[#c8ae78]/45 pb-1.5 transition-colors group-hover/wa:border-[#c8ae78]">
                  <span>Falar com o ateliê no WhatsApp</span>
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover/wa:translate-x-1" />
                </span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-[#efeae0]/12 border-y border-[#efeae0]/12">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                const panelId = `faq-panel-${idx}`;
                return (
                  <div
                    key={item.q}
                    className={`relative transition-colors duration-500 ${
                      isOpen ? 'bg-[#efeae0]/[0.025]' : 'hover:bg-[#efeae0]/[0.014]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-4 left-0 top-4 w-[1.5px] origin-top bg-gradient-to-b from-[#e4cb94] via-[#c8ae78] to-[#c8ae78]/15 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
                      }`}
                    />

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="group grid w-full grid-cols-[2.25rem_1fr_1.25rem] items-start gap-x-3 px-2.5 py-5 text-left sm:grid-cols-[3rem_1fr_1.5rem] sm:items-baseline sm:gap-x-4 sm:px-4 sm:py-6 md:px-5"
                    >
                      <span
                        className={`mono pt-0.5 text-[11px] tracking-[0.16em] transition-colors duration-300 sm:pt-0 ${
                          isOpen ? 'text-[#c8ae78]' : 'text-[#8e8679] group-hover:text-[#b8afa0]'
                        }`}
                      >
                        0{idx + 1}
                      </span>

                      <span
                        className={`headline-5 text-[1.05rem] leading-[1.34] transition-colors duration-300 sm:text-[1.22rem] lg:text-[1.32rem] ${
                          isOpen ? 'text-[#f6f1e6]' : 'text-[#efeae0]/88 group-hover:text-[#efeae0]'
                        }`}
                      >
                        {item.q}
                      </span>

                      <span
                        aria-hidden="true"
                        className="relative ml-auto mt-1.5 flex h-3.5 w-3.5 items-center justify-center sm:mt-0 sm:self-center"
                      >
                        <span
                          className={`absolute h-[1px] w-3.5 transition-colors duration-300 ${
                            isOpen ? 'bg-[#c8ae78]' : 'bg-[#efeae0]/75'
                          }`}
                        />
                        <span
                          className={`absolute h-3.5 w-[1px] bg-[#efeae0]/75 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-90 scale-y-0' : 'rotate-0 scale-y-100'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="grid grid-cols-[2.25rem_1fr_1.25rem] gap-x-3 px-2.5 sm:grid-cols-[3rem_1fr_1.5rem] sm:gap-x-4 sm:px-4 md:px-5">
                          <p
                            className={`narrative-2 col-span-2 col-start-2 max-w-[58ch] pb-6 pt-0.5 text-[#bfb6a6] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:col-span-1 sm:col-start-2 sm:pb-7 sm:pt-1 ${
                              isOpen
                                ? 'translate-y-0 opacity-100 delay-75'
                                : 'translate-y-2.5 opacity-0 delay-0'
                            }`}
                          >
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
