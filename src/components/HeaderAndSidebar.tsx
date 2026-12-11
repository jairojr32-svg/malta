import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X, ArrowUpRight, Play } from 'lucide-react';
import { MASTER_ARTISTS, NAV_CHAPTERS } from '../data/atelierData';
import { AtelierLogo } from './AtelierLogo';

interface HeaderAndSidebarProps {
  activeChapterId: string;
  selectedMasterId?: string;
  theme: 'dark' | 'light';
  visible: boolean;
  onSelectMaster: (masterId: string) => void;
  onJumpTo: (sectionId: string) => void;
  onReplayIntro: () => void;
  onOverlayChange?: (open: boolean) => void;
}

export const HeaderAndSidebar: React.FC<HeaderAndSidebarProps> = ({
  activeChapterId,
  selectedMasterId,
  theme,
  visible,
  onSelectMaster,
  onJumpTo,
  onReplayIntro,
  onOverlayChange,
}) => {
  const [mastersOpen, setMastersOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hiddenOnScrollDown, setHiddenOnScrollDown] = useState(false);
  const lastScrollYRef = useRef(0);
  const scrollProgressRef = useRef<HTMLSpanElement>(null);

  const isLight = theme === 'light';

  useEffect(() => {
    onOverlayChange?.(mobileMenuOpen);
  }, [mobileMenuOpen, onOverlayChange]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollProgressRef.current && docH > 0) {
        const p = Math.max(0, Math.min(1, y / docH));
        scrollProgressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (y < 90) {
        setHiddenOnScrollDown(false);
      } else {
        const delta = y - lastScrollYRef.current;
        if (delta > 12) {
          setHiddenOnScrollDown(true);
          setMastersOpen(false);
        } else if (delta < -8) {
          setHiddenOnScrollDown(false);
        }
      }
      lastScrollYRef.current = y;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY < 72) setHiddenOnScrollDown(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMastersOpen(false);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (!visible) return null;

  const glassClass = isLight
    ? 'nav-light liquid-glass-light text-[#161511]'
    : 'nav-dark liquid-glass-dark text-[#f2efe8]';

  const activePillCls = isLight
    ? 'bg-[#161511]/[0.07] text-[#161511]'
    : 'bg-[#f2efe8]/[0.12] text-[#f2efe8]';

  const inactiveLinkCls = isLight
    ? 'text-[#161511]/65 hover:text-[#161511]'
    : 'text-[#f2efe8]/65 hover:text-[#f2efe8]';

  const shouldHideDock = hiddenOnScrollDown && !mobileMenuOpen && !mastersOpen;
  const activeChapter = NAV_CHAPTERS.find((ch) => ch.id === activeChapterId) ?? NAV_CHAPTERS[0];

  return (
    <div
      data-lenis-prevent="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] w-full px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:px-4 md:px-8 print:hidden"
    >
      <div
        className={`mx-auto flex w-full justify-center transition-all duration-500 ease-out ${
          shouldHideDock
            ? '-translate-y-[calc(100%+env(safe-area-inset-top)+1.5rem)] opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <header
          className={`pointer-events-auto relative inline-flex w-full max-w-[404px] items-center rounded-full transition-colors duration-300 lg:w-auto lg:max-w-full ${glassClass}`}
        >
          <nav
            aria-label="Navegação principal"
            className="flex h-[50px] w-full items-center justify-between gap-1.5 pl-2 pr-1.5 sm:pl-2.5 lg:w-auto lg:justify-start lg:gap-2"
          >
            {/* Emblema puro da Maison Atelier by Malta (sem escrita) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onJumpTo('mestres');
              }}
              aria-label="Atelier by Malta — Voltar ao início"
              title="Atelier by Malta"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105"
            >
              <AtelierLogo isLight={isLight} />
            </button>

            <span aria-hidden="true" className="h-4 w-[1px] shrink-0 bg-current/15" />

            {/* Wayfinder centralizado do capítulo ativo (< lg) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={`Capítulo atual: ${activeChapter.label}. Abrir navegação`}
              className="flex min-h-[40px] min-w-0 flex-1 items-center justify-center gap-1 rounded-full px-0.5 text-center transition-opacity hover:opacity-100 sm:gap-1.5 sm:px-1 lg:hidden"
            >
              <span className="truncate text-[9.5px] font-medium uppercase tracking-[0.1em] opacity-85 sm:text-[10.5px] sm:tracking-[0.14em]">
                <span className="font-display text-[11.5px] italic normal-case tracking-normal opacity-75 sm:text-[12px]">
                  {activeChapter.roman}
                </span>
                <span aria-hidden="true" className="mx-1 opacity-45 sm:mx-1.5">
                  ·
                </span>
                <span>{activeChapter.label}</span>
              </span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 opacity-65 transition-transform duration-200 ${
                  mobileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Links desktop */}
            <div className="hidden items-center gap-0.5 lg:flex">
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={mastersOpen}
                  aria-haspopup="menu"
                  onClick={() => setMastersOpen((v) => !v)}
                  className={`nav-btn ${
                    activeChapterId === 'mestres' ? activePillCls : inactiveLinkCls
                  }`}
                >
                  <span>A Coleção</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-200 ${
                      mastersOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {mastersOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMastersOpen(false)} />
                    <div
                      role="menu"
                      className={`animate-modal-in absolute left-0 top-full z-20 mt-3 w-80 overflow-hidden rounded-[14px] border shadow-2xl backdrop-blur-xl ${
                        isLight
                          ? 'border-[#161511]/12 bg-[#f4f2eb]/96 text-[#161511]'
                          : 'border-[#f2efe8]/14 bg-[#181713]/96 text-[#f2efe8]'
                      }`}
                    >
                      <div
                        className={`max-h-[410px] divide-y overflow-y-auto ${
                          isLight ? 'divide-[#161511]/10' : 'divide-[#f2efe8]/10'
                        }`}
                      >
                        {MASTER_ARTISTS.map((m) => {
                          const isCurrent = m.id === selectedMasterId;
                          return (
                            <button
                              key={m.id}
                              role="menuitem"
                              type="button"
                              onClick={() => {
                                setMastersOpen(false);
                                onSelectMaster(m.id);
                                onJumpTo('atelier');
                              }}
                              className={`flex w-full items-center gap-3.5 px-4 py-2.5 text-left transition-colors ${
                                isLight ? 'hover:bg-[#e7e5dc]/75' : 'hover:bg-[#f2efe8]/8'
                              }`}
                            >
                              <img
                                src={m.thumb}
                                alt={m.name}
                                loading="lazy"
                                className="h-10 w-8 rounded-[3px] object-cover ring-1 ring-current/12"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-display text-[15px] font-normal leading-tight">
                                  {m.name}
                                </p>
                                <p
                                  className={`mt-0.5 truncate text-[11px] ${
                                    isLight ? 'text-[#6e6a5e]' : 'text-[#aea89c]'
                                  }`}
                                >
                                  {m.shortTag} · {m.era}
                                </p>
                              </div>
                              {isCurrent && (
                                <span
                                  aria-label="Mestre selecionado"
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8c6a32]"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMastersOpen(false);
                          onJumpTo('rotunda');
                        }}
                        className={`flex w-full items-center justify-center gap-1.5 border-t py-3 text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors ${
                          isLight
                            ? 'border-[#161511]/10 bg-[#e7e5dc]/60 text-[#161511] hover:bg-[#e7e5dc]'
                            : 'border-[#f2efe8]/10 bg-[#f2efe8]/6 text-[#f2efe8] hover:bg-[#f2efe8]/12'
                        }`}
                      >
                        <span>Explorar rotunda</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {[
                { id: 'atelier', label: 'O Ateliê' },
                { id: 'historias', label: 'Histórias' },
                { id: 'duvidas', label: 'Perguntas' },
              ].map((item) => {
                const isActive = activeChapterId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onJumpTo(item.id)}
                    className={`nav-btn ${isActive ? activePillCls : inactiveLinkCls}`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <span aria-hidden="true" className="hidden h-4 w-[1px] bg-current/15 lg:block" />

            {/* Botão circular discreto Rever Filme + CTA Criar obra */}
            <div className="flex shrink-0 items-center gap-1 pl-0.5 sm:gap-1.5">
              <button
                type="button"
                onClick={onReplayIntro}
                title="Rever filme de abertura 4K"
                aria-label="Rever filme de abertura 4K"
                className={`hidden h-8 w-8 items-center justify-center rounded-full transition-colors md:inline-flex ${
                  isLight
                    ? 'text-[#4a473e] hover:bg-[#161511]/8 hover:text-[#161511]'
                    : 'text-[#aea89c] hover:bg-[#f2efe8]/12 hover:text-[#f2efe8]'
                }`}
              >
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onJumpTo('atelier');
                }}
                className={`inline-flex h-[36px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 text-[9.5px] font-medium uppercase tracking-[0.1em] transition-colors sm:px-4 sm:text-[10.5px] sm:tracking-[0.15em] ${
                  isLight
                    ? 'bg-[#161511] text-[#f2efe8] hover:bg-[#2b2923]'
                    : 'bg-[#f2efe8] text-[#161511] hover:bg-[#e4dfd2]'
                }`}
              >
                <span>Criar obra</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>

          {/* Fio contínuo de progresso de leitura ao longo da base interna do Liquid Glass dock */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-7 bottom-0 h-[1.5px] overflow-hidden rounded-full"
          >
            <span
              ref={scrollProgressRef}
              style={{ transform: 'scaleX(0)' }}
              className={`block h-full w-full origin-left will-change-transform ${
                isLight
                  ? 'bg-gradient-to-r from-[#8c6a32]/50 via-[#8c6a32] to-[#1a1714]/70'
                  : 'bg-gradient-to-r from-[#c8ae78]/45 via-[#e2c68c] to-[#efeae0]/80'
              }`}
            />
          </span>
        </header>
      </div>

      {/* Drawer Mobile Museológico com backdrop clicável + rail horizontal Os 8 Mestres */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="pointer-events-auto fixed inset-0 -z-10 bg-[#0e0c0a]/35 backdrop-blur-[4px] lg:hidden"
          />
          <div
            className={`animate-modal-in pointer-events-auto mx-auto mt-2.5 max-h-[calc(100dvh-5.5rem-env(safe-area-inset-top))] w-full max-w-[404px] overflow-y-auto overscroll-contain rounded-[22px] px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:hidden ${glassClass}`}
          >
            <ul className="divide-y divide-current/12 border-b border-current/12">
              {NAV_CHAPTERS.map((ch) => {
                const isActive = activeChapterId === ch.id;
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onJumpTo(ch.id);
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between py-2.5 text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                            isActive
                              ? isLight
                                ? 'bg-[#8c6a32] opacity-100'
                                : 'bg-[#c8ae78] opacity-100'
                              : 'opacity-0'
                          }`}
                        />
                        <span className={`headline-4 ${isActive ? 'italic' : 'opacity-85'}`}>
                          {ch.label}
                        </span>
                      </span>
                      <span className="font-display text-base italic opacity-55">{ch.roman}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Rail horizontal direto: Os 8 Mestres */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="mono text-[10px] uppercase tracking-[0.18em] opacity-65">
                  Os 8 Mestres
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpTo('rotunda');
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 text-[10.5px] font-medium uppercase tracking-[0.14em] opacity-80 transition-opacity hover:opacity-100"
                >
                  <span>Rotunda</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>

              <div className="no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-1">
                {MASTER_ARTISTS.map((m) => {
                  const isCurrent = m.id === selectedMasterId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSelectMaster(m.id);
                        onJumpTo('atelier');
                      }}
                      className="group flex w-[64px] shrink-0 snap-start flex-col items-center text-center"
                    >
                      <span
                        className={`relative block h-[76px] w-[60px] overflow-hidden rounded-[6px] ring-1 transition-all ${
                          isCurrent
                            ? isLight
                              ? 'ring-[#8c6a32] ring-offset-1 ring-offset-[#f4f2eb]'
                              : 'ring-[#c8ae78] ring-offset-1 ring-offset-[#181713]'
                            : 'ring-current/15 group-hover:ring-current/40'
                        }`}
                      >
                        <img
                          src={m.thumb}
                          alt={m.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </span>
                      <span
                        className={`mt-1.5 w-full truncate text-[10.5px] leading-tight ${
                          isCurrent ? 'font-medium opacity-100' : 'opacity-75'
                        }`}
                      >
                        {m.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-current/12 pt-2.5 text-[11px] font-medium uppercase tracking-[0.14em] opacity-85">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onReplayIntro();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 transition-opacity hover:opacity-100"
              >
                <Play className="h-2.5 w-2.5 fill-current" />
                <span className="border-b border-current/30 pb-0.5">Rever filme 4K</span>
              </button>
              <a
                href="https://wa.me/5534997951358"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1 transition-opacity hover:opacity-100"
              >
                <span className="border-b border-current/30 pb-0.5">WhatsApp</span>
                <ArrowUpRight className="h-3 w-3 opacity-70" />
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
