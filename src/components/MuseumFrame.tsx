import React, { useEffect, useRef, useState } from 'react';

export type ArabescoFrameId = 'gold' | 'black' | 'ivory' | 'white';

const FRAME_IMAGE_MAP: Record<ArabescoFrameId, string> = {
  gold: '/assets/frames/arabesco_gold.webp',
  black: '/assets/frames/arabesco_black.webp',
  ivory: '/assets/frames/arabesco_ivory.webp',
  white: '/assets/frames/arabesco_white.webp',
};

const FRAME_MATERIAL: Record<
  ArabescoFrameId,
  {
    edgeColor: string;
    sheenGradient: string;
    sheenBlend: React.CSSProperties['mixBlendMode'];
    sheenOpacity: number;
    burnishTint: string;
  }
> = {
  gold: {
    edgeColor: 'linear-gradient(135deg, #5e4212 0%, #8e6924 50%, #3d2909 100%)',
    sheenGradient:
      'radial-gradient(56% 52% at var(--lx, 32%) var(--ly, 24%), rgba(255, 244, 206, 0.78) 0%, rgba(236, 198, 118, 0.32) 34%, transparent 70%)',
    sheenBlend: 'soft-light',
    sheenOpacity: 0.92,
    burnishTint: 'rgba(255, 238, 184, 0.75)',
  },
  black: {
    edgeColor: 'linear-gradient(135deg, #0b0a09 0%, #24211d 55%, #070605 100%)',
    sheenGradient:
      'radial-gradient(52% 48% at var(--lx, 32%) var(--ly, 24%), rgba(255, 252, 245, 0.42) 0%, rgba(210, 205, 196, 0.14) 32%, transparent 66%)',
    sheenBlend: 'screen',
    sheenOpacity: 0.75,
    burnishTint: 'rgba(255, 252, 244, 0.45)',
  },
  ivory: {
    edgeColor: 'linear-gradient(135deg, #9f8764 0%, #c6b08d 50%, #7d6749 100%)',
    sheenGradient:
      'radial-gradient(58% 54% at var(--lx, 32%) var(--ly, 24%), rgba(255, 250, 236, 0.62) 0%, rgba(235, 218, 186, 0.22) 36%, transparent 72%)',
    sheenBlend: 'soft-light',
    sheenOpacity: 0.85,
    burnishTint: 'rgba(255, 248, 228, 0.62)',
  },
  white: {
    edgeColor: 'linear-gradient(135deg, #c6c3ba 0%, #e5e2d9 50%, #aba79d 100%)',
    sheenGradient:
      'radial-gradient(56% 52% at var(--lx, 32%) var(--ly, 24%), rgba(255, 255, 255, 0.7) 0%, rgba(242, 239, 232, 0.18) 34%, transparent 68%)',
    sheenBlend: 'overlay',
    sheenOpacity: 0.7,
    burnishTint: 'rgba(255, 255, 255, 0.72)',
  },
};

let framesPreloaded = false;
function preloadFrameTextures() {
  if (framesPreloaded || typeof window === 'undefined') return;
  framesPreloaded = true;
  Object.values(FRAME_IMAGE_MAP).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

interface MuseumFrameProps {
  frameId?: string;
  children: React.ReactNode;
  className?: string;
  shadowVariant?: 'dark' | 'light' | 'none';
  frameOverlayRef?: React.RefObject<HTMLImageElement>;
  initialFrameOpacity?: number;
  /** Ativa espessura física 4cm, sheen especular mascarado nos relevos e flash de polimento na troca */
  interactiveLighting?: boolean;
}

function normalizeFrameId(id?: string): ArabescoFrameId {
  if (id === 'black' || id === 'ivory' || id === 'white' || id === 'gold') return id;
  return 'gold';
}

export const MuseumFrame: React.FC<MuseumFrameProps> = ({
  frameId = 'gold',
  children,
  className = '',
  shadowVariant = 'dark',
  frameOverlayRef,
  initialFrameOpacity = 1,
  interactiveLighting = false,
}) => {
  const safeId = normalizeFrameId(frameId);
  const prevIdRef = useRef<ArabescoFrameId>(safeId);
  const [outgoingId, setOutgoingId] = useState<ArabescoFrameId | null>(null);
  const [burnishKey, setBurnishKey] = useState(0);

  useEffect(() => {
    preloadFrameTextures();
  }, []);

  useEffect(() => {
    if (prevIdRef.current === safeId) return;
    const prev = prevIdRef.current;
    prevIdRef.current = safeId;

    if (!interactiveLighting) return;
    setOutgoingId(prev);
    setBurnishKey((k) => k + 1);
    const tid = window.setTimeout(() => setOutgoingId(null), 360);
    return () => window.clearTimeout(tid);
  }, [safeId, interactiveLighting]);

  const material = FRAME_MATERIAL[safeId];
  const frameSrc = FRAME_IMAGE_MAP[safeId];

  const shadowCls =
    shadowVariant === 'none'
      ? ''
      : shadowVariant === 'light'
      ? 'shadow-[0_6px_16px_rgba(26,23,20,0.24),0_26px_54px_-12px_rgba(26,23,20,0.22)]'
      : 'shadow-[0_6px_14px_-2px_rgba(0,0,0,0.72),0_26px_56px_-14px_rgba(0,0,0,0.88)]';

  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${frameSrc})`,
    maskImage: `url(${frameSrc})`,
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
            background: material.edgeColor,
            transform: 'translate3d(calc(var(--ry, 0) * -0.95px), calc(var(--rx, 0) * 0.95px), 0)',
            boxShadow: '0 2px 6px rgba(18, 16, 13, 0.32)',
          }}
        />
      )}

      {/* Janela interna da obra — encaixe perfeito sob o friso perolado da moldura Arabesco */}
      <div className="absolute inset-x-[15.7%] inset-y-[11.8%] overflow-hidden bg-[#0c0b09]">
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

      {/* Camada isolada da moldura: blend modes aplicam APENAS sobre os relevos esculpidos */}
      <div className="pointer-events-none absolute inset-0 z-20 isolate">
        {outgoingId && (
          <img
            src={FRAME_IMAGE_MAP[outgoingId]}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="animate-frame-out absolute inset-0 h-full w-full select-none object-fill"
          />
        )}

        <img
          ref={frameOverlayRef}
          src={frameSrc}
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
              background: material.sheenGradient,
              mixBlendMode: material.sheenBlend,
              opacity: material.sheenOpacity,
            }}
          />
        )}

        {interactiveLighting && burnishKey > 0 && (
          <div
            key={burnishKey}
            aria-hidden="true"
            className="animate-frame-burnish absolute inset-0"
            style={{
              ...maskStyle,
              background: `linear-gradient(112deg, transparent 22%, ${material.burnishTint} 48%, transparent 72%)`,
              mixBlendMode: 'overlay',
            }}
          />
        )}
      </div>
    </div>
  );
};
