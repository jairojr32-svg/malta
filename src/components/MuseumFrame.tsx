import React, { useEffect } from 'react';

export type ArabescoFrameId = 'gold';

const OFFICIAL_FRAME_SRC = '/assets/frames/arabesco_gold.webp';

const GOLD_MATERIAL = {
  edgeColor: 'linear-gradient(135deg, #5e4212 0%, #8e6924 50%, #3d2909 100%)',
  sheenGradient:
    'radial-gradient(56% 52% at var(--lx, 32%) var(--ly, 24%), rgba(255, 244, 206, 0.72) 0%, rgba(236, 198, 118, 0.28) 36%, transparent 72%)',
  sheenBlend: 'soft-light' as React.CSSProperties['mixBlendMode'],
  sheenOpacity: 0.88,
};

let framePreloaded = false;
function preloadFrameTexture() {
  if (framePreloaded || typeof window === 'undefined') return;
  framePreloaded = true;
  const img = new Image();
  img.src = OFFICIAL_FRAME_SRC;
}

interface MuseumFrameProps {
  frameId?: string;
  children: React.ReactNode;
  className?: string;
  shadowVariant?: 'dark' | 'light' | 'none';
  frameOverlayRef?: React.RefObject<HTMLImageElement>;
  initialFrameOpacity?: number;
  /** Ativa espessura física 4cm e sheen especular mascarado nos relevos da moldura Arabesco Dourada */
  interactiveLighting?: boolean;
}

export const MuseumFrame: React.FC<MuseumFrameProps> = ({
  children,
  className = '',
  shadowVariant = 'dark',
  frameOverlayRef,
  initialFrameOpacity = 1,
  interactiveLighting = false,
}) => {
  useEffect(() => {
    preloadFrameTexture();
  }, []);

  const shadowCls =
    shadowVariant === 'none'
      ? ''
      : shadowVariant === 'light'
      ? 'shadow-[0_6px_16px_rgba(26,23,20,0.24),0_26px_54px_-12px_rgba(26,23,20,0.22)]'
      : 'shadow-[0_6px_14px_-2px_rgba(0,0,0,0.72),0_26px_56px_-14px_rgba(0,0,0,0.88)]';

  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${OFFICIAL_FRAME_SRC})`,
    maskImage: `url(${OFFICIAL_FRAME_SRC})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  };

  return (
    <div className={`relative aspect-[3/4] w-full select-none ${shadowCls} ${className}`}>
      {/* Espessura física 4 cm do chassi de madeira (paralaxe inversa ao tilt) */}
      {interactiveLighting && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[1px] -z-10 rounded-[2px] will-change-transform"
          style={{
            background: GOLD_MATERIAL.edgeColor,
            transform: 'translate3d(calc(var(--ry, 0) * -0.95px), calc(var(--rx, 0) * 0.95px), 0)',
            boxShadow: '0 2px 6px rgba(18, 16, 13, 0.32)',
          }}
        />
      )}

      {/* Janela interna da obra — encaixe exato sob o friso perolado da moldura oficial Arabesco (926×1240) */}
      <div className="absolute inset-x-[9.2%] inset-y-[6.9%] overflow-hidden bg-[#0c0b09]">
        {children}
        {interactiveLighting && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              boxShadow:
                'inset calc(var(--ry, 0) * -1.1px) calc(var(--rx, 0) * 1.1px) 16px rgba(12, 10, 8, 0.44), inset 0 0 10px rgba(0, 0, 0, 0.26)',
            }}
          />
        )}
      </div>

      {/* Camada isolada da moldura oficial Atelier by Malta */}
      <div className="pointer-events-none absolute inset-0 z-20 isolate">
        <img
          ref={frameOverlayRef}
          src={OFFICIAL_FRAME_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          decoding="async"
          style={{ opacity: initialFrameOpacity }}
          className="absolute inset-0 h-full w-full select-none object-fill"
        />

        {interactiveLighting && (
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              ...maskStyle,
              background: GOLD_MATERIAL.sheenGradient,
              mixBlendMode: GOLD_MATERIAL.sheenBlend,
              opacity: GOLD_MATERIAL.sheenOpacity,
            }}
          />
        )}
      </div>
    </div>
  );
};
