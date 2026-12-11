import React, { useEffect, useRef, useState } from 'react';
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
  const [frameIdx, setFrameIdx] = useState(0);
  const frameTiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFrameIdx(0);
  }, [master?.id]);

  useEffect(() => {
    if (!master) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setFrameIdx((i) => (i + 1) % FRAME_STYLES.length);
      if (e.key === 'ArrowLeft')
        setFrameIdx((i) => (i - 1 + FRAME_STYLES.length) % FRAME_STYLES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [master, onClose]);

  if (!master) return null;

  const activeFrame = FRAME_STYLES[frameIdx];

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

        {/* Palco escuro interativo 3D com sheen especular real nas 4 molduras barrocas */}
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
            <MuseumFrame frameId={activeFrame.id} shadowVariant="dark" interactiveLighting>
              <img src={master.image} alt={master.name} className="h-full w-full object-cover" />
            </MuseumFrame>
          </div>

          <div className="mt-4 flex items-center gap-1 sm:mt-5 sm:gap-1.5">
            {FRAME_STYLES.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                aria-label={`Moldura ${f.name}`}
                aria-pressed={idx === frameIdx}
                onClick={() => setFrameIdx(idx)}
                className="flex h-11 w-11 items-center justify-center rounded-full"
              >
                <span
                  className={`h-8 w-8 rounded-full border transition-transform sm:h-7 sm:w-7 ${
                    idx === frameIdx
                      ? 'scale-110 border-[#efeae0] ring-2 ring-[#c8ae78]/70'
                      : 'border-[#efeae0]/25 hover:scale-105'
                  }`}
                  style={{ background: f.swatch }}
                />
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-[#b8afa0]">
            {activeFrame.name}
            <span className="hidden opacity-70 md:inline"> · Use ← / → para alternar</span>
          </p>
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
                <span className="font-medium text-[#161511]">Formatos:</span> 16×21 cm até 64×94 cm
                · A partir de R$ 147.
              </p>
              <p>
                <span className="font-medium text-[#161511]">Entrega:</span> quadro emoldurado
                pronto para a parede com frete grátis Brasil.
              </p>
            </div>
          </div>

          <div className="sticky bottom-0 -mx-5 mt-6 border-t border-[#161511]/10 bg-[#f4f2eb]/95 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:static sm:mx-0 sm:mt-8 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <button
              type="button"
              onClick={() => {
                const id = master.id;
                const frId = activeFrame.id;
                onClose();
                onChooseMaster(id, frId);
              }}
              className="btn-primary min-h-[50px] w-full sm:min-h-[42px]"
            >
              <span>
                Pintar com {master.shortName} · {activeFrame.shortLabel}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
