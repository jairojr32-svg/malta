import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { type FrameStyle, type MasterArtist } from './data/atelierData';
import { HeaderAndSidebar } from './components/HeaderAndSidebar';
import { AmbientStage } from './components/AmbientStage';
import { AtelierConfigurator } from './components/AtelierConfigurator';
import { LivingBookGallery } from './components/LivingBookGallery';
import { MastersExhibition } from './components/MastersExhibition';
import { MetamorphosisStory } from './components/MetamorphosisStory';
import { ChiaroscuroFaq } from './components/ChiaroscuroFaq';
import { GrandFinaleFooter } from './components/GrandFinaleFooter';
import { MasterDetailModal } from './components/MasterDetailModal';
import { MuseumCursor } from './components/MuseumCursor';

export function App() {
  const lenisRef = useRef<Lenis | null>(null);

  const [activeChapterId, setActiveChapterId] = useState<string>('mestres');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [selectedMasterId, setSelectedMasterId] = useState<string>('rembrandt');
  const [selectedFrameId, setSelectedFrameId] = useState<FrameStyle['id']>('gold');
  const [rotundaMasterId, setRotundaMasterId] = useState<string>('vangogh');
  const [inspectedMaster, setInspectedMaster] = useState<MasterArtist | null>(null);
  const [overlayLocked, setOverlayLocked] = useState(false);

  // Lenis Smooth Scroll (apenas desktop fine-pointer; mobile mantém scroll nativo 60/120Hz)
  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopFinePointer =
      window.matchMedia?.('(pointer: fine) and (hover: hover)').matches ?? false;

    if (!prefersReduced && isDesktopFinePointer) {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      let rafId = 0;
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);

      return () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
        lenisRef.current = null;
      };
    }
  }, []);

  // Trava scroll apenas quando modais/drawers estiverem abertos
  useEffect(() => {
    const locked = overlayLocked || Boolean(inspectedMaster);
    const overflowValue = locked ? 'hidden' : '';
    document.documentElement.style.overflow = overflowValue;
    document.body.style.overflow = overflowValue;
    if (locked) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [overlayLocked, inspectedMaster]);

  useEffect(() => {
    document.documentElement.setAttribute('data-nav-theme', theme);
    const bgColor = theme === 'dark' ? '#141310' : '#ded8cc';
    document.documentElement.style.backgroundColor = bgColor;
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', bgColor);
    }
  }, [theme]);

  // Detecção sincronizada exatamente com AmbientStage (probeY = 46% da viewport)
  useEffect(() => {
    let nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-theme]'));
    let rafId = 0;

    const updateActiveFromScroll = () => {
      if (!nodes.length) return;
      const probeY = window.innerHeight * 0.46;
      let matched: HTMLElement = nodes[0];
      for (const node of nodes) {
        const r = node.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          matched = node;
          break;
        }
        if (r.top <= probeY) {
          matched = node;
        }
      }
      const id = matched.id || matched.closest('section')?.id || '';
      const navTheme = (matched.getAttribute('data-nav-theme') as 'dark' | 'light') || 'light';
      if (id) setActiveChapterId(id);
      setTheme(navTheme);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActiveFromScroll();
      });
    };

    const onResize = () => {
      nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-theme]'));
      updateActiveFromScroll();
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Scroll fluido sincronizado com Lenis
  const scrollToY = useCallback((targetY: number, allowImmediate = false) => {
    const dist = Math.abs(targetY - window.scrollY);
    const immediate = allowImmediate && dist > window.innerHeight * 3.5;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(targetY, {
        immediate,
        force: true,
        duration: immediate ? 0 : 0.95,
      });
    } else {
      requestAnimationFrame(() =>
        window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' })
      );
    }
  }, []);

  const jumpTo = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      let targetY = el.getBoundingClientRect().top + window.scrollY - 12;
      // Ao saltar direto para #rotunda, aterrissa já com o Van Gogh aberto após o pull-out!
      if (sectionId === 'rotunda') {
        const travel = Math.max(1, el.offsetHeight - window.innerHeight);
        targetY = el.getBoundingClientRect().top + window.scrollY + travel * 0.265;
      }
      scrollToY(Math.max(0, targetY), true);
    },
    [scrollToY]
  );

  const handleChooseMaster = useCallback(
    (masterId: string, frameId?: FrameStyle['id']) => {
      setSelectedMasterId(masterId);
      if (frameId) setSelectedFrameId(frameId);
      jumpTo('atelier');
    },
    [jumpTo]
  );

  // Sincroniza a aura mineral do AmbientStage com o mestre ativo na Rotunda ou no Ateliê
  const ambientMasterId = activeChapterId === 'atelier' ? selectedMasterId : rotundaMasterId;

  return (
    <div className="relative min-h-[100svh] w-full bg-transparent text-[#1a1714]">
      {/* PALCO ATMOSFÉRICO 3D VIVO */}
      <AmbientStage activeMasterId={ambientMasterId} paused={false} />

      {/* HEADER LIQUID GLASS ADAPTATIVO + FIO DE PROGRESSO */}
      <HeaderAndSidebar
        activeChapterId={activeChapterId}
        selectedMasterId={selectedMasterId}
        theme={theme}
        visible
        onSelectMaster={setSelectedMasterId}
        onJumpTo={jumpTo}
        onOverlayChange={setOverlayLocked}
      />

      <main id="main-content" className="relative z-20 w-full">
        {/* I · A COLEÇÃO (LIVRO 3D HOLLYWOOD 4 ATOS -> MATCH-CUT -> ROTUNDA 3D) */}
        <section id="mestres" data-nav-theme="light" className="relative overflow-x-clip bg-transparent">
          <LivingBookGallery
            leadMasterIdx={1}
            introActive={false}
            onPickMaster={handleChooseMaster}
          />

          <MastersExhibition
            selectedMasterId={selectedMasterId}
            onChooseMaster={handleChooseMaster}
            onInspectMaster={setInspectedMaster}
            onActiveMasterChange={setRotundaMasterId}
            onScrollToY={(y) => scrollToY(y, false)}
          />
        </section>

        {/* II · O ATELIÊ VIVO (ESTÚDIO 3D + DIMMER 14:00–22:00 + ODÔMETRO + DOSSIÊ) */}
        <section id="atelier" data-nav-theme="light" className="relative bg-transparent text-[#1a1714]">
          <AtelierConfigurator
            selectedMasterId={selectedMasterId}
            selectedFrameId={selectedFrameId}
            onSelectMaster={setSelectedMasterId}
            onSelectFrameId={setSelectedFrameId}
            onModalChange={setOverlayLocked}
          />
        </section>

        {/* III · CARROSSEL DE COLECIONADORES (DRAG FÍSICO + 3D VELOCITY TILT + LIGHTBOX) */}
        <section id="historias" className="relative overflow-x-clip bg-transparent">
          <MetamorphosisStory
            onStartNow={() => jumpTo('atelier')}
            onSelectMaster={handleChooseMaster}
            onOverlayChange={setOverlayLocked}
          />
        </section>

        {/* IV · PERGUNTAS CHIAROSCURO (SPOTLIGHT 3000K + 4 PILARES DE CONFIANÇA) */}
        <ChiaroscuroFaq />

        {/* GRAND FINALE MONUMENTAL + PAREDE DO ATELIÊ + WORDMARK SCROLL-DRIVEN */}
        <GrandFinaleFooter
          onStartNow={() => jumpTo('atelier')}
          onSelectMaster={handleChooseMaster}
          onJumpTo={jumpTo}
        />
      </main>

      <MasterDetailModal
        master={inspectedMaster}
        onClose={() => setInspectedMaster(null)}
        onChooseMaster={handleChooseMaster}
      />

      {/* Lente Editorial Contextual de Museu (apenas desktop fine pointer) */}
      <MuseumCursor disabled={false} />
    </div>
  );
}

export default App;
