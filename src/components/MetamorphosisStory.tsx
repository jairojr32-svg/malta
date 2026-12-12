import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import { MuseumFrame } from './MuseumFrame';

interface MetamorphosisStoryProps {
  onStartNow: () => void;
  onSelectMaster?: (masterId: string) => void;
  onOverlayChange?: (open: boolean) => void;
}

interface CollectorCard {
  id: string;
  masterId: string;
  quote: string;
  author: string;
  city: string;
  master: string;
  size: string;
  frameLabel: string;
  artworkSrc: string;
}

const COLLECTOR_CARDS: CollectorCard[] = [
  {
    id: 'fernanda-pai',
    masterId: 'rembrandt',
    quote:
      'Meu pai fez 70 anos e detesta ganhar roupa ou relógio. Peguei uma foto dele tomando café no sítio, sem ele saber. Quando abriu o quadro na frente dos netos, a voz embargou e ele pendurou no mesmo dia no escritório.',
    author: 'Fernanda Bastos',
    city: 'Curitiba, PR',
    master: 'Rembrandt',
    size: '36 × 48 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_01_rembrandt_pai.webp',
  },
  {
    id: 'camila-pacoca',
    masterId: 'vermeer',
    quote:
      'A Paçoca tem 14 anos e manda na casa inteira. Fiz a prévia no susto achando que ia ficar caricato, mas quando vi a luz de janela no pelo dela eu comprei na hora. Todo amigo que entra no apê tira foto do quadro.',
    author: 'Camila Duarte',
    city: 'São Paulo, SP',
    master: 'Johannes Vermeer',
    size: '27 × 36 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_03_vermeer_gato.webp',
  },
  {
    id: 'juliana-klimt',
    masterId: 'klimt',
    quote:
      'Comprei pra mim mesma no dia em que assinei a chave do meu primeiro apartamento. Mandei uma foto que eu amava do meu aniversário e o dourado do Klimt com a moldura deixou minha sala com cara de galeria de verdade.',
    author: 'Juliana Tavares',
    city: 'Salvador, BA',
    master: 'Gustav Klimt',
    size: '36 × 48 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_04_klimt_mulher.webp',
  },
  {
    id: 'thiago-bento',
    masterId: 'vangogh',
    quote:
      'O Bento é um vira-lata caramelo que a gente adotou na estrada há oito anos. Ver a carinha dele com aquela pincelada grossa do Van Gogh na parede da sala é a coisa mais bonita da casa — e a prévia saiu antes de eu terminar o café.',
    author: 'Thiago Mendonça',
    city: 'Belo Horizonte, MG',
    master: 'Van Gogh',
    size: '27 × 36 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_05_vangogh_caramelo.webp',
  },
  {
    id: 'rafael-avos',
    masterId: 'davinci',
    quote:
      'Peguei uma foto antiga da minha vó com meu vô, toda amarelada do álbum da sala. Ele já faleceu há seis anos. Quando entreguei o quadro no domingo de Páscoa, ela sentou no sofá e ficou passando a mão na moldura em silêncio.',
    author: 'Rafael Nogueira',
    city: 'Florianópolis, SC',
    master: 'Leonardo da Vinci',
    size: '46 × 64 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_02_davinci_avos.webp',
  },
  {
    id: 'patricia-helena',
    masterId: 'monet',
    quote:
      'A Helena cresce tão rápido que dá um aperto no peito. Escolhemos uma foto dela no parque aos seis anos e pedimos no estilo Monet. Chegou super bem embalado em cinco dias e virou a peça principal do corredor.',
    author: 'Patrícia Almeida',
    city: 'Porto Alegre, RS',
    master: 'Claude Monet',
    size: '46 × 64 cm',
    frameLabel: 'Arabesco Dourada',
    artworkSrc: '/assets/collectors/collector_06_monet_filha.webp',
  },
];

