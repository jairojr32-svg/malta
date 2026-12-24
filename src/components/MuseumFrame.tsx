import React, { useEffect } from 'react';
import type { FrameSizeCode, FrameStyleId } from '../data/atelierData';

export type ArabescoFrameId = FrameStyleId;

const OFFICIAL_GOLD_FRAME_SRC = '/assets/frames/arabesco_gold.webp';

const GOLD_MATERIAL = {
  edgeColor: 'linear-gradient(135deg, #5e4212 0%, #8e6924 50%, #3d2909 100%)',
  sheenGradient:
    'radial-gradient(56% 52% at var(--lx, 32%) var(--ly, 24%), rgba(255, 244, 206, 0.72) 0%, rgba(236, 198, 118, 0.28) 36%, transparent 72%)',
  sheenBlend: 'soft-light' as React.CSSProperties['mixBlendMode'],
  sheenOpacity: 0.88,
};

const BOX_FRAME_THEMES = {
  white: {
    baseColor: '#f4f2ec',
    topBg: 'linear-gradient(180deg, #faf9f5 0%, #f1efe8 75%, #e4e1d8 100%)',
    bottomBg: 'linear-gradient(0deg, #e7e4db 0%, #f0eee7 78%, #faf9f5 100%)',
    leftBg: 'linear-gradient(90deg, #f8f7f2 0%, #efede6 78%, #e2dfd6 100%)',
    rightBg: 'linear-gradient(270deg, #e5e2d9 0%, #efede6 78%, #f8f7f2 100%)',
    miterLine: 'rgba(130, 124, 114, 0.28)',
    outerRing: 'rgba(26, 23, 20, 0.14)',
    innerLip: 'rgba(26, 23, 20, 0.18)',
    edgeColor: 'linear-gradient(135deg, #d7d3c8 0%, #e5e2d8 50%, #c4bfb2 100%)',
    sheenGradient:
      'radial-gradient(60% 56% at var(--lx, 32%) var(--ly, 24%), rgba(255, 255, 255, 0.65) 0%, rgba(255, 252, 245, 0.14) 44%, transparent 72%)',
    sheenOpacity: 0.55,
  },
  ivory: {
    baseColor: '#cfa878',
    topBg:
      'repeating-linear-gradient(0deg, rgba(112,72,34,0.12) 0px, rgba(112,72,34,0.12) 1px, transparent 1px, transparent 4px, rgba(255,236,204,0.12) 4px, rgba(255,236,204,0.12) 5px), linear-gradient(180deg, #dcb98a 0%, #cda574 62%, #b98e5b 100%)',
    bottomBg:
      'repeating-linear-gradient(0deg, rgba(112,72,34,0.12) 0px, rgba(112,72,34,0.12) 1px, transparent 1px, transparent 4px, rgba(255,236,204,0.1) 4px, rgba(255,236,204,0.1) 5px), linear-gradient(0deg, #b98e5b 0%, #caa271 65%, #dab686 100%)',
    leftBg:
      'repeating-linear-gradient(90deg, rgba(112,72,34,0.13) 0px, rgba(112,72,34,0.13) 1px, transparent 1px, transparent 4px, rgba(255,236,204,0.12) 4px, rgba(255,236,204,0.12) 5px), linear-gradient(90deg, #dab788 0%, #caa270 65%, #b58a57 100%)',
    rightBg:
      'repeating-linear-gradient(90deg, rgba(112,72,34,0.13) 0px, rgba(112,72,34,0.13) 1px, transparent 1px, transparent 4px, rgba(255,236,204,0.1) 4px, rgba(255,236,204,0.1) 5px), linear-gradient(270deg, #b58a57 0%, #c89f6d 65%, #dab686 100%)',
    miterLine: 'rgba(84, 54, 24, 0.34)',
    outerRing: 'rgba(84, 54, 24, 0.24)',
    innerLip: 'rgba(64, 40, 16, 0.32)',
    edgeColor: 'linear-gradient(135deg, #8b663c 0%, #ab8254 50%, #6f4f2a 100%)',
    sheenGradient:
      'radial-gradient(58% 54% at var(--lx, 32%) var(--ly, 24%), rgba(255, 244, 222, 0.44) 0%, rgba(235, 200, 148, 0.16) 40%, transparent 72%)',
    sheenOpacity: 0.7,
  },
  black: {
    baseColor: '#1b1a18',
    topBg: 'linear-gradient(180deg, #2d2b28 0%, #1e1d1b 70%, #141311 100%)',
    bottomBg: 'linear-gradient(0deg, #12110f 0%, #1c1b19 72%, #292724 100%)',
    leftBg: 'linear-gradient(90deg, #2b2926 0%, #1d1c1a 72%, #131210 100%)',
    rightBg: 'linear-gradient(270deg, #131210 0%, #1d1c1a 72%, #282623 100%)',
    miterLine: 'rgba(255, 255, 255, 0.1)',
    outerRing: 'rgba(255, 255, 255, 0.08)',
    innerLip: 'rgba(0, 0, 0, 0.65)',
    edgeColor: 'linear-gradient(135deg, #0d0c0b 0%, #24221f 50%, #090807 100%)',
    sheenGradient:
      'radial-gradient(56% 52% at var(--lx, 32%) var(--ly, 24%), rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 38%, transparent 72%)',
    sheenOpacity: 0.8,
  },
} as const;

