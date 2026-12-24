import React, { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { FRAME_STYLES, type FrameStyle, type MasterArtist } from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';

interface MasterDetailModalProps {
  master: MasterArtist | null;
  onClose: () => void;
  onChooseMaster: (masterId: string, frameId?: FrameStyle['id']) => void;
}

export const MasterDetailModal: React.FC<MasterDetailModalProps> = ({
  master,
  onClose,
  onChooseMaster,
}) => {
  const frameTiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!master) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [master, onClose]);

  if (!master) return null;

  const activeFrame = FRAME_STYLES.find((f) => f.id === 'gold') || FRAME_STYLES[0];

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !frameTiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const rx = -(ny - 0.5) * 9;
    const ry = (nx - 0.5) * 11;
    frameTiltRef.current.style.setProperty('--rx', rx.toFixed(2));
    frameTiltRef.current.style.setProperty('--ry', ry.toFixed(2));
    frameTiltRef.current.style.setProperty('--lx', `${(nx * 100).toFixed(1)}%`);
    frameTiltRef.current.style.setProperty('--ly', `${(ny * 100).toFixed(1)}%`);
    frameTiltRef.current.style.transform = `perspective(1200px) rotateX(${rx.toFixed(
      2
    )}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const resetStage = () => {
    if (!frameTiltRef.current) return;
    frameTiltRef.current.style.setProperty('--rx', '0');
    frameTiltRef.current.style.setProperty('--ry', '0');
    frameTiltRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-modal-title"
      className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#12120e]/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        data-lenis-prevent="true"
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-in relative grid max-h-[92dvh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-t-[24px] border border-[#161511]/15 bg-[#f4f2eb] text-[#161511] shadow-2xl sm:max-h-[90dvh] sm:rounded-[16px] md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar obra"
          className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#efeae0]/20 bg-[#12110e]/70 text-[#efeae0] backdrop-blur-md transition-colors hover:bg-[#12110e]/90 md:right-4 md:top-4 md:border-[#161511]/15 md:bg-[#f4f2eb]/95 md:text-[#161511] md:backdrop-blur-none md:hover:bg-[#e7e5dc]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Palco escuro interativo 3D com a moldura oficial Arabesco Dourada */}
        <div
          onPointerMove={handleStageMove}
          onPointerLeave={resetStage}
          className="flex flex-col items-center justify-center bg-[#1e1c18] px-5 pb-5 pt-3 sm:p-8 md:col-span-6 md:p-10"
        >
          <div aria-hidden="true" className="mb-4 h-1 w-10 rounded-full bg-[#efeae0]/30 sm:hidden" />

          <div
            ref={frameTiltRef}
            className="w-full max-w-[196px] transition-transform duration-200 ease-out will-change-transform sm:max-w-[260px] md:max-w-[290px]"
          >
            <MuseumFrame frameId="gold" shadowVariant="dark" interactiveLighting>
              <img src={master.image} alt={master.name} className="h-full w-full object-cover" />
            </MuseumFrame>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#c8ae78]/25 bg-[#12110e]/50 px-3.5 py-1.5 sm:mt-5">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full border border-[#efeae0]/40"
              style={{ background: activeFrame.swatch }}
            />
            <span className="mono text-[10px] uppercase tracking-[0.16em] text-[#d8ccb6]">
              Moldura {activeFrame.name} · Inclusa
            </span>
          </div>
        </div>

        {/* Ficha curatorial */}
        <div className="flex flex-col justify-between px-5 pb-0 pt-5 sm:p-7 md:col-span-6 md:p-10">
          <div>
            <p className="eyebrow text-[#6e6a5e]">{master.era}</p>
            <h3 id="master-modal-title" className="headline-3 mt-2 text-[#161511]">
              {master.name}
            </h3>
            <p className="mt-1.5 font-display text-base italic text-[#4a473e]">
              {master.technique}
            </p>
            <p className="narrative-2 mt-5 text-[#4a473e]">{master.description}</p>

            <div className="mt-6 space-y-2 border-t border-[#161511]/12 pt-5 text-xs text-[#4a473e]">
              <p>
                <span className="font-medium text-[#161511]">Prévia grátis:</span> em cerca de 60
                segundos com a sua própria foto.
              </p>
              <p>
                <span className="font-medium text-[#161511]">Molduras disponíveis:</span> Branca
                Lisa, Marfim Lisa, Preta Lisa (Caixa 2×3 cm) ou Dourada Arabesco, já montadas e
                prontas para pendurar.
              </p>
              <p>
                <span className="font-medium text-[#161511]">Formatos e valores:</span> A6 (13×18 cm)
                até A1 (64×94 cm) · A partir de R$ 96,90 com 5% off no Pix.
              </p>
            </div>
          </div>

          <div className="sticky bottom-0 -mx-5 mt-6 border-t border-[#161511]/10 bg-[#f4f2eb]/95 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:static sm:mx-0 sm:mt-8 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <button
              type="button"
              onClick={() => {
                const id = master.id;
                onClose();
                onChooseMaster(id, 'gold');
              }}
              className="btn-primary min-h-[50px] w-full sm:min-h-[42px]"
            >
              <span>Pintar com {master.shortName}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
