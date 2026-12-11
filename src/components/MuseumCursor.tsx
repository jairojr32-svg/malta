import React, { useEffect, useRef } from 'react';

interface MuseumCursorProps {
  disabled?: boolean;
}

/**
 * Lente editorial contextual de museu (apenas desktop fine pointer, nunca esconde o cursor nativo).
 * Aparece apenas sobre superfícies interativas declaradas com [data-cursor="..."] e pausa rAF quando inativa.
 */
export const MuseumCursor: React.FC<MuseumCursorProps> = ({ disabled = false }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (disabled) return;
    const isFine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return;

    let tx = -200;
    let ty = -200;
    let cx = -200;
    let cy = -200;
    let activeLabel = '';
    let visible = false;
    let rafId = 0;

    const tick = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;

      const node = wrapRef.current;
      if (node) {
        node.style.transform = `translate3d(${(cx + 16).toFixed(1)}px, ${(cy + 18).toFixed(
          1
        )}px, 0) scale(${visible ? 1 : 0.88})`;
        node.style.opacity = visible ? '1' : '0';
      }

      const settled = Math.abs(tx - cx) < 0.25 && Math.abs(ty - cy) < 0.25;
      if (settled) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (cx < -100) {
        cx = tx;
        cy = ty;
      }

      const target = e.target as HTMLElement | null;
      const cueEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cueEl?.getAttribute('data-cursor') || '';

      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (labelRef.current && nextLabel) {
          labelRef.current.textContent = nextLabel;
        }
      }
      visible = Boolean(nextLabel);
      wake();
    };

    const onLeaveWindow = () => {
      visible = false;
      wake();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onLeaveWindow);
    document.addEventListener('mouseleave', onLeaveWindow);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onLeaveWindow);
      document.removeEventListener('mouseleave', onLeaveWindow);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0) scale(0.88)' }}
      className="pointer-events-none fixed left-0 top-0 z-[10090] hidden transition-opacity duration-200 will-change-transform md:block"
    >
      <div className="museum-cursor-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c8ae78]" />
        <span
          ref={labelRef}
          className="mono text-[10px] uppercase leading-none tracking-[0.18em]"
        />
      </div>
    </div>
  );
};
