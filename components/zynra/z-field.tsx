'use client';

import { useEffect, useRef } from 'react';

interface ZFieldProps {
  className?: string;
  gap?: number;
  radius?: number;
}

/** Grid of Z-angle ticks that light up in volt around the pointer, tracing the Z mark when idle. */
export default function ZField({ className = '', gap = 28, radius = 260 }: ZFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let line = 'rgba(255,255,255,.09)';
    let hot = '212,255,63';
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      line = cs.getPropertyValue('--z-field-line').trim() || line;
      hot = cs.getPropertyValue('--z-field-hot').trim() || hot;
    };
    readColors();
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reduce) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const host = cv.parentElement ?? cv;
    let w = 0;
    let h = 0;
    let mx = -999;
    let my = -999;
    let t = 0;
    let raf = 0;
    let visible = true;
    const len = 9;
    const dx = len * 0.8;
    const dy = len * 0.6;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect();
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let ax = -999;
    let ay = -999;
    // Idle: the glow traces the Z mark (top bar, diagonal, bottom bar) across the field.
    const zPoint = (p: number): [number, number] => {
      const wide = w > 900;
      const x0 = w * (wide ? 0.56 : 0.18);
      const x1 = w * (wide ? 0.9 : 0.82);
      const y0 = h * 0.16;
      const y1 = h * (wide ? 0.58 : 0.42);
      const pts: [number, number][] = [
        [x0, y0],
        [x1, y0],
        [x0, y1],
        [x1, y1],
      ];
      const seg = Math.min(2, Math.floor(p * 3));
      const f = p * 3 - seg;
      const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      const [sx, sy] = pts[seg];
      const [ex, ey] = pts[seg + 1];
      return [sx + (ex - sx) * e, sy + (ey - sy) * e];
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t = (t + 1 / 540) % 1;
      const p = t < 0.5 ? t * 2 : 2 - t * 2;
      const [tx, ty] = mx < 0 ? zPoint(p) : [mx, my];
      if (ax < -900) {
        ax = tx;
        ay = ty;
      }
      ax += (tx - ax) * 0.08;
      ay += (ty - ay) * 0.08;
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const k = Math.max(0, 1 - Math.hypot(x - ax, y - ay) / radius);
          const s = 1 + k * 1.6;
          ctx.strokeStyle = k > 0.05 ? `rgba(${hot},${0.15 + k * 0.85})` : line;
          ctx.lineWidth = 1 + k * 1.2;
          ctx.beginPath();
          ctx.moveTo(x + (dx * s) / 2, y - (dy * s) / 2);
          ctx.lineTo(x - (dx * s) / 2, y + (dy * s) / 2);
          ctx.stroke();
        }
      }
    };

    const loop = () => {
      draw();
      if (visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (reduce) {
        ax = mx;
        ay = my;
        draw();
      }
    };
    const onLeave = () => {
      mx = my = -999;
      if (reduce) {
        ax = ay = -999;
        draw();
      }
    };
    const onResize = () => {
      size();
      draw();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    });

    size();
    draw();
    io.observe(cv);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      themeObserver.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [gap, radius]);

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
}
