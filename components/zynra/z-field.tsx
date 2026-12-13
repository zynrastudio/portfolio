'use client';

import { useEffect, useRef } from 'react';

interface ZFieldProps {
  className?: string;
  gap?: number;
  radius?: number;
}

/** Grid of Z-angle ticks that light up in volt around the pointer. */
export default function ZField({ className = '', gap = 28, radius = 260 }: ZFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.008;
      const ax = mx < 0 ? w * (0.72 + 0.12 * Math.sin(t)) : mx;
      const ay = mx < 0 ? h * (0.38 + 0.1 * Math.cos(t * 1.3)) : my;
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const k = Math.max(0, 1 - Math.hypot(x - ax, y - ay) / radius);
          const s = 1 + k * 1.6;
          ctx.strokeStyle = k > 0.05 ? `rgba(212,255,63,${0.15 + k * 0.85})` : 'rgba(255,255,255,.09)';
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
      if (reduce) draw();
    };
    const onLeave = () => {
      mx = my = -999;
      if (reduce) draw();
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
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [gap, radius]);

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
}
