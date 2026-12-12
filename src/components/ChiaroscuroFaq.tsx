import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { FAQ_ITEMS } from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';

interface CuratorialPlate {
  roman: string;
  plateCode: string;
  image: string;
  refPhoto?: string;
  refLabel?: string;
  zoomMacro?: boolean;
  captionTitle: string;
  captionSub: string;
  factTag: string;
}

const CURATORIAL_PLATES: CuratorialPlate[] = [
  {
    roman: 'i',
    plateCode: 'PRANCHA I · PRÉVIA',
    image: '/assets/demos/couple_rembrandt.webp',
    refPhoto: '/assets/demos/couple_photo.webp',
    refLabel: 'Foto enviada',
    captionTitle: 'Prévia gratuita em 60 segundos',
    captionSub: 'Aprovação visual integral antes de qualquer pagamento.',
    factTag: 'Sem cadastro · Sem cartão · Só paga se amar',
  },
  {
    roman: 'ii',
    plateCode: 'PRANCHA II · RETRATOS',
    image: '/assets/demos/pet_oil.webp',
    refPhoto: '/assets/demos/pet_photo.webp',
    refLabel: 'Foto do celular',
    captionTitle: 'Casais, famílias, filhos e pets',
    captionSub: 'Qualquer memória afetiva elevada à linguagem dos mestres.',
    factTag: 'Retratos individuais, em grupo ou pets',
  },
  {
    roman: 'iii',
    plateCode: 'PRANCHA III · MATÉRIA',
    image: '/assets/demos/couple_vangogh.webp',
    zoomMacro: true,
    captionTitle: 'Impressão Fine Art 4K + Arabesco 4 cm',
    captionSub: 'Detalhe de textura em papel algodão 310g, vidro ou canvas.',
    factTag: 'Moldura Arabesco Dourada inclusa + Arquivo 4K',
  },
  {
    roman: 'iv',
    plateCode: 'PRANCHA IV · FIDELIDADE',
    image: '/assets/demos/couple_vangogh.webp',
    refPhoto: '/assets/demos/couple_photo.webp',
    refLabel: 'Original',
    captionTitle: 'Traços, olhar e expressão preservados',
    captionSub: 'Curadoria fiel à identidade de quem você ama.',
    factTag: 'Fidelidade facial + pincelada do mestre escolhido',
  },
  {
    roman: 'v',
    plateCode: 'PRANCHA V · ENTREGA',
    image: '/assets/demos/couple_klimt.webp',
    captionTitle: 'Embalagem museológica · Brasil',
    captionSub: 'Pronto para pendurar em 2 a 8 dias úteis com rastreio.',
    factTag: 'Frete grátis Brasil + Seguro total de transporte',
  },
  {
    roman: 'vi',
    plateCode: 'PRANCHA VI · LUZ NATURAL',
    image: '/assets/masters/vermeer.webp',
    captionTitle: 'Sua foto do celular basta',
    captionSub: 'Rosto nítido com boa luz — e apagamos sua foto após entrega.',
    factTag: 'Privacidade total · Foto original removida após entrega',
  },
];

const PROVENANCE_LEDGER = [
  'Prévia grátis em 60s',
  'Só paga se amar',
  'Frete grátis Brasil',
  'Privacidade total',
] as const;

