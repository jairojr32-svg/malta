import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Check,
  Sun,
  Moon,
  X,
  MessageCircle,
  ArrowRight,
  ArrowUp,
  MoveHorizontal,
  ShieldCheck,
  Truck,
  Sparkles,
  Award,
  Copy,
} from 'lucide-react';
import {
  DEMO_PHOTOS,
  FINISH_OPTIONS,
  FRAME_SIZES,
  FRAME_STYLES,
  MASTER_ARTISTS,
  type FinishOption,
  type FrameSize,
  type FrameStyle,
} from '../data/atelierData';
import { MuseumFrame } from './MuseumFrame';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const PriceOdometer: React.FC<{ value: number; className?: string }> = ({
  value,
  className = '',
}) => {
  const formatted = `R$ ${value.toFixed(2).replace('.', ',')}`;
  const chars = formatted.split('');
  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`} aria-label={formatted}>
      {chars.map((char, idx) => {
        const isDigit = char >= '0' && char <= '9';
        if (!isDigit) {
          return (
            <span key={`sep-${idx}-${char}`} className="whitespace-pre">
              {char}
            </span>
          );
        }
        const digitNum = Number(char);
        const reverseIdx = chars.length - 1 - idx;
        return (
          <span
            key={`slot-${reverseIdx}`}
            aria-hidden="true"
            className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none"
          >
            <span
              className="flex flex-col transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                transform: `translate3d(0, -${digitNum * 10}%, 0)`,
                transitionDelay: `${reverseIdx * 18}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em] leading-none">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

interface AtelierConfiguratorProps {
  selectedMasterId: string;
  selectedFrameId?: FrameStyle['id'];
  onSelectMaster: (id: string) => void;
  onSelectFrameId?: (frameId: FrameStyle['id']) => void;
  onModalChange?: (open: boolean) => void;
}

