import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface FluidGlassProps {
  text?: string;
  src?: string;
  shape?: 'torus' | 'circle' | 'pill';
  size?: number;
  refraction?: number;
  dispersion?: number;
  interaction?: 'follow' | 'drag' | 'static';
  frost?: number;
  color?: string;
  tint?: number;
  reflection?: number;
  shadow?: number;
  elevation?: number;
  smoothness?: number;
  wobble?: number;
  spin?: number;
  idle?: boolean;
  morphOnClick?: boolean;
  intro?: boolean;
  backgroundColor?: string;
  textColor?: string;
}

const SHAPES: Array<'torus' | 'circle' | 'pill'> = ['torus', 'circle', 'pill'];

/**
 * Interactive optical glass refraction + chromatic dispersion lens gliding across
 * display typography, matched cleanly to the site's light #FAFAF8 paper background.
 */
export default function FluidGlass({
  text = 'ALWAYS BUILDING',
  shape = 'torus',
  size = 260,
  refraction = 1,
  dispersion = 0.35,
  interaction = 'follow',
  frost = 0,
  color = '#ffffff',
  tint = 0,
  reflection = 1,
  shadow = 0.5,
  elevation = 0.4,
  smoothness = 0.5,
  wobble = 0.5,
  spin = 0.3,
  idle = true,
  morphOnClick = true,
  intro = true,
  backgroundColor = '#FAFAF8',
  textColor = '#0F0F0F',
}: FluidGlassProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const [shapeIdx, setShapeIdx] = useState(() => Math.max(0, SHAPES.indexOf(shape)));
  const prefersReducedMotion = usePrefersReducedMotion();

  const activeShape = SHAPES[shapeIdx] ?? shape;

  const pointerRef = useRef<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    hovered: boolean;
  }>({
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    hovered: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(container);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sourceCanvas = document.createElement('canvas');
    const sourceCtx = sourceCanvas.getContext('2d');
    if (!sourceCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let elapsed = intro && !prefersReducedMotion ? 0 : 2;
    let lastNow = performance.now();

    const paintSourceText = () => {
      if (width <= 0 || height <= 0) return;
      sourceCanvas.width = Math.floor(width * dpr);
      sourceCanvas.height = Math.floor(height * dpr);
      sourceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sourceCtx.fillStyle = backgroundColor;
      sourceCtx.fillRect(0, 0, width, height);

      // Fit display typography generously across width without clipping
      const fontSize = Math.max(36, Math.min(168, width * 0.112, height * 0.62));
      sourceCtx.font = `700 ${fontSize}px "Space Grotesk", Inter, sans-serif`;
      sourceCtx.textAlign = 'center';
      sourceCtx.textBaseline = 'middle';
      sourceCtx.fillStyle = textColor;

      // Subtle tight tracking via letter spacing where supported
      if ('letterSpacing' in sourceCtx) {
        (sourceCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(
          -0.05 * fontSize
        ).toFixed(2)}px`;
      }
      sourceCtx.fillText(text, width * 0.5, height * 0.52);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintSourceText();
    };

    const traceLensPath = (
      targetCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      t: number
    ) => {
      const steps = 64;
      targetCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const wob =
          wobble > 0 && !prefersReducedMotion
            ? 1 +
              0.04 * wobble * Math.sin(theta * 3 + t * 2.2) +
              0.025 * wobble * Math.cos(theta * 5 - t * 1.7)
            : 1;
        const px = cx + Math.cos(theta) * rx * wob;
        const py = cy + Math.sin(theta) * ry * wob;
        if (i === 0) targetCtx.moveTo(px, py);
        else targetCtx.lineTo(px, py);
      }
      targetCtx.closePath();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!prefersReducedMotion && isInView) {
        elapsed += dt;
      }

      const ptr = pointerRef.current;
      if (!ptr.hovered && idle && !prefersReducedMotion) {
        ptr.targetX = 0.5 + 0.24 * Math.sin(elapsed * 0.55);
        ptr.targetY = 0.5 + 0.14 * Math.cos(elapsed * 0.8);
      } else if (!ptr.hovered && !idle) {
        ptr.targetX = 0.5;
        ptr.targetY = 0.5;
      }

      const followRate = Math.max(0.05, Math.min(0.35, 0.18 * (1.2 - smoothness * 0.5)));
      ptr.x += (ptr.targetX - ptr.x) * followRate;
      ptr.y += (ptr.targetY - ptr.y) * followRate;

      // Base crisp typography on matching #FAFAF8 paper
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(sourceCanvas, 0, 0, width, height);

      if (prefersReducedMotion) return;

      const introScale = intro ? Math.min(1, 0.35 + 0.65 * Math.min(1, elapsed / 0.65)) : 1;
      const lensDiameter = Math.min(size, width * 0.44, height * 0.86) * introScale;
      const baseR = lensDiameter * 0.5;
      if (baseR <= 8) return;

      const rx = activeShape === 'pill' ? baseR * 1.38 : baseR;
      const ry = activeShape === 'pill' ? baseR * 0.72 : baseR;
      const cx = ptr.x * width;
      const cy = ptr.y * height;

      // 1. Soft elevation drop shadow beneath glass lens
      if (shadow > 0) {
        ctx.save();
        ctx.filter = `blur(${Math.round(12 + elevation * 18)}px)`;
        ctx.fillStyle = `rgba(15, 15, 15, ${(shadow * 0.18).toFixed(3)})`;
        traceLensPath(ctx, cx, cy + 8 + elevation * 14, rx * 0.94, ry * 0.94, elapsed);
        ctx.fill();
        ctx.restore();
      }

      // 2. Clipped Glass Lens with Optical Refraction + Chromatic Dispersion
      ctx.save();
      traceLensPath(ctx, cx, cy, rx, ry, elapsed);
      ctx.clip();

      if (frost > 0) {
        ctx.filter = `blur(${(frost * 8).toFixed(1)}px)`;
      }

      // Magnified core refraction sample
      const mag = 1 + refraction * 0.18;
      const sw = (rx * 2) / mag;
      const sh = (ry * 2) / mag;
      const sx = (cx - sw * 0.5) * dpr;
      const sy = (cy - sh * 0.5) * dpr;

      ctx.fillStyle = backgroundColor;
      ctx.fillRect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, ry * 2 + 8);

      // Subtle RGB dispersion split on inner rings
      const dispPx = dispersion * 4.5;
      if (dispPx > 0.2) {
        ctx.globalAlpha = 0.28;
        ctx.drawImage(
          sourceCanvas,
          sx - dispPx * dpr,
          sy,
          sw * dpr,
          sh * dpr,
          cx - rx,
          cy - ry,
          rx * 2,
          ry * 2
        );
        ctx.drawImage(
          sourceCanvas,
          sx + dispPx * dpr,
          sy,
          sw * dpr,
          sh * dpr,
          cx - rx,
          cy - ry,
          rx * 2,
          ry * 2
        );
      }

      ctx.globalAlpha = 0.94;
      ctx.drawImage(
        sourceCanvas,
        sx,
        sy,
        sw * dpr,
        sh * dpr,
        cx - rx,
        cy - ry,
        rx * 2,
        ry * 2
      );

      // Optional torus inner hole refraction ring
      if (activeShape === 'torus') {
        const holeR = baseR * 0.34;
        ctx.beginPath();
        ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(15, 15, 15, 0.10)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Inner ring highlight
        const innerGrad = ctx.createRadialGradient(cx, cy, holeR * 0.7, cx, cy, baseR);
        innerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
        innerGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
        innerGrad.addColorStop(0.82, 'rgba(15, 15, 15, 0.04)');
        innerGrad.addColorStop(1, 'rgba(255, 255, 255, 0.42)');
        ctx.fillStyle = innerGrad;
        ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      }

      // Optional tint wash
      if (tint > 0) {
        ctx.fillStyle = color;
        ctx.globalAlpha = Math.min(0.45, tint * 0.35);
        ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      }

      // 3. Rotating Glass Specular Reflection Arcs
      if (reflection > 0) {
        ctx.globalAlpha = Math.min(1, reflection * 0.85);
        const spinAngle = -0.65 + elapsed * spin * 0.7;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(spinAngle);

        const sheenGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        sheenGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.12)');
        sheenGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0.38)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
        ctx.restore();
      }

      ctx.restore();

      // 4. Crisp Glass Rim Outline
      ctx.save();
      traceLensPath(ctx, cx, cy, rx, ry, elapsed);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      traceLensPath(ctx, cx, cy, rx - 1, ry - 1, elapsed);
      ctx.strokeStyle = 'rgba(15, 15, 15, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      if (isInView) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    document.fonts?.ready.then(() => paintSourceText());
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    rafId = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    activeShape,
    backgroundColor,
    color,
    dispersion,
    elevation,
    frost,
    idle,
    intro,
    isInView,
    prefersReducedMotion,
    reflection,
    refraction,
    shadow,
    size,
    smoothness,
    spin,
    text,
    textColor,
    tint,
    wobble,
  ]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (interaction === 'static') return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.targetX = (e.clientX - rect.left) / rect.width;
        pointerRef.current.targetY = (e.clientY - rect.top) / rect.height;
        pointerRef.current.hovered = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.hovered = false;
      }}
      onClick={() => {
        if (morphOnClick) {
          setShapeIdx((i) => (i + 1) % SHAPES.length);
        }
      }}
      className="relative h-full w-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        aria-label={text}
        role="img"
        className="block h-full w-full cursor-pointer"
      />
    </div>
  );
}