// Proporção visual da Moldura Caixa (2 cm de frente) relativa ao tamanho total do quadro
const BOX_BAR_RATIO_BY_SIZE: Record<FrameSizeCode, { x: number; y: number }> = {
  A6: { x: 8.6, y: 6.45 },
  A5: { x: 7.4, y: 5.55 },
  A4: { x: 6.5, y: 4.88 },
  A3: { x: 5.6, y: 4.2 },
  A2: { x: 4.7, y: 3.53 },
  A1: { x: 3.8, y: 2.85 },
};

let framePreloaded = false;
function preloadFrameTexture() {
  if (framePreloaded || typeof window === 'undefined') return;
  framePreloaded = true;
  const img = new Image();
  img.src = OFFICIAL_GOLD_FRAME_SRC;
}

interface MuseumFrameProps {
  frameId?: string;
  sizeCode?: FrameSizeCode;
  children: React.ReactNode;
  className?: string;
  shadowVariant?: 'dark' | 'light' | 'none';
  frameOverlayRef?: React.RefObject<HTMLImageElement>;
  initialFrameOpacity?: number;
  /** Ativa espessura física e sheen especular da moldura */
  interactiveLighting?: boolean;
}

export const MuseumFrame: React.FC<MuseumFrameProps> = ({
  frameId = 'gold',
  sizeCode,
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

  const isBoxFrame = frameId === 'white' || frameId === 'ivory' || frameId === 'black';

  if (isBoxFrame) {
    const theme = BOX_FRAME_THEMES[frameId];
    const bar = sizeCode ? BOX_BAR_RATIO_BY_SIZE[sizeCode] : { x: 5.8, y: 4.35 };
    const bx = `${bar.x}%`;
    const by = `${bar.y}%`;
    const rX = `${100 - bar.x}%`;
    const rY = `${100 - bar.y}%`;

    return (
      <div
        className={`relative aspect-[3/4] w-full select-none transition-all duration-300 ${shadowCls} ${className}`}
      >
        {/* Espessura física 3 cm do perfil Caixa (paralaxe inversa ao tilt 3D) */}
        {interactiveLighting && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[1px] -z-10 rounded-[1.5px] will-change-transform"
            style={{
              background: theme.edgeColor,
              transform: 'translate3d(calc(var(--ry, 0) * -0.95px), calc(var(--rx, 0) * 0.95px), 0)',
              boxShadow: '0 2px 7px rgba(18, 16, 13, 0.3)',
            }}
          />
        )}

        {/* Base estrutural da moldura Caixa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: theme.baseColor,
            boxShadow: `inset 0 0 0 1px ${theme.outerRing}`,
          }}
        />

        {/* 4 perfis em madeira com corte meia-esquadria 45° */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{ opacity: initialFrameOpacity }}
        >
          {/* Topo */}
          <div
            className="absolute inset-0"
            style={{
              background: theme.topBg,
              clipPath: `polygon(0% 0%, 100% 0%, ${rX} ${by}, ${bx} ${by})`,
            }}
          />
          {/* Base */}
          <div
            className="absolute inset-0"
            style={{
              background: theme.bottomBg,
              clipPath: `polygon(${bx} ${rY}, ${rX} ${rY}, 100% 100%, 0% 100%)`,
            }}
          />
          {/* Esquerda */}
          <div
            className="absolute inset-0"
            style={{
              background: theme.leftBg,
              clipPath: `polygon(0% 0%, ${bx} ${by}, ${bx} ${rY}, 0% 100%)`,
            }}
          />
          {/* Direita */}
          <div
            className="absolute inset-0"
            style={{
              background: theme.rightBg,
              clipPath: `polygon(${rX} ${by}, 100% 0%, 100% 100%, ${rX} ${rY})`,
            }}
          />

          {/* Linhas sutis das 4 juntas 45° + vinco interno da caixa */}
          <svg
            viewBox="0 0 100 133.33"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <line
              x1="0"
              y1="0"
              x2={bar.x}
              y2={(bar.y * 133.33) / 100}
              stroke={theme.miterLine}
              strokeWidth="0.35"
            />
            <line
              x1="100"
              y1="0"
              x2={100 - bar.x}
              y2={(bar.y * 133.33) / 100}
              stroke={theme.miterLine}
              strokeWidth="0.35"
            />
            <line
              x1="0"
              y1="133.33"
              x2={bar.x}
              y2={((100 - bar.y) * 133.33) / 100}
              stroke={theme.miterLine}
              strokeWidth="0.35"
            />
            <line
              x1="100"
              y1="133.33"
              x2={100 - bar.x}
              y2={((100 - bar.y) * 133.33) / 100}
              stroke={theme.miterLine}
              strokeWidth="0.35"
            />
          </svg>

          {/* Sheen especular suave reagindo à iluminação 3D */}
          {interactiveLighting && (
            <div
              className="absolute inset-0 transition-opacity duration-300"
              style={{
                background: theme.sheenGradient,
                opacity: theme.sheenOpacity,
                clipPath: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${bx} ${by}, ${bx} ${rY}, ${rX} ${rY}, ${rX} ${by}, ${bx} ${by})`,
              }}
            />
          )}
        </div>

        {/* Janela interna da obra — recuo arquitetônico da Moldura Caixa */}
        <div
          className="absolute z-10 overflow-hidden bg-[#0c0b09] transition-all duration-300"
          style={{
            left: bx,
            right: bx,
            top: by,
            bottom: by,
            boxShadow: `0 0 0 1px ${theme.innerLip}`,
          }}
        >
          {children}
          {interactiveLighting && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                boxShadow:
                  'inset calc(var(--ry, 0) * -1px) calc(var(--rx, 0) * 1px) 14px rgba(12, 10, 8, 0.36), inset 0 2px 6px rgba(0, 0, 0, 0.24)',
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // MOLDURA DOURADA ARABESCO (OFICIAL BARROCA COM RELEVO & FILETE DE PÉROLAS)
  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${OFFICIAL_GOLD_FRAME_SRC})`,
    maskImage: `url(${OFFICIAL_GOLD_FRAME_SRC})`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
  };

  return (
    <div className={`relative aspect-[3/4] w-full select-none ${shadowCls} ${className}`}>
      {/* Espessura física do chassi de madeira (paralaxe inversa ao tilt) */}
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
          src={OFFICIAL_GOLD_FRAME_SRC}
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