export const MetamorphosisStory: React.FC<MetamorphosisStoryProps> = ({
  onStartNow,
  onSelectMaster,
  onOverlayChange,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cardTiltRefs = useRef<(HTMLDivElement | null)[]>([]);
  const artworkParallaxRefs = useRef<(HTMLImageElement | null)[]>([]);
  const lightboxFrameRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const physicsRef = useRef({
    dragging: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    dragDist: 0,
    coastVx: 0,
    lastScrollLeft: 0,
    smoothVel: 0,
    rafId: 0,
  });

  const total = COLLECTOR_CARDS.length;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const revealIfVisible = () => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 180 && r.bottom > -120) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (revealIfVisible()) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) || revealIfVisible()) {
          setRevealed(true);
          obs.disconnect();
          window.removeEventListener('scroll', onScroll);
        }
      },
      { threshold: 0.01, rootMargin: '240px 0px 240px 0px' }
    );
    const onScroll = () => {
      if (revealIfVisible()) {
        obs.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    obs.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const open = lightboxIdx !== null;
    onOverlayChange?.(open);
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % total));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + total) % total));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      onOverlayChange?.(false);
    };
  }, [lightboxIdx, onOverlayChange, total]);

  const startPhysicsLoop = useCallback(() => {
    const p = physicsRef.current;
    if (p.rafId) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let prev = performance.now();

    const tick = (now: number) => {
      const scroller = scrollerRef.current;
      if (!scroller) {
        p.rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.008, (now - prev) / 1000));
      prev = now;

      if (!p.dragging && Math.abs(p.coastVx) > 0.15) {
        scroller.scrollLeft += p.coastVx * (dt * 60);
        p.coastVx *= Math.pow(0.92, dt * 60);
        if (
          scroller.scrollLeft <= 0 ||
          scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1
        ) {
          p.coastVx = 0;
        }
      } else if (!p.dragging) {
        p.coastVx = 0;
      }

      const rawDelta = scroller.scrollLeft - p.lastScrollLeft;
      p.lastScrollLeft = scroller.scrollLeft;
      const targetVel = Math.max(-42, Math.min(42, rawDelta));
      p.smoothVel += (targetVel - p.smoothVel) * Math.min(1, dt * 11);

      const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const progress = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(0.14 + progress * 0.86).toFixed(4)})`;
      }

      if (!prefersReduced) {
        const norm = p.smoothVel / 42;
        const rotY = (-norm * 5.0).toFixed(2);
        const skewX = (-norm * 1.4).toFixed(2);
        const scale = (1 - Math.abs(norm) * 0.015).toFixed(4);
        const imgShiftX = (-norm * 8).toFixed(2);

        for (let i = 0; i < total; i++) {
          const cardEl = cardTiltRefs.current[i];
          if (cardEl) {
            cardEl.style.transform =
              Math.abs(p.smoothVel) < 0.05
                ? 'perspective(1200px) rotateY(0deg) skewX(0deg) scale(1)'
                : `perspective(1200px) rotateY(${rotY}deg) skewX(${skewX}deg) scale(${scale})`;
          }
          const imgEl = artworkParallaxRefs.current[i];
          if (imgEl) {
            imgEl.style.transform =
              Math.abs(p.smoothVel) < 0.05
                ? 'translate3d(0,0,0) scale(1.03)'
                : `translate3d(${imgShiftX}px, 0, 0) scale(1.06)`;
          }
        }
      }

      const settled = !p.dragging && Math.abs(p.coastVx) < 0.15 && Math.abs(p.smoothVel) < 0.05;
      if (settled) {
        p.smoothVel = 0;
        p.rafId = 0;
        return;
      }
      p.rafId = requestAnimationFrame(tick);
    };

    p.rafId = requestAnimationFrame(tick);
  }, [total]);

  useEffect(() => {
    const p = physicsRef.current;
    return () => {
      if (p.rafId) cancelAnimationFrame(p.rafId);
    };
  }, []);

  const scrollToCard = (idx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, idx));
    setActiveIdx(clamped);
    const scroller = scrollerRef.current;
    if (!scroller) return;
    physicsRef.current.coastVx = 0;
    const cardEl = scroller.children[clamped] as HTMLElement | undefined;
    if (cardEl) {
      const targetLeft = cardEl.offsetLeft - scroller.offsetLeft;
      scroller.scrollTo({ left: targetLeft, behavior: 'smooth' });
      startPhysicsLoop();
    }
  };

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    startPhysicsLoop();
    const firstCard = scroller.children[0] as HTMLElement | undefined;
    if (!firstCard) return;
    const gap = parseFloat(window.getComputedStyle(scroller).columnGap || '24') || 24;
    const step = firstCard.offsetWidth + gap;
    const idx = Math.max(0, Math.min(total - 1, Math.round(scroller.scrollLeft / step)));
    if (idx !== activeIdx) setActiveIdx(idx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button[data-inspect-trigger]')) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const p = physicsRef.current;
    p.dragging = true;
    p.pointerId = e.pointerId;
    p.startX = e.clientX;
    p.lastX = e.clientX;
    p.startScrollLeft = scroller.scrollLeft;
    p.dragDist = 0;
    p.coastVx = 0;
    p.lastScrollLeft = scroller.scrollLeft;

    scroller.setPointerCapture(e.pointerId);
    setIsDragging(true);
    startPhysicsLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging || e.pointerId !== p.pointerId) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const dx = e.clientX - p.lastX;
    p.lastX = e.clientX;
    p.dragDist = Math.abs(e.clientX - p.startX);
    p.coastVx = -dx * 1.15;
    scroller.scrollLeft = p.startScrollLeft - (e.clientX - p.startX);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    p.dragging = false;
    setIsDragging(false);
    try {
      scrollerRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    startPhysicsLoop();
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (physicsRef.current.dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
    e.currentTarget.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(0)}px`);
  };

  const handleLightboxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !lightboxFrameRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    lightboxFrameRef.current.style.setProperty('--rx', (-ny * 6).toFixed(2));
    lightboxFrameRef.current.style.setProperty('--ry', (nx * 7).toFixed(2));
    lightboxFrameRef.current.style.setProperty('--lx', `${((nx + 1) * 50).toFixed(1)}%`);
    lightboxFrameRef.current.style.setProperty('--ly', `${((ny + 1) * 50).toFixed(1)}%`);
    lightboxFrameRef.current.style.transform = `perspective(1200px) rotateX(${(-ny * 6).toFixed(
      2
    )}deg) rotateY(${(nx * 7).toFixed(2)}deg)`;
  };

  const resetLightboxTilt = () => {
    if (lightboxFrameRef.current) {
      lightboxFrameRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const inspectedCard = lightboxIdx !== null ? COLLECTOR_CARDS[lightboxIdx] : null;

  return (
    <div
      ref={sectionRef}
      data-ambient-stop="sanctuary"
      data-nav-theme="light"
      data-revealed={revealed ? 'true' : 'false'}
      className="relative flex min-h-[82svh] w-full flex-col justify-center overflow-hidden bg-transparent py-16 text-[#1a1714] sm:min-h-[88svh] sm:py-24 md:py-28"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1360px] flex-wrap items-end justify-between gap-5 px-5 sm:gap-6 sm:px-6 md:px-12">
        <div>
          <h2 className="headline-2 text-[#1a1714]">
            <span className="editorial-reveal-mask">
              <span className="editorial-reveal-line">Nas paredes de quem&nbsp;</span>
            </span>
            <span className="editorial-reveal-mask">
              <span
                className="editorial-reveal-line editorial-italic"
                style={{ transitionDelay: '90ms' }}
              >
                já eternizou.
              </span>
            </span>
          </h2>
          <p className="narrative-2 mt-3 text-[#4c453b]">
            Mais de 2.800 obras emolduradas entregues em todo o Brasil · Avaliação 4,9 / 5
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="mono mr-1 text-[11px] tracking-[0.18em] text-[#6e6659]">
            <span className="text-[#1a1714]">0{activeIdx + 1}</span> / 0{total}
          </span>
          <button
            type="button"
            onClick={() => scrollToCard(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="Depoimento anterior"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#1a1714]/18 bg-[#f4f2eb]/70 text-[#1a1714] backdrop-blur-md transition-all hover:border-[#1a1714] hover:bg-[#1a1714] hover:text-[#efeae0] disabled:opacity-30"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToCard(activeIdx + 1)}
            disabled={activeIdx === total - 1}
            aria-label="Próximo depoimento"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#1a1714]/18 bg-[#f4f2eb]/70 text-[#1a1714] backdrop-blur-md transition-all hover:border-[#1a1714] hover:bg-[#1a1714] hover:text-[#efeae0] disabled:opacity-30"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* CARROSSEL COM DRAG FÍSICO + INÉRCIA + 3D VELOCITY TILT */}
      <div className="relative z-20 mt-9 w-full sm:mt-12">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          data-cursor={isDragging ? 'Soltar' : 'Arrastar'}
          className={`no-scrollbar flex gap-4 overflow-x-auto scroll-pl-5 px-5 pb-7 pt-2 select-none sm:gap-6 sm:scroll-pl-6 sm:px-6 sm:pb-8 md:scroll-pl-12 md:px-12 lg:scroll-pl-[max(3rem,calc((100vw-1360px)/2+3rem))] lg:px-[max(3rem,calc((100vw-1360px)/2+3rem))] ${
            isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
          }`}
        >
          {COLLECTOR_CARDS.map((card, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardTiltRefs.current[idx] = el;
                }}
                className="w-[86vw] max-w-[368px] shrink-0 snap-start will-change-transform sm:w-[430px] sm:max-w-none md:w-[460px] lg:w-[490px]"
              >
                <article
                  onMouseMove={handleCardMouseMove}
                  onClick={() => {
                    if (physicsRef.current.dragDist > 6) return;
                    scrollToCard(idx);
                  }}
                  style={{ transitionDelay: revealed ? `${idx * 65}ms` : '0ms' }}
                  className={`collector-card-enter liquid-glass-light group relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] p-5 sm:p-6 ${
                    isActive
                      ? 'shadow-[0_28px_60px_rgba(26,23,20,0.13)] ring-1 ring-[#1a1714]/22'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="collector-card-sheen pointer-events-none absolute inset-0 rounded-[18px]"
                  />

                  <div className="relative z-10 grid grid-cols-[76px_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-start sm:gap-x-5 sm:gap-y-0">
                    <button
                      type="button"
                      data-inspect-trigger="true"
                      data-cursor="Inspecionar"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxIdx(idx);
                      }}
                      aria-label={`Ampliar obra estilo ${card.master} de ${card.author}`}
                      className="group/art relative w-[76px] shrink-0 text-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:scale-[1.02] focus-visible:outline-none sm:row-span-2 sm:w-[120px]"
                    >
                      <MuseumFrame frameId="gold" shadowVariant="light">
                        <img
                          ref={(el) => {
                            artworkParallaxRefs.current[idx] = el;
                          }}
                          src={card.artworkSrc}
                          alt={`Obra estilo ${card.master} de ${card.author}`}
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full scale-[1.03] object-cover will-change-transform"
                        />
                      </MuseumFrame>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full bg-[#1a1714]/82 text-[#efeae0] opacity-90 backdrop-blur-md transition-all duration-300 sm:bottom-2 sm:right-2 sm:h-7 sm:w-7 sm:opacity-0 sm:group-hover/art:opacity-100"
                      >
                        <Expand className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      </span>
                    </button>

                    <div className="min-w-0 sm:pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                        <span className="mono text-[10px] uppercase tracking-[0.18em] text-[#6e6659]">
                          0{idx + 1} · {card.master}
                        </span>
                        <span className="mono text-[10px] uppercase tracking-[0.14em] text-[#8c6a32]">
                          {card.size}
                        </span>
                      </div>

                      {/* Placa de proveniência mobile ao lado da miniatura */}
                      <div className="mt-2 sm:hidden">
                        <p className="font-display text-[17px] font-medium leading-tight text-[#1a1714]">
                          {card.author}
                        </p>
                        <p className="mono mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#6e6659]">
                          {card.city}
                        </p>
                      </div>
                    </div>

                    <blockquote className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:mt-3">
                      <p className="font-display text-[1.12rem] font-normal italic leading-[1.46] tracking-[-0.01em] text-[#1a1714] sm:text-[1.26rem] sm:leading-[1.42]">
                        “{card.quote}”
                      </p>
                    </blockquote>
                  </div>

                  <footer className="relative z-10 mt-5 flex items-center justify-between gap-3 border-t border-[#1a1714]/12 pt-3.5 sm:mt-6 sm:pt-4">
                    <p className="mono truncate text-[10px] uppercase tracking-[0.16em] text-[#6e6659] sm:hidden">
                      {card.frameLabel}
                    </p>
                    <div className="hidden sm:block">
                      <p className="font-display text-[16px] font-medium leading-tight text-[#1a1714]">
                        {card.author}
                      </p>
                      <p className="mono mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#6e6659]">
                        {card.city}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-inspect-trigger="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxIdx(idx);
                      }}
                      className="mono inline-flex min-h-[36px] shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#6e6659] transition-colors hover:text-[#1a1714] sm:min-h-0"
                    >
                      <span>Ver obra</span>
                      <Expand className="h-2.5 w-2.5" />
                    </button>
                  </footer>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      {/* Barra inferior com trilho contínuo + dots + CTA */}
      <div className="relative z-20 mx-auto mt-4 flex w-full max-w-[1360px] flex-col gap-5 px-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 md:px-12">
        <div className="flex items-center justify-between gap-4 sm:justify-start sm:gap-5">
          <div className="relative h-[2px] w-28 overflow-hidden rounded-full bg-[#1a1714]/14 sm:w-40">
            <div
              ref={progressBarRef}
              style={{ transform: 'scaleX(0.16)' }}
              className="h-full w-full origin-left bg-[#8c6a32] will-change-transform"
            />
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1" role="tablist" aria-label="Navegar depoimentos">
            {COLLECTOR_CARDS.map((c, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Ver depoimento de ${c.author}`}
                  onClick={() => scrollToCard(idx)}
                  className="group flex h-8 items-center justify-center px-1"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? 'h-[3px] w-7 bg-[#1a1714]'
                        : 'h-1.5 w-1.5 bg-[#1a1714]/25 group-hover:bg-[#1a1714]/65'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNow}
          className="btn-primary w-full justify-center sm:w-auto"
        >
          <span>Criar minha obra</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* LIGHTBOX CHIAROSCURO DE INSPEÇÃO DA OBRA */}
      {inspectedCard && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Obra estilo ${inspectedCard.master} de ${inspectedCard.author}`}
          data-lenis-prevent="true"
          onClick={() => setLightboxIdx(null)}
          className="animate-modal-in fixed inset-0 z-[10050] flex items-center justify-center bg-[#12100d]/92 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-[#efeae0] backdrop-blur-2xl sm:p-5 md:p-10"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerMove={handleLightboxPointerMove}
            onPointerLeave={resetLightboxTilt}
            className="relative grid max-h-[90dvh] w-full max-w-[980px] grid-cols-1 items-start gap-6 overflow-y-auto overscroll-contain rounded-[20px] border border-[#f8ecd2]/14 bg-[#1a1713]/92 p-5 shadow-[0_40px_120px_rgba(0,0,0,0.75)] sm:gap-8 sm:rounded-[22px] sm:p-6 md:max-h-[92dvh] md:grid-cols-12 md:items-center md:gap-12 md:p-10"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Fechar inspeção"
              className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#efeae0]/15 bg-[#1a1713]/75 text-[#efeae0]/75 backdrop-blur-md transition-colors hover:border-[#efeae0]/40 hover:text-[#efeae0] sm:right-5 sm:top-5"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto w-[168px] sm:w-[220px] md:col-span-5 md:w-full">
              <div
                ref={lightboxFrameRef}
                className="transition-transform duration-300 ease-out will-change-transform"
              >
                <MuseumFrame frameId="gold" shadowVariant="dark" interactiveLighting>
                  <img
                    src={inspectedCard.artworkSrc}
                    alt={`Obra estilo ${inspectedCard.master} de ${inspectedCard.author}`}
                    className="h-full w-full object-cover"
                  />
                </MuseumFrame>
              </div>
            </div>

            <div className="flex flex-col justify-between md:col-span-7">
              <div>
                <p className="eyebrow text-[#c8ae78]">
                  Acervo · 0{lightboxIdx + 1} / 0{total}
                </p>
                <h3 className="headline-3 mt-2 text-[#efeae0]">
                  Estilo <span className="editorial-italic">{inspectedCard.master}</span>
                </h3>

                <dl className="mt-4 grid grid-cols-2 gap-4 border-y border-[#efeae0]/12 py-3.5 sm:mt-5 sm:py-4">
                  <div>
                    <dt className="mono text-[10px] uppercase tracking-[0.16em] text-[#8e8679]">
                      Formato
                    </dt>
                    <dd className="mt-1 text-sm text-[#efeae0]">{inspectedCard.size}</dd>
                  </div>
                  <div>
                    <dt className="mono text-[10px] uppercase tracking-[0.16em] text-[#8e8679]">
                      Moldura
                    </dt>
                    <dd className="mt-1 text-sm text-[#efeae0]">{inspectedCard.frameLabel}</dd>
                  </div>
                </dl>

                <blockquote className="mt-5 sm:mt-6">
                  <p className="font-display text-[1.16rem] italic leading-[1.46] text-[#efeae0]/95 sm:text-[1.3rem] sm:leading-[1.48]">
                    “{inspectedCard.quote}”
                  </p>
                  <footer className="mt-3.5 sm:mt-4">
                    <p className="font-display text-base text-[#efeae0]">{inspectedCard.author}</p>
                    <p className="mono text-[10.5px] uppercase tracking-[0.16em] text-[#8e8679]">
                      {inspectedCard.city}
                    </p>
                  </footer>
                </blockquote>
              </div>

              <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Obra anterior"
                    onClick={() => setLightboxIdx((lightboxIdx - 1 + total) % total)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#efeae0]/18 text-[#efeae0] transition-colors hover:border-[#c8ae78] hover:text-[#c8ae78]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próxima obra"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % total)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#efeae0]/18 text-[#efeae0] transition-colors hover:border-[#c8ae78] hover:text-[#c8ae78]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const mId = inspectedCard.masterId;
                    setLightboxIdx(null);
                    if (onSelectMaster) {
                      onSelectMaster(mId);
                    } else {
                      onStartNow();
                    }
                  }}
                  className="btn-primary-on-dark min-h-[46px] w-full justify-center sm:min-h-[42px] sm:w-auto"
                >
                  <span>Criar no estilo {inspectedCard.master}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