export const AtelierConfigurator: React.FC<AtelierConfiguratorProps> = ({
  selectedMasterId,
  selectedFrameId,
  onSelectMaster,
  onSelectFrameId,
  onModalChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frame3DRef = useRef<HTMLDivElement>(null);
  const shadow3DRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const wallStageRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const compareDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    locked: 'x' | 'y' | null;
  } | null>(null);

  // Inércia suave do tilt 3D (auto-pausa ao estabilizar — 0 re-renders!)
  const tiltTargetRef = useRef({ rx: 0, ry: 0, lx: 34, ly: 26 });
  const tiltCurrentRef = useRef({ rx: 0, ry: 0, lx: 34, ly: 26 });
  const tiltRafRef = useRef<number | null>(null);
  const studioScaleRef = useRef(0.95);

  const [demoId, setDemoId] = useState<string>('couple');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [previewReady, setPreviewReady] = useState(true);

  const [selectedSize, setSelectedSize] = useState<FrameSize>(FRAME_SIZES[1]);
  const [selectedFrame, setSelectedFrame] = useState<FrameStyle>(FRAME_STYLES[0]);
  const [selectedFinish, setSelectedFinish] = useState<FinishOption>(FINISH_OPTIONS[2]);

  const [viewMode, setViewMode] = useState<'studio' | 'compare' | 'loupe' | 'wall'>('studio');
  const [compareSplit, setCompareSplit] = useState(50);
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupeIsTouch, setLoupeIsTouch] = useState(false);
  const [stageOutOfView, setStageOutOfView] = useState(false);
  const [controlsInView, setControlsInView] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);

  // Simulador Na Parede: Dimmer contínuo 14:00 -> 22:00 + arraste magnético + guia 1:1
  const [wallHour, setWallHour] = useState<number>(14);
  const [wallPos, setWallPos] = useState<{ x: number; y: number }>({ x: 50, y: 34 });
  const [isDraggingWallFrame, setIsDraggingWallFrame] = useState(false);
  const [isCenterSnapped, setIsCenterSnapped] = useState(true);
  const [showScaleGuide, setShowScaleGuide] = useState(true);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  // Dossiê de Encomenda (Checkout)
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [copiedSpec, setCopiedSpec] = useState(false);

  // Sincroniza moldura escolhida no MasterDetailModal
  useEffect(() => {
    if (!selectedFrameId) return;
    const found = FRAME_STYLES.find((f) => f.id === selectedFrameId);
    if (found) setSelectedFrame(found);
  }, [selectedFrameId]);

  const activeMaster = useMemo(
    () => MASTER_ARTISTS.find((m) => m.id === selectedMasterId) || MASTER_ARTISTS[1],
    [selectedMasterId]
  );

  const activeDemo = useMemo(
    () => DEMO_PHOTOS.find((d) => d.id === demoId) || DEMO_PHOTOS[0],
    [demoId]
  );

  const studioScale = useMemo(() => {
    const map: Record<string, number> = {
      '16x21': 0.87,
      '27x36': 0.93,
      '36x48': 0.98,
      '46x64': 1.02,
      '64x94': 1.06,
    };
    return map[selectedSize.id] ?? 0.95;
  }, [selectedSize.id]);
  studioScaleRef.current = studioScale;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current);
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const ctrlEl = controlsRef.current;
    if (!stageEl || !ctrlEl || typeof IntersectionObserver === 'undefined') return;
    const stageObs = new IntersectionObserver(
      ([entry]) => {
        setStageOutOfView(!entry.isIntersecting && entry.boundingClientRect.bottom < 90);
      },
      { threshold: 0.08, rootMargin: '-48px 0px 0px 0px' }
    );
    const ctrlObs = new IntersectionObserver(
      ([entry]) => {
        setControlsInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: '0px 0px -140px 0px' }
    );
    stageObs.observe(stageEl);
    ctrlObs.observe(ctrlEl);
    return () => {
      stageObs.disconnect();
      ctrlObs.disconnect();
    };
  }, []);

  const showMobileDock = stageOutOfView && controlsInView && !checkoutOpen;

  const scrollToStage = () => {
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    onModalChange?.(checkoutOpen);
    if (!checkoutOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCheckoutOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checkoutOpen, onModalChange]);

  const runTiltLoop = () => {
    const cur = tiltCurrentRef.current;
    const tgt = tiltTargetRef.current;
    const lerpK = 0.12;

    cur.rx += (tgt.rx - cur.rx) * lerpK;
    cur.ry += (tgt.ry - cur.ry) * lerpK;
    cur.lx += (tgt.lx - cur.lx) * lerpK;
    cur.ly += (tgt.ly - cur.ly) * lerpK;

    if (frame3DRef.current) {
      frame3DRef.current.style.setProperty('--rx', cur.rx.toFixed(2));
      frame3DRef.current.style.setProperty('--ry', cur.ry.toFixed(2));
      frame3DRef.current.style.setProperty('--lx', `${cur.lx.toFixed(1)}%`);
      frame3DRef.current.style.setProperty('--ly', `${cur.ly.toFixed(1)}%`);
      frame3DRef.current.style.transform = `perspective(1400px) rotateX(${cur.rx.toFixed(
        2
      )}deg) rotateY(${cur.ry.toFixed(2)}deg) scale(${studioScaleRef.current})`;
    }

    if (shadow3DRef.current) {
      const sx = -cur.ry * 2.8;
      const sy = 24 + cur.rx * 2.1;
      shadow3DRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    }

    if (glassRef.current) {
      const bandShift = 42 + cur.ry * 3.4;
      glassRef.current.style.background = `
        linear-gradient(118deg, transparent ${bandShift - 24}%, rgba(255,255,255,0.22) ${bandShift}%, rgba(255,255,255,0.04) ${bandShift + 10}%, transparent ${bandShift + 26}%),
        radial-gradient(circle at ${cur.lx.toFixed(1)}% ${cur.ly.toFixed(1)}%, rgba(255,255,255,0.24) 0%, transparent 54%)
      `;
    }

    const settled =
      Math.abs(tgt.rx - cur.rx) < 0.015 &&
      Math.abs(tgt.ry - cur.ry) < 0.015 &&
      Math.abs(tgt.lx - cur.lx) < 0.08 &&
      Math.abs(tgt.ly - cur.ly) < 0.08;

    if (!settled) {
      tiltRafRef.current = window.requestAnimationFrame(runTiltLoop);
    } else {
      tiltRafRef.current = null;
    }
  };

  const scheduleTilt = () => {
    if (tiltRafRef.current === null) {
      tiltRafRef.current = window.requestAnimationFrame(runTiltLoop);
    }
  };

  // Respira suavemente a escala física do quadro quando o usuário muda de tamanho
  useEffect(() => {
    if (viewMode === 'studio' && frame3DRef.current) {
      const cur = tiltCurrentRef.current;
      frame3DRef.current.style.transform = `perspective(1400px) rotateX(${cur.rx.toFixed(
        2
      )}deg) rotateY(${cur.ry.toFixed(2)}deg) scale(${studioScale})`;
    }
  }, [studioScale, viewMode]);

  const originalSrc = uploadedUrl || activeDemo.original;

  const artworkSrc = useMemo(() => {
    if (uploadedUrl) return uploadedUrl;
    if (!previewReady) return activeDemo.original;
    return activeDemo.variants[activeMaster.id] || activeMaster.image;
  }, [uploadedUrl, previewReady, activeDemo, activeMaster]);

  const artworkFilter = useMemo(() => {
    if (!previewReady) return 'none';
    if (uploadedUrl) return activeMaster.canvasFilter;
    if (demoId === 'pet') {
      return activeMaster.id === 'rembrandt' ? 'none' : activeMaster.canvasFilter;
    }
    return activeMaster.demoFilter;
  }, [uploadedUrl, previewReady, demoId, activeMaster]);

  const totalPrice = selectedSize.price + selectedFinish.extraPrice;
  const pixPrice = totalPrice * 0.97;
  const installmentPrice = totalPrice / 12;
  const fmtBRL = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;

  // Curvas ópticas do Dimmer Contínuo (14:00 -> 18:00 Hora Dourada -> 22:00 Galeria)
  const dusk = (wallHour - 14) / 8;
  const goldenPeak = Math.sin(dusk * Math.PI);
  const formattedWallTime = useMemo(() => {
    const h = Math.floor(wallHour);
    const m = Math.round((wallHour - h) * 60);
    return `${String(m === 60 ? h + 1 : h).padStart(2, '0')}:${String(m === 60 ? 0 : m).padStart(2, '0')}`;
  }, [wallHour]);
  const wallLightMeta = useMemo(() => {
    if (wallHour < 16.5) return { label: 'Luz natural', kelvin: '5500K' };
    if (wallHour < 19.2) return { label: 'Hora dourada', kelvin: '3300K' };
    return { label: 'Luz de galeria', kelvin: '2400K' };
  }, [wallHour]);

  const triggerGeneration = (masterId?: string) => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (masterId) onSelectMaster(masterId);
    setIsGenerating(true);
    setPreviewReady(false);

    const tid = window.setTimeout(() => {
      setPreviewReady(true);
      const endTid = window.setTimeout(() => {
        setIsGenerating(false);
      }, 260);
      timersRef.current.push(endTid);
    }, 200);
    timersRef.current.push(tid);
  };

  const ingestFile = (file?: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setUploadedName(file.name);
    triggerGeneration();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    ingestFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleSelectDemo = (id: string) => {
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    setUploadedUrl(null);
    setUploadedName(null);
    setDemoId(id);
    triggerGeneration();
  };

  const handlePickFrame = (fr: FrameStyle) => {
    setSelectedFrame(fr);
    onSelectFrameId?.(fr.id);
  };

  const handleRoomPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || viewMode !== 'studio') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    tiltTargetRef.current = {
      rx: -(ny - 0.5) * 8.5,
      ry: (nx - 0.5) * 10.5,
      lx: nx * 100,
      ly: ny * 100,
    };
    scheduleTilt();
  };

  const resetRoom3D = () => {
    tiltTargetRef.current = { rx: 0, ry: 0, lx: 34, ly: 26 };
    scheduleTilt();
    setLoupeActive(false);
  };

  // Lupa 2.5× medida DIRETAMENTE na janela interna da obra (0% de desalinhamento!)
  const updateLoupePosition = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!loupeRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.min(98, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(98, Math.max(2, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupeIsTouch(e.pointerType !== 'mouse');
    setLoupeActive(true);
    loupeRef.current.style.left = `${xPct.toFixed(1)}%`;
    loupeRef.current.style.top = `${yPct.toFixed(1)}%`;
    loupeRef.current.style.backgroundPosition = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
  };

  const handleArtLoupeDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'loupe') return;
    if (e.pointerType !== 'mouse') {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    updateLoupePosition(e);
  };

  const handleArtLoupeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'loupe') return;
    if (
      e.pointerType !== 'mouse' &&
      !e.currentTarget.hasPointerCapture(e.pointerId) &&
      e.buttons === 0
    ) {
      return;
    }
    updateLoupePosition(e);
  };

  const handleArtLoupeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (e.pointerType !== 'mouse') {
      setLoupeActive(false);
    }
  };

  // Comparador Antes / Depois com directional lock (scroll vertical livre, arraste horizontal travado)
  const updateCompareFromClientX = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    const pct = Math.min(95, Math.max(5, ((clientX - rect.left) / rect.width) * 100));
    setCompareSplit(pct);
  };

  const handleComparePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isMouse = e.pointerType === 'mouse';
    compareDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      locked: isMouse ? 'x' : null,
    };
    if (isMouse) {
      e.currentTarget.setPointerCapture(e.pointerId);
      updateCompareFromClientX(e.clientX, e.currentTarget);
    }
  };

  const handleComparePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = compareDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (drag.locked === null) {
      const dx = Math.abs(e.clientX - drag.startX);
      const dy = Math.abs(e.clientY - drag.startY);
      if (dx < 6 && dy < 6) return;
      if (dx >= dy) {
        drag.locked = 'x';
        e.currentTarget.setPointerCapture(e.pointerId);
      } else {
        drag.locked = 'y';
        return;
      }
    }
    if (drag.locked === 'x') {
      updateCompareFromClientX(e.clientX, e.currentTarget);
    }
  };

  const handleComparePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = compareDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (drag.locked === null) {
      const dx = Math.abs(e.clientX - drag.startX);
      const dy = Math.abs(e.clientY - drag.startY);
      if (dx < 8 && dy < 8) {
        updateCompareFromClientX(e.clientX, e.currentTarget);
      }
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    compareDragRef.current = null;
  };

  // Arraste magnético do quadro na parede
  const handleWallFramePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!wallStageRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = wallStageRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    dragOffsetRef.current = { dx: px - wallPos.x, dy: py - wallPos.y };
    setIsDraggingWallFrame(true);
  };

  const handleWallFramePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingWallFrame || !wallStageRef.current) return;
    const rect = wallStageRef.current.getBoundingClientRect();
    let nx = ((e.clientX - rect.left) / rect.width) * 100 - dragOffsetRef.current.dx;
    let ny = ((e.clientY - rect.top) / rect.height) * 100 - dragOffsetRef.current.dy;
    nx = Math.min(78, Math.max(22, nx));
    ny = Math.min(46, Math.max(20, ny));
    if (Math.abs(nx - 50) < 2.2) {
      nx = 50;
      setIsCenterSnapped(true);
    } else {
      setIsCenterSnapped(false);
    }
    setWallPos({ x: nx, y: ny });
  };

  const handleWallFramePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingWallFrame(false);
  };

  // Botão magnético sutil no CTA
  const handleCtaPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !ctaRef.current) return;
    const rect = ctaRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    ctaRef.current.style.transform = `translate3d(${(dx * 4.5).toFixed(1)}px, ${(dy * 3).toFixed(
      1
    )}px, 0)`;
    ctaRef.current.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    ctaRef.current.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  const handleCtaPointerLeave = () => {
    if (ctaRef.current) ctaRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const wallWidthPercent = useMemo(() => {
    const pxPerCm = 52 / 180;
    return Math.min(34, Math.max(10, selectedSize.widthCm * pxPerCm * 1.38));
  }, [selectedSize]);

  const specPlainText =
    `Atelier by Malta — Ficha da Obra\n` +
    `• Mestre: ${activeMaster.name}\n` +
    `• Tamanho: ${selectedSize.dimensions} (${selectedSize.label})\n` +
    `• Moldura: ${selectedFrame.name}\n` +
    `• Superfície: ${selectedFinish.name}\n` +
    `• Pagamento preferido: ${
      paymentMethod === 'pix'
        ? `Pix ${fmtBRL(pixPrice)} (3% off)`
        : `Cartão até 12× de ${fmtBRL(installmentPrice)} (${fmtBRL(totalPrice)})`
    }\n` +
    `• Incluso: Prévia grátis em 60s · Certificado numerado · Arquivo Digital 4K · Frete grátis Brasil`;

  const whatsappSummary = encodeURIComponent(
    `Olá! Quero receber minha prévia gratuita do Atelier by Malta:\n` +
      specPlainText +
      `\nVou enviar minha foto agora!`
  );

  const handleCopySpec = () => {
    navigator.clipboard?.writeText(specPlainText).then(() => {
      setCopiedSpec(true);
      window.setTimeout(() => setCopiedSpec(false), 2000);
    });
  };

  return (
    <div
      data-ambient-stop="atelier"
      onPointerMove={handleRoomPointerMove}
      onPointerLeave={resetRoom3D}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        ingestFile(e.dataTransfer.files?.[0]);
      }}
      className="relative flex min-h-[100svh] w-full items-center overflow-x-clip bg-transparent px-4 py-16 text-[#1a1714] sm:px-5 sm:py-20 md:px-10 md:py-24 lg:px-14"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_32%_46%,rgba(255,251,242,0.52),transparent_72%)]" />
      </div>

      {/* Overlay de Dropzone em tela cheia */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-4 z-50 flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[#8c6a32] bg-[#f4f2eb]/90 backdrop-blur-md">
          <Upload className="h-8 w-8 text-[#8c6a32]" />
          <p className="headline-3 mt-3 italic text-[#1a1714]">Solte sua foto aqui</p>
          <p className="eyebrow mt-2 text-[#4c453b]">Aplicando estilo {activeMaster.name}</p>
        </div>
      )}

      <div className="relative z-20 mx-auto grid w-full max-w-[1460px] grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* ESQUERDA (6 COLS): PALCO VIVO DA OBRA 3D + SIMULADOR NA PAREDE */}
        <div
          ref={stageRef}
          className="flex scroll-mt-[calc(74px+env(safe-area-inset-top))] flex-col items-center lg:col-span-6"
        >
          <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3 sm:mb-6">
            <div>
              <h2 className="headline-2 text-[#1a1714]">
                Componha sua <span className="editorial-italic">obra.</span>
              </h2>
              <p className="mt-1 text-xs text-[#4c453b]">
                Teste sua foto, mestre, tamanho e moldura ao vivo — você só paga se amar.
              </p>
            </div>

            <div className="liquid-glass-light grid w-full grid-cols-4 items-center rounded-full p-1 sm:inline-flex sm:w-auto sm:flex-wrap">
              {[
                { id: 'studio', label: 'Estúdio 3D', mobileLabel: 'Estúdio' },
                { id: 'compare', label: 'Antes / Depois', mobileLabel: 'Comparar' },
                { id: 'loupe', label: 'Lupa 2.5×', mobileLabel: 'Lupa 2.5×' },
                { id: 'wall', label: 'Na Parede', mobileLabel: 'Na Parede' },
              ].map((m) => {
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id as typeof viewMode)}
                    className={`inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[9.5px] font-medium uppercase tracking-[0.08em] transition-colors sm:h-8 sm:px-3 sm:text-[10px] sm:tracking-[0.13em] ${
                      active
                        ? 'bg-[#1a1714] text-[#efeae0]'
                        : 'text-[#4c453b] hover:text-[#1a1714]'
                    }`}
                  >
                    <span className="sm:hidden">{m.mobileLabel}</span>
                    <span className="hidden sm:inline">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {viewMode !== 'wall' ? (
            <div className="relative flex min-h-[340px] w-full flex-col items-center justify-center py-2 sm:min-h-[450px] sm:py-4 md:min-h-[540px]">
              <div
                ref={shadow3DRef}
                aria-hidden="true"
                className="pointer-events-none absolute h-[320px] w-[245px] rounded-[8px] bg-[#1a1714]/22 blur-3xl will-change-transform sm:h-[440px] sm:w-[330px]"
                style={{ transform: 'translate3d(0px, 24px, 0)' }}
              />

              <div className="relative z-10 flex items-center gap-5">
                <div className="hidden flex-col items-center gap-2 text-[#6e6659] sm:flex">
                  <span className="h-[1px] w-2 bg-[#1a1714]/35" />
                  <span className="h-16 w-[1px] bg-[#1a1714]/20" />
                  <span className="mono -rotate-90 whitespace-nowrap text-[10.5px] tracking-[0.16em]">
                    {selectedSize.heightCm} cm
                  </span>
                  <span className="h-16 w-[1px] bg-[#1a1714]/20" />
                  <span className="h-[1px] w-2 bg-[#1a1714]/35" />
                </div>

                <div className="flex flex-col items-center">
                  <div
                    ref={frame3DRef}
                    data-cursor={
                      viewMode === 'loupe'
                        ? 'Ampliar 2.5×'
                        : viewMode === 'compare'
                        ? 'Arrastar'
                        : 'Mover luz'
                    }
                    className="relative w-[228px] min-[390px]:w-[248px] will-change-transform sm:w-[330px] md:w-[365px] xl:w-[395px]"
                    style={{ transform: `perspective(1400px) scale(${studioScale})` }}
                  >
                    <MuseumFrame
                      frameId={selectedFrame.id}
                      shadowVariant="light"
                      interactiveLighting
                    >
                      {/* Container interno exato da pintura — Lupa 2.5× mede aqui (0% de erro!) */}
                      <div
                        onPointerDown={handleArtLoupeDown}
                        onPointerMove={handleArtLoupeMove}
                        onPointerUp={handleArtLoupeEnd}
                        onPointerCancel={handleArtLoupeEnd}
                        onPointerLeave={() => setLoupeActive(false)}
                        className={`relative h-full w-full ${
                          viewMode === 'loupe' ? 'touch-none select-none cursor-crosshair' : ''
                        }`}
                      >
                        <img
                          src={artworkSrc}
                          alt={`Prévia estilo ${activeMaster.name}`}
                          className="h-full w-full object-cover transition-all duration-500"
                          style={{ filter: artworkFilter }}
                        />

                        {uploadedUrl && (
                          <span className="pointer-events-none absolute bottom-2 left-2 z-20 rounded-full bg-[#12110e]/75 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#efeae0] backdrop-blur-md">
                            Simulação cromática · Arte real em 60s
                          </span>
                        )}

                        {viewMode === 'compare' && (
                          <>
                            <div
                              className="pointer-events-none absolute inset-0 overflow-hidden"
                              style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                            >
                              <img
                                src={originalSrc}
                                alt="Foto original"
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <input
                              type="range"
                              min={5}
                              max={95}
                              value={Math.round(compareSplit)}
                              onChange={(e) => setCompareSplit(Number(e.target.value))}
                              aria-label="Comparar foto original e obra pintada"
                              className="sr-only"
                            />
                            <div
                              onPointerDown={handleComparePointerDown}
                              onPointerMove={handleComparePointerMove}
                              onPointerUp={handleComparePointerEnd}
                              onPointerCancel={handleComparePointerEnd}
                              className="absolute inset-0 z-30 touch-pan-y select-none cursor-ew-resize"
                            />
                            <div
                              className="pointer-events-none absolute bottom-0 top-0 z-10 w-[1.5px] bg-[#c8ae78]"
                              style={{ left: `${compareSplit}%` }}
                            >
                              <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#c8ae78] bg-[#12120e] text-[#efeae0] shadow-xl sm:h-9 sm:w-9">
                                <MoveHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                              </div>
                            </div>
                          </>
                        )}

                        {selectedFinish.id === 'canvas' && (
                          <div className="canvas-weave-overlay pointer-events-none absolute inset-0" />
                        )}

                        {selectedFinish.id === 'glass' && (
                          <div
                            ref={glassRef}
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                'radial-gradient(circle at 35% 25%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.05) 28%, transparent 62%)',
                            }}
                          />
                        )}

                        {viewMode === 'loupe' && (
                          <>
                            <div
                              ref={loupeRef}
                              aria-hidden="true"
                              className={`pointer-events-none absolute z-20 h-32 w-32 -translate-x-1/2 overflow-hidden rounded-full border border-[#c8ae78] shadow-2xl transition-opacity duration-150 ${
                                loupeIsTouch ? '-translate-y-[92%]' : '-translate-y-1/2'
                              } ${loupeActive ? 'opacity-100' : 'opacity-0'}`}
                              style={{
                                left: '50%',
                                top: '50%',
                                backgroundImage: `url(${artworkSrc})`,
                                backgroundSize: '260%',
                                backgroundPosition: '50% 50%',
                                backgroundRepeat: 'no-repeat',
                                filter: artworkFilter,
                              }}
                            >
                              {selectedFinish.id === 'canvas' && (
                                <div className="canvas-weave-overlay absolute inset-0 opacity-90" />
                              )}
                              <span className="mono absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#12110e]/75 px-1.5 py-0.5 text-[8px] text-[#efeae0]">
                                2.5×
                              </span>
                            </div>

                            {!loupeActive && (
                              <span className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#12110e]/78 px-3 py-1 text-[10px] font-medium tracking-[0.06em] text-[#efeae0] backdrop-blur-md sm:hidden">
                                Toque e arraste na pintura
                              </span>
                            )}
                          </>
                        )}

                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(200,174,120,0.24),rgba(18,18,14,0.72))] backdrop-blur-[3px] transition-opacity duration-300 ${
                            isGenerating ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>
                    </MuseumFrame>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#4c453b] tabular-nums sm:mt-4 sm:gap-3">
                    <span>{activeMaster.name}</span>
                    <span aria-hidden="true" className="h-2.5 w-[1px] bg-[#1a1714]/20" />
                    <span>
                      {selectedSize.widthCm} × {selectedSize.heightCm} cm
                    </span>
                    <span aria-hidden="true" className="h-2.5 w-[1px] bg-[#1a1714]/20" />
                    <span>{selectedFrame.name}</span>
                    <span aria-hidden="true" className="h-2.5 w-[1px] bg-[#1a1714]/20" />
                    <span>{selectedFinish.shortLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* SIMULADOR NA PAREDE: DIMMER CONTÍNUO 14:00 -> 22:00 + ARRASTE MAGNÉTICO + ESCALA 1:1 */
            <div className="w-full overflow-hidden rounded-[18px] border border-[#1a1714]/14 bg-[#12120e] shadow-2xl sm:relative">
              <div
                ref={wallStageRef}
                className="relative aspect-[4/3] w-full overflow-hidden select-none sm:aspect-[16/10]"
              >
                <img
                  src="/assets/room_wall_day.webp"
                  alt="Sala à luz natural com sofá de 1,80m"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <img
                  src="/assets/room_wall_night.webp"
                  alt="Sala à luz quente noturna"
                  draggable={false}
                  style={{ opacity: dusk }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-[opacity]"
                />
                {/* Banho oblíquo de Hora Dourada (pico suave às 18:00) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                  style={{
                    opacity: goldenPeak * 0.85,
                    background:
                      'linear-gradient(122deg, rgba(255,190,108,0.48) 0%, rgba(232,148,72,0.22) 48%, rgba(40,26,18,0.18) 100%)',
                  }}
                />

                {/* Guia magnético central ao arrastar */}
                {isDraggingWallFrame && isCenterSnapped && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[26%] left-1/2 top-[8%] z-10 w-[1px] -translate-x-1/2 bg-[#c8ae78]/75"
                  />
                )}

                {/* Cotas arquitetônicas 1:1 */}
                {showScaleGuide && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
                    <div
                      className="absolute inset-x-6 border-t border-dashed border-[#efeae0]/30"
                      style={{ top: '34%' }}
                    >
                      <span className="mono absolute -top-4 right-0 text-[9px] uppercase tracking-[0.14em] text-[#efeae0]/80 drop-shadow">
                        Linha dos olhos · 1,55 m
                      </span>
                    </div>
                    <div className="absolute bottom-[18%] left-[24%] right-[24%] flex items-center gap-2 text-[#efeae0]/85">
                      <span className="h-2 w-[1px] bg-[#efeae0]/60" />
                      <span className="h-[1px] flex-1 bg-[#efeae0]/40" />
                      <span className="mono rounded-full bg-[#12120e]/65 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] backdrop-blur-sm">
                        Sofá · 180 cm
                      </span>
                      <span className="h-[1px] flex-1 bg-[#efeae0]/40" />
                      <span className="h-2 w-[1px] bg-[#efeae0]/60" />
                    </div>
                  </div>
                )}

                {/* Quadro arrastável em escala real */}
                <div
                  onPointerDown={handleWallFramePointerDown}
                  onPointerMove={handleWallFramePointerMove}
                  onPointerUp={handleWallFramePointerUp}
                  onPointerCancel={handleWallFramePointerUp}
                  onDoubleClick={() => {
                    setWallPos({ x: 50, y: 34 });
                    setIsCenterSnapped(true);
                  }}
                  data-cursor={isDraggingWallFrame ? 'Soltar' : 'Posicionar'}
                  title="Arraste para posicionar na parede (duplo clique centraliza)"
                  className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 touch-none before:absolute before:-inset-3.5 before:content-[''] sm:before:inset-0 ${
                    isDraggingWallFrame
                      ? 'scale-[1.02] cursor-grabbing'
                      : 'cursor-grab transition-[width,transform] duration-500 ease-out'
                  }`}
                  style={{
                    left: `${wallPos.x}%`,
                    top: `${wallPos.y}%`,
                    width: `${wallWidthPercent}%`,
                    filter: `drop-shadow(${(1 - dusk) * 8}px ${10 + dusk * 8}px ${
                      16 + dusk * 10
                    }px rgba(10,8,6,${0.34 + dusk * 0.34}))`,
                  }}
                >
                  <MuseumFrame frameId={selectedFrame.id} shadowVariant="none">
                    <img
                      src={artworkSrc}
                      alt="Quadro em escala real na parede"
                      draggable={false}
                      className="h-full w-full object-cover"
                      style={{
                        filter: `${artworkFilter === 'none' ? '' : artworkFilter} brightness(${(
                          1 - dusk * 0.14
                        ).toFixed(2)}) saturate(${(1 + goldenPeak * 0.08).toFixed(2)})`,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        opacity: dusk,
                        background:
                          'radial-gradient(ellipse 95% 68% at 50% 4%, rgba(255,223,153,0.28) 0%, transparent 62%), linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.32) 100%)',
                      }}
                    />
                  </MuseumFrame>

                  {showScaleGuide && (
                    <div className="mono pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#12120e]/75 px-2 py-0.5 text-[9px] tracking-[0.12em] text-[#efeae0] backdrop-blur-sm">
                      {selectedSize.widthCm} × {selectedSize.heightCm} cm
                    </div>
                  )}
                </div>

                <div className="absolute left-3 top-3 z-30 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowScaleGuide((v) => !v)}
                    className={`liquid-glass-dark inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:h-8 ${
                      showScaleGuide ? 'text-[#efeae0]' : 'text-[#b8afa0] hover:text-[#efeae0]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        showScaleGuide ? 'bg-[#c8ae78]' : 'bg-[#7d7568]'
                      }`}
                    />
                    Escala 1:1
                  </button>

                  {!isCenterSnapped && (
                    <button
                      type="button"
                      onClick={() => {
                        setWallPos({ x: 50, y: 34 });
                        setIsCenterSnapped(true);
                      }}
                      className="liquid-glass-dark inline-flex h-9 items-center rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#c8ae78] transition-colors hover:text-[#efeae0] sm:h-8"
                    >
                      Centralizar
                    </button>
                  )}
                </div>
              </div>

              {/* Dimmer contínuo 14:00 ──●── 22:00 */}
              <div className="relative z-30 flex flex-col gap-1.5 border-t border-[#efeae0]/10 bg-[#171511] px-3.5 py-2.5 text-[#efeae0] sm:liquid-glass-dark sm:absolute sm:bottom-3 sm:left-3 sm:right-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:rounded-[14px] sm:border sm:border-[#f8ecd2]/[0.17] sm:bg-[linear-gradient(165deg,rgba(46,41,34,0.56)_0%,rgba(18,16,13,0.68)_100%)] sm:shadow-[inset_0_1px_0_rgba(255,246,224,0.26),inset_0_-1px_0_rgba(0,0,0,0.35),0_18px_46px_rgba(0,0,0,0.45)] sm:backdrop-blur-[26px] sm:backdrop-saturate-[165%]">
                <div className="flex w-full items-center gap-1.5 sm:w-auto sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWallHour(14)}
                    aria-label="Luz das 14:00"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#c8ae78] transition-opacity hover:opacity-80 sm:h-auto sm:w-auto"
                  >
                    <Sun className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  </button>
                  <input
                    type="range"
                    min={14}
                    max={22}
                    step={0.05}
                    value={wallHour}
                    onChange={(e) => setWallHour(Number(e.target.value))}
                    aria-label="Simular horário da luz na sala entre 14:00 e 22:00"
                    className="wall-dimmer-slider flex-1 sm:w-40 sm:flex-none"
                  />
                  <button
                    type="button"
                    onClick={() => setWallHour(22)}
                    aria-label="Luz das 22:00"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#c8ae78] transition-opacity hover:opacity-80 sm:h-auto sm:w-auto"
                  >
                    <Moon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  </button>
                  <span className="mono ml-1 text-[11px] font-medium text-[#efeae0] tabular-nums">
                    {formattedWallTime}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#b8afa0] sm:justify-start">
                  <span className="sm:inline">Arraste o quadro</span>
                  <span aria-hidden="true" className="hidden h-2.5 w-[1px] bg-[#efeae0]/20 sm:inline" />
                  <span className="mono text-[10px] uppercase tracking-[0.14em] text-[#c8ae78]">
                    {wallLightMeta.label} · {wallLightMeta.kelvin}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* DIREITA (6 COLS): FOLHA EDITORIAL ABERTA DIRETO NA PAREDE */}
        <div className="lg:col-span-6 lg:pl-4">
          {/* BARRA STICKY LIVE-PREVIEW (MOBILE ONLY) */}
          {/* DOCK MOBILE DE PRÉVIA AO VIVO (ancorado na zona do polegar, zero colisão com topo ou próxima seção!) */}
          <div
            aria-hidden={!showMobileDock}
            className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-[9990] mx-auto max-w-[420px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
              showMobileDock
                ? 'pointer-events-auto translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-6 opacity-0'
            }`}
          >
            <div className="liquid-glass-light flex items-center gap-2.5 rounded-[18px] px-2.5 py-2 shadow-[0_14px_38px_rgba(22,21,17,0.22)]">
              <button
                type="button"
                onClick={scrollToStage}
                tabIndex={showMobileDock ? 0 : -1}
                aria-label="Voltar ao palco da obra"
                className="w-[42px] shrink-0 transition-transform active:scale-95"
              >
                <MuseumFrame
                  frameId={selectedFrame.id}
                  shadowVariant="none"
                  interactiveLighting={false}
                >
                  <img
                    src={artworkSrc}
                    alt={`Prévia ${activeMaster.shortName}`}
                    className="h-full w-full object-cover"
                    style={{ filter: artworkFilter }}
                  />
                </MuseumFrame>
              </button>

              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[11px] font-medium text-[#1a1714]">
                  {activeMaster.shortName} · {selectedSize.widthCm}×{selectedSize.heightCm} ·{' '}
                  {selectedFrame.shortLabel}
                </p>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <PriceOdometer
                    value={totalPrice}
                    className="font-display text-[15px] font-medium leading-none text-[#1a1714]"
                  />
                  <span className="truncate text-[9.5px] uppercase tracking-[0.1em] text-[#6e6659]">
                    · {selectedFinish.shortLabel}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={scrollToStage}
                  tabIndex={showMobileDock ? 0 : -1}
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[#1a1714]/15 bg-[#f4f2eb]/85 px-2.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#1a1714] transition-transform active:scale-95"
                >
                  <span>Ver</span>
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  tabIndex={showMobileDock ? 0 : -1}
                  className="inline-flex h-9 items-center rounded-full bg-[#1a1714] px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#efeae0] transition-transform active:scale-95"
                >
                  Prévia
                </button>
              </div>
            </div>
          </div>

          <div ref={controlsRef} className="divide-y divide-[#1a1714]/12 text-[#1a1714]">
            {/* 01 — SUA FOTO */}
            <div className="pb-5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="mono text-[10px] uppercase tracking-[0.2em] text-[#6e6659]">
                  01 · Sua Foto
                </span>
                <div className="inline-flex items-center gap-0.5 rounded-full border border-[#1a1714]/12 bg-[#f4f2eb]/55 p-0.5 sm:gap-1 sm:border-0 sm:bg-transparent sm:p-0">
                  {DEMO_PHOTOS.map((d) => {
                    const active = !uploadedUrl && demoId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => handleSelectDemo(d.id)}
                        className={`min-h-[34px] rounded-full px-3.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:min-h-0 sm:px-3 sm:py-1 ${
                          active
                            ? 'bg-[#1a1714] text-[#efeae0]'
                            : 'text-[#6e6659] hover:text-[#1a1714]'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-cursor="Enviar foto"
                onClick={() => fileInputRef.current?.click()}
                className="group flex w-full items-center gap-3.5 rounded-full border border-[#1a1714]/18 bg-[#f4f2eb]/65 px-2.5 py-2 pr-5 text-left backdrop-blur-sm transition-all hover:border-[#1a1714] hover:bg-[#f4f2eb]/95"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1a1714] text-[#efeae0]">
                  {uploadedUrl ? (
                    <img src={uploadedUrl} alt="Sua foto" className="h-full w-full object-cover" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[#1a1714]">
                    {uploadedName ? (
                      uploadedName
                    ) : (
                      <>
                        <span className="sm:hidden">Enviar sua foto do celular</span>
                        <span className="hidden sm:inline">
                          Enviar foto do celular ou computador
                        </span>
                      </>
                    )}
                  </p>
                  <p className="text-[11px] text-[#6e6659]">
                    <span className="sm:hidden">Casal, família ou pet · Toque para enviar</span>
                    <span className="hidden sm:inline">
                      Casal, família, filhos ou pet · Arraste ou clique
                    </span>
                  </p>
                </div>
                <span className="mono shrink-0 text-[10px] uppercase tracking-[0.16em] text-[#8c6a32] transition-colors group-hover:text-[#1a1714]">
                  {uploadedName ? 'Trocar' : 'Escolher'}
                </span>
              </button>
            </div>

            {/* 02 — GRANDE MESTRE */}
            <div className="py-5">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="mono text-[10px] uppercase tracking-[0.2em] text-[#6e6659]">
                  02 · Grande Mestre
                </span>
                <span className="font-display text-base italic text-[#1a1714]">
                  {activeMaster.name}
                </span>
              </div>

              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-pl-4 px-4 py-1.5 sm:mx-0 sm:grid sm:grid-cols-8 sm:gap-2 sm:overflow-visible sm:px-0 sm:py-0">
                {MASTER_ARTISTS.map((m) => {
                  const active = m.id === activeMaster.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={(e) => {
                        triggerGeneration(m.id);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }}
                      className="group flex w-[78px] shrink-0 snap-start flex-col items-center text-center sm:w-auto sm:shrink"
                    >
                      <div
                        className={`relative aspect-[3/4] w-full overflow-hidden rounded-[6px] transition-all duration-300 ${
                          active
                            ? 'shadow-md ring-2 ring-[#1a1714] ring-offset-2 ring-offset-[#d8d2c6]'
                            : 'opacity-78 ring-1 ring-[#1a1714]/10 group-hover:opacity-100'
                        }`}
                      >
                        <img
                          src={m.thumb}
                          alt={m.shortName}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {active && (
                          <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1a1714] text-[#efeae0]">
                            <Check className="h-2 w-2" />
                          </span>
                        )}
                      </div>
                      <span
                        className={`mt-1.5 w-full truncate text-[10px] ${
                          active ? 'font-medium text-[#1a1714]' : 'text-[#6e6659]'
                        }`}
                      >
                        {m.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03 — TAMANHO */}
            <div className="py-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="mono text-[10px] uppercase tracking-[0.2em] text-[#6e6659]">
                  03 · Tamanho · {selectedSize.label}
                </span>
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'wall' ? 'studio' : 'wall')}
                  className="border-b border-[#1a1714]/35 pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#1a1714] transition-opacity hover:opacity-65"
                >
                  {viewMode === 'wall' ? 'Voltar ao estúdio' : 'Ver na parede'}
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {FRAME_SIZES.map((sz) => {
                  const active = sz.id === selectedSize.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-[14px] border px-0.5 py-2 text-center transition-all sm:min-h-0 sm:rounded-full sm:px-0 ${
                        active
                          ? 'border-[#1a1714] bg-[#1a1714] text-[#efeae0]'
                          : 'border-[#1a1714]/15 bg-[#f4f2eb]/45 text-[#4c453b] hover:border-[#1a1714]/45 hover:text-[#1a1714]'
                      }`}
                    >
                      {sz.recommended && (
                        <span
                          title="Mais escolhido"
                          className={`absolute -top-1 h-2 w-2 rounded-full ${
                            active ? 'bg-[#c8ae78]' : 'bg-[#8c6a32]'
                          }`}
                        />
                      )}
                      <span className="whitespace-nowrap text-[11px] font-medium leading-none tracking-[-0.02em] tabular-nums sm:tracking-normal">
                        {sz.widthCm}×{sz.heightCm}
                      </span>
                      <span className="mt-1 whitespace-nowrap text-[9.5px] leading-none tracking-[-0.02em] opacity-75 tabular-nums sm:tracking-normal">
                        R$ {Math.round(sz.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[11px] text-[#6e6659]">{selectedSize.usage}</p>
            </div>

            {/* 04 & 05 — MOLDURA & SUPERFÍCIE */}
            <div className="grid grid-cols-1 gap-6 py-5 sm:grid-cols-2">
              <div>
                <p className="mono mb-3 text-[10px] uppercase tracking-[0.2em] text-[#6e6659]">
                  04 · Moldura · {selectedFrame.shortLabel}
                </p>
                <div className="grid grid-cols-4 gap-2 sm:flex sm:items-center sm:gap-4">
                  {FRAME_STYLES.map((fr) => {
                    const active = fr.id === selectedFrame.id;
                    return (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => handlePickFrame(fr)}
                        title={fr.name}
                        className={`group flex min-h-[60px] flex-col items-center justify-center rounded-[14px] border py-2 transition-colors sm:min-h-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:py-0 ${
                          active
                            ? 'border-[#1a1714]/35 bg-[#f4f2eb]/80 sm:bg-transparent'
                            : 'border-[#1a1714]/12 bg-[#f4f2eb]/40 sm:bg-transparent'
                        }`}
                      >
                        <span
                          className={`h-8 w-8 rounded-full border border-[#1a1714]/25 transition-transform sm:h-7 sm:w-7 ${
                            active
                              ? 'scale-105 ring-2 ring-[#1a1714] ring-offset-2 ring-offset-[#d8d2c6]'
                              : 'group-hover:scale-105'
                          }`}
                          style={{ background: fr.swatch }}
                        />
                        <span
                          className={`mt-1.5 text-[10px] ${
                            active ? 'font-medium text-[#1a1714]' : 'text-[#6e6659]'
                          }`}
                        >
                          {fr.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mono mb-3 text-[10px] uppercase tracking-[0.2em] text-[#6e6659]">
                  05 · Superfície
                </p>
                <div className="grid grid-cols-3 gap-2 sm:gap-1.5">
                  {FINISH_OPTIONS.map((fin) => {
                    const active = fin.id === selectedFinish.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setSelectedFinish(fin)}
                        className={`flex min-h-[52px] flex-col items-center justify-center rounded-[14px] border px-1.5 py-2 text-center transition-colors sm:min-h-0 sm:rounded-full sm:px-0 ${
                          active
                            ? 'border-[#1a1714] bg-[#1a1714] text-[#efeae0]'
                            : 'border-[#1a1714]/15 bg-[#f4f2eb]/45 text-[#4c453b] hover:border-[#1a1714]/45 hover:text-[#1a1714]'
                        }`}
                      >
                        <span className="text-[10.5px] font-medium leading-none">
                          {fin.shortLabel}
                        </span>
                        <span className="mt-1 text-[9.5px] leading-none opacity-75 tabular-nums">
                          {fin.extraPrice === 0 ? 'Incluso' : `+R$${fin.extraPrice}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* FECHAMENTO: ODÔMETRO DE PREÇO + CTA MAGNÉTICO + SELO DE PROVENIÊNCIA */}
            <div className="pt-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-baseline gap-3">
                    <PriceOdometer
                      value={totalPrice}
                      className="font-display text-[2.25rem] font-normal leading-none tracking-[-0.025em] text-[#1a1714]"
                    />
                    <span className="mono text-[10px] uppercase tracking-[0.16em] text-[#8c6a32]">
                      Frete Grátis
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#4c453b] tabular-nums">
                    12× {fmtBRL(installmentPrice)} · Pix {fmtBRL(pixPrice)} (3% off)
                  </p>
                </div>

                <button
                  ref={ctaRef}
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  onPointerMove={handleCtaPointerMove}
                  onPointerLeave={handleCtaPointerLeave}
                  className="btn-primary group relative min-h-[52px] w-full shrink-0 overflow-hidden px-7 transition-transform duration-200 ease-out active:scale-[0.98] sm:min-h-[46px] sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), rgba(200,174,120,0.32), transparent 70%)',
                    }}
                  />
                  <Sparkles className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">
                    {uploadedName ? 'Receber minha prévia' : 'Gerar prévia grátis'}
                  </span>
                  <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#1a1714]/10 pt-3.5 text-[10.5px] text-[#4c453b]">
                <div className="flex items-center gap-2 text-[#1a1714]">
                  <Award className="h-3.5 w-3.5 shrink-0 text-[#8c6a32]" />
                  <span className="font-medium">
                    Certificado de Autenticidade numerado + Arquivo Digital 4K incluso
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[#6e6659]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#8c6a32]" />
                    Prévia grátis em 60s · Você só paga se amar
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-[#8c6a32]" />
                    Entrega 2 a 8 dias úteis · Todo o Brasil
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DOSSIÊ DA ENCOMENDA (CHECKOUT ELEVADO) */}
      {checkoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#12120e]/82 p-0 backdrop-blur-md sm:items-center sm:p-4"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            data-lenis-prevent="true"
            className="animate-sheet-in relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[24px] border-t border-[#161511]/12 bg-[#f4f2eb] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 text-[#161511] shadow-2xl sm:max-h-[90dvh] sm:rounded-[18px] sm:border sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#161511]/20 sm:hidden" />

            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[#4a473e] hover:bg-[#e7e5dc] sm:right-4 sm:top-4"
              aria-label="Fechar dossiê"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="eyebrow text-[#8c6a32]">Dossiê da Encomenda</p>
            <h3 id="checkout-modal-title" className="headline-3 mt-1 text-[#161511]">
              Obra no estilo <span className="editorial-italic">{activeMaster.name}</span>
            </h3>

            <div className="mt-5 flex gap-3.5 rounded-[12px] border border-[#161511]/10 bg-[#e7e5dc]/55 p-3.5 sm:gap-4 sm:p-4">
              <div className="w-[76px] shrink-0 sm:w-24">
                <MuseumFrame frameId={selectedFrame.id} shadowVariant="light" interactiveLighting>
                  <img
                    src={artworkSrc}
                    alt="Resumo da obra"
                    className="h-full w-full object-cover"
                    style={{ filter: artworkFilter }}
                  />
                </MuseumFrame>
              </div>
              <div className="min-w-0 space-y-1 text-xs text-[#4a473e]">
                <p>
                  <span className="font-medium text-[#161511]">Mestre:</span> {activeMaster.name}
                </p>
                <p>
                  <span className="font-medium text-[#161511]">Formato:</span>{' '}
                  {selectedSize.dimensions} ({selectedSize.label})
                </p>
                <p>
                  <span className="font-medium text-[#161511]">Moldura:</span> {selectedFrame.name}
                </p>
                <p>
                  <span className="font-medium text-[#161511]">Superfície:</span>{' '}
                  {selectedFinish.name}
                </p>
                <p className="truncate">
                  <span className="font-medium text-[#161511]">Foto:</span>{' '}
                  {uploadedName ? uploadedName : 'Enviarei no WhatsApp'}
                </p>
              </div>
            </div>

            {/* Seletor de forma preferida de pagamento */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`min-h-[64px] rounded-[14px] border p-3 text-left transition-all sm:min-h-0 sm:rounded-[12px] ${
                  paymentMethod === 'pix'
                    ? 'border-[#161511] bg-[#161511] text-[#efeae0]'
                    : 'border-[#161511]/15 bg-[#e7e5dc]/40 text-[#161511] hover:border-[#161511]/40'
                }`}
              >
                <span className="mono block text-[9.5px] uppercase tracking-[0.14em] opacity-80">
                  Pix · 3% off
                </span>
                <span className="mt-1 block whitespace-nowrap font-display text-[16px] tabular-nums sm:text-lg">
                  {fmtBRL(pixPrice)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`min-h-[64px] rounded-[14px] border p-3 text-left transition-all sm:min-h-0 sm:rounded-[12px] ${
                  paymentMethod === 'card'
                    ? 'border-[#161511] bg-[#161511] text-[#efeae0]'
                    : 'border-[#161511]/15 bg-[#e7e5dc]/40 text-[#161511] hover:border-[#161511]/40'
                }`}
              >
                <span className="mono block text-[9.5px] uppercase tracking-[0.14em] opacity-80">
                  Cartão até 12×
                </span>
                <span className="mt-1 block whitespace-nowrap font-display text-[16px] tabular-nums sm:text-lg">
                  12× {fmtBRL(installmentPrice)}
                </span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-y border-[#161511]/10 py-3 text-[11px] text-[#4a473e]">
              <span>✓ Prévia grátis em 60s</span>
              <span>✓ Arquivo Digital 4K</span>
              <span>✓ Certificado numerado</span>
              <span>✓ Frete grátis Brasil</span>
            </div>

            <div className="mt-5 space-y-2.5">
              <a
                href={`https://wa.me/5534997951358?text=${whatsappSummary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary min-h-[50px] w-full sm:min-h-[42px]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>
                  {uploadedName
                    ? 'Receber prévia real pelo WhatsApp'
                    : 'Enviar foto e gerar prévia no WhatsApp'}
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopySpec}
                className="mx-auto flex items-center gap-1.5 py-1 text-[11px] font-medium text-[#6e6659] transition-colors hover:text-[#161511]"
              >
                <Copy className="h-3 w-3" />
                <span>{copiedSpec ? 'Ficha copiada ✓' : 'Copiar ficha técnica da obra'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