export const ChiaroscuroFaq: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const frameTiltRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [hoveredFaq, setHoveredFaq] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const activePlateIdx = hoveredFaq !== null ? hoveredFaq : openFaq;
  const activePlate = CURATORIAL_PLATES[activePlateIdx] ?? CURATORIAL_PLATES[0];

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

  const handleAlcoveMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !frameTiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const rx = -(ny - 0.5) * 7.5;
    const ry = (nx - 0.5) * 9.5;
    frameTiltRef.current.style.setProperty('--rx', rx.toFixed(2));
    frameTiltRef.current.style.setProperty('--ry', ry.toFixed(2));
    frameTiltRef.current.style.setProperty('--lx', `${(nx * 100).toFixed(1)}%`);
    frameTiltRef.current.style.setProperty('--ly', `${(ny * 100).toFixed(1)}%`);
    frameTiltRef.current.style.transform = `perspective(1200px) rotateX(${rx.toFixed(
      2
    )}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const resetAlcoveTilt = () => {
    if (!frameTiltRef.current) return;
    frameTiltRef.current.style.setProperty('--rx', '0');
    frameTiltRef.current.style.setProperty('--ry', '0');
    frameTiltRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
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
      className="relative overflow-x-clip bg-transparent text-[#efeae0]"
    >
      {/* Spotlight 3000K em GPU (somente desktop) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="gallery-spotlight-3000k hidden md:block"
      />

      {/* Vinheta arquitetônica chiaroscuro superior/inferior para fundir a sala escura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 24% 46%, rgba(200,174,120,0.08) 0%, transparent 66%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 py-18 sm:px-6 sm:py-24 md:px-10 lg:px-14 lg:py-32">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* ESQUERDA (5 COLS DESKTOP): ALCOVA CHIAROSCURO COM OBRA ILUMINADA QUE REAGE A CADA PERGUNTA */}
          <div className="hidden lg:col-span-5 lg:block">
            <div
              onPointerMove={handleAlcoveMove}
              onPointerLeave={resetAlcoveTilt}
              className="sticky top-28"
            >
              {/* Nicho de parede museológica com trilho de latão e facho de luz 2700K */}
              <div className="relative overflow-hidden rounded-[22px] border border-[#efeae0]/[0.09] bg-[linear-gradient(180deg,#1c1914_0%,#14120e_58%,#100e0b_100%)] px-8 pb-8 pt-10 shadow-[0_36px_90px_rgba(0,0,0,0.55)]">
                {/* Luminária linear de galeria (picture-light em latão) */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-7 flex flex-col items-center"
                >
                  <div className="h-[3px] w-36 rounded-full bg-gradient-to-r from-[#5a4828] via-[#d7ba7d] to-[#5a4828] shadow-[0_0_24px_rgba(232,198,126,0.65)]" />
                  <div
                    className="pointer-events-none -mt-1 h-24 w-80 opacity-85"
                    style={{
                      background:
                        'radial-gradient(ellipse 56% 100% at 50% 0%, rgba(244,213,144,0.34) 0%, rgba(214,174,98,0.10) 48%, transparent 80%)',
                    }}
                  />
                </div>

                {/* Quadro oficial Arabesco Dourada suspenso sob o facho de luz */}
                <div className="relative -mt-20 flex justify-center">
                  <div
                    ref={frameTiltRef}
                    className="relative w-full max-w-[274px] transition-transform duration-300 ease-out will-change-transform xl:max-w-[296px]"
                  >
                    <MuseumFrame frameId="gold" shadowVariant="dark" interactiveLighting>
                      <div className="relative h-full w-full overflow-hidden bg-[#12100d]">
                        {CURATORIAL_PLATES.map((plate, idx) => {
                          const isCurrent = idx === activePlateIdx;
                          return (
                            <img
                              key={plate.plateCode}
                              src={plate.image}
                              alt={plate.captionTitle}
                              loading={idx === 0 ? 'eager' : 'lazy'}
                              decoding="async"
                              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isCurrent
                                  ? plate.zoomMacro
                                    ? 'scale-[1.58] opacity-100'
                                    : 'scale-100 opacity-100'
                                  : 'scale-[1.06] opacity-0'
                              }`}
                            />
                          );
                        })}

                        {/* Selo ótico discreto no canto inferior quando em modo macro textura (Q3) */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute bottom-3 right-3 transition-opacity duration-500 ${
                            activePlate.zoomMacro ? 'opacity-100' : 'opacity-0'
                          }`}
                        >
                          <span className="mono inline-flex items-center gap-1.5 rounded-full border border-[#f4d898]/40 bg-[#12100d]/82 px-2.5 py-1 text-[8.5px] uppercase tracking-[0.18em] text-[#e5c888] backdrop-blur-md">
                            <span className="h-1 w-1 rounded-full bg-[#e5c888]" />
                            Fine Art 310g · 4K
                          </span>
                        </div>
                      </div>
                    </MuseumFrame>

                    {/* Fotografia original de referência pinada ao lado (prova visual instantânea) */}
                    <div
                      className={`pointer-events-none absolute -bottom-3 -left-5 z-30 w-[86px] origin-bottom-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        activePlate.refPhoto
                          ? 'translate-y-0 -rotate-[6deg] opacity-100'
                          : 'translate-y-3 -rotate-[12deg] opacity-0'
                      }`}
                    >
                      {activePlate.refPhoto && (
                        <div className="overflow-hidden rounded-[5px] border border-[#efeae0]/25 bg-[#f4f1e8] p-1 pb-4 shadow-[0_14px_30px_rgba(0,0,0,0.62)]">
                          <img
                            src={activePlate.refPhoto}
                            alt={activePlate.refLabel ?? 'Foto original'}
                            className="aspect-[4/5] w-full rounded-[2px] object-cover"
                          />
                          <p className="mt-1 text-center font-sans text-[7.5px] font-medium uppercase tracking-[0.14em] text-[#4c453b]">
                            {activePlate.refLabel}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Placa curatorial de museu abaixo do quadro */}
                <div
                  key={activePlate.plateCode}
                  className="animate-modal-in mt-8 border-t border-[#efeae0]/10 pt-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono text-[9.5px] uppercase tracking-[0.22em] text-[#c8ae78]">
                      {activePlate.plateCode}
                    </span>
                    <span className="font-display text-[13px] italic text-[#9b9385]">
                      {activePlate.roman} / vi
                    </span>
                  </div>
                  <p className="mt-2 font-display text-[19px] font-normal leading-snug text-[#f6f1e6]">
                    {activePlate.captionTitle}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.55] text-[#9b9385]">
                    {activePlate.captionSub}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* DIREITA (7 COLS DESKTOP / FULL MOBILE): CATÁLOGO EDITORIAL CURATORIAL */}
          <div className="lg:col-span-7">
            {/* Cabeçalho de revista de arte com numeral romano fantasma */}
            <div className="relative pb-7 sm:pb-9">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="mono text-[10px] uppercase tracking-[0.24em] text-[#c8ae78]/90">
                    Sala do Curador · Transparência de Ateliê
                  </p>
                  <h2 className="headline-2 mt-3 text-[#efeae0]">
                    <span className="editorial-reveal-mask">
                      <span className="editorial-reveal-line">Antes de enviar&nbsp;</span>
                    </span>
                    <span className="editorial-reveal-mask">
                      <span
                        className="editorial-reveal-line editorial-italic"
                        style={{ transitionDelay: '90ms' }}
                      >
                        sua foto.
                      </span>
                    </span>
                  </h2>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden select-none font-display text-[5.2rem] font-normal italic leading-[0.75] text-[#efeae0]/[0.06] sm:block"
                >
                  IV
                </span>
              </div>

              {/* Faixa tipográfica silenciosa de garantias (substitui as 4 caixas genéricas!) */}
              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#efeae0]/12 pt-4 text-[11px] text-[#b8afa0] sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:text-[12px]">
                {PROVENANCE_LEDGER.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="hidden text-[8px] text-[#c8ae78]/65 sm:inline">
                        ◆
                      </span>
                    )}
                    <span className="inline-flex items-center gap-2 sm:inline">
                      <span aria-hidden="true" className="text-[7px] text-[#c8ae78]/70 sm:hidden">
                        ◆
                      </span>
                      <span>{item}</span>
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* PRANCHA COMPACTA NO MOBILE (< lg): exibe a obra viva reagindo a cada pergunta tocada */}
            <div className="mb-7 flex items-center gap-4 rounded-[18px] border border-[#efeae0]/12 bg-[#1a1712]/90 p-3.5 shadow-[0_18px_42px_rgba(0,0,0,0.4)] lg:hidden">
              <div className="w-[74px] shrink-0">
                <MuseumFrame frameId="gold" shadowVariant="dark" interactiveLighting={false}>
                  <img
                    key={activePlate.plateCode}
                    src={activePlate.image}
                    alt={activePlate.captionTitle}
                    className={`h-full w-full object-cover transition-transform duration-500 ${
                      activePlate.zoomMacro ? 'scale-[1.45]' : 'scale-100'
                    }`}
                  />
                </MuseumFrame>
              </div>
              <div key={activePlate.plateCode} className="animate-modal-in min-w-0 flex-1">
                <span className="mono text-[9px] uppercase tracking-[0.2em] text-[#c8ae78]">
                  {activePlate.plateCode}
                </span>
                <p className="mt-1 font-display text-[16px] leading-tight text-[#f6f1e6]">
                  {activePlate.captionTitle}
                </p>
                <p className="mt-1 text-[11.5px] leading-[1.45] text-[#a59c8d]">
                  {activePlate.captionSub}
                </p>
              </div>
            </div>

            {/* ÍNDICE DE PERGUNTAS — CATÁLOGO EDITORIAL (SEM CARA DE ACCORDION GENÉRICO!) */}
            <div
              onMouseLeave={() => setHoveredFaq(null)}
              className="divide-y divide-[#efeae0]/10 border-y border-[#efeae0]/14"
            >
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                const plate = CURATORIAL_PLATES[idx] ?? CURATORIAL_PLATES[0];
                const panelId = `faq-panel-${idx}`;

                return (
                  <div
                    key={item.q}
                    onMouseEnter={() => {
                      if (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
                        setHoveredFaq(idx);
                      }
                    }}
                    className={`group relative transition-colors duration-500 ${
                      isOpen ? 'bg-[#efeae0]/[0.03]' : 'hover:bg-[#efeae0]/[0.018]'
                    }`}
                  >
                    {/* Fio luminoso dourado horizontal quando ativo */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-[#d8b872]/85 via-[#c8ae78]/35 to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaq(idx)}
                      className="grid w-full grid-cols-[2.2rem_1fr_1.5rem] items-baseline gap-x-3 px-2 py-5 text-left sm:grid-cols-[3rem_1fr_1.75rem] sm:gap-x-4 sm:px-3 sm:py-6"
                    >
                      <span
                        className={`font-display text-[17px] italic transition-colors duration-300 sm:text-[19px] ${
                          isOpen
                            ? 'text-[#d8b872]'
                            : 'text-[#736b5f] group-hover:text-[#b8afa0]'
                        }`}
                      >
                        {plate.roman}.
                      </span>

                      <span
                        className={`font-display text-[1.12rem] font-normal leading-[1.32] tracking-[-0.012em] transition-all duration-300 sm:text-[1.32rem] lg:text-[1.42rem] ${
                          isOpen
                            ? 'text-[#faf5ea]'
                            : 'text-[#a39a8c] group-hover:translate-x-1 group-hover:text-[#efeae0]'
                        }`}
                      >
                        {item.q}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`ml-auto flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? 'rotate-90 border-[#c8ae78]/60 bg-[#c8ae78]/12 text-[#e0c27f]'
                            : 'border-[#efeae0]/14 text-[#8c8477] group-hover:border-[#efeae0]/35 group-hover:text-[#efeae0]'
                        }`}
                      >
                        <ArrowUpRight className="h-3 w-3" />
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
                        <div className="grid grid-cols-[2.2rem_1fr] gap-x-3 px-2 sm:grid-cols-[3rem_1fr] sm:gap-x-4 sm:px-3">
                          <div
                            className={`col-start-2 max-w-[56ch] pb-6 pt-0.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pb-7 ${
                              isOpen
                                ? 'translate-y-0 opacity-100 delay-75'
                                : 'translate-y-2 opacity-0 delay-0'
                            }`}
                          >
                            <p className="text-[13.5px] leading-[1.7] text-[#ccc2b0] sm:text-[14.5px]">
                              {item.a}
                            </p>
                            <p className="mono mt-3.5 inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.18em] text-[#c8ae78]/90">
                              <span
                                aria-hidden="true"
                                className="h-1 w-1 rounded-full bg-[#c8ae78]"
                              />
                              <span>{plate.factTag}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* BARRA DE CONCIERGE HUMANO DO ATELIÊ */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[18px] border border-[#efeae0]/12 bg-[linear-gradient(135deg,rgba(239,234,224,0.045)_0%,rgba(200,174,120,0.035)_100%)] p-5 sm:flex-row sm:items-center sm:px-6 sm:py-5">
              <div>
                <p className="mono inline-flex items-center gap-2 text-[9.5px] uppercase tracking-[0.2em] text-[#c8ae78]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#c8ae78] shadow-[0_0_8px_rgba(200,174,120,0.9)]"
                  />
                  Curadoria humana · Resposta rápida
                </p>
                <p className="mt-1.5 font-display text-[17px] leading-snug text-[#f6f1e6] sm:text-[18.5px]">
                  Em dúvida se sua foto fica boa?{' '}
                  <span className="italic text-[#d2c8b6]">Avaliamos agora sem compromisso.</span>
                </p>
              </div>

              <a
                href="https://wa.me/5534997951358?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%20os%20quadros%20do%20Atelier%20by%20Malta."
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Conversar"
                className="btn-primary-on-dark min-h-[46px] w-full shrink-0 sm:min-h-[44px] sm:w-auto"
              >
                <span>Falar no WhatsApp</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
