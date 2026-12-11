import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface GridNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  g: number;
}

const GRID_SPACING = 26;
const LERP_FACTOR = 0.1;
// Peak saturated rose-magenta sampled directly from the reference image (#FF417E)
const ACCENT_RGB = '255, 65, 126';
// Dark ink dots legible on the light #FAFAF8 hero ground
const DOT_RGB = '15, 15, 15';

/**
 * Full-bleed Canvas 2D dot-and-neighbor-line grid deformed by a single Gaussian
 * gravity well (with Lissajous idle drift on first sight & touch).
 */
export function SingularityGridCanvas({ active = true }: { active?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const pointerRef = useRef<{
    hasEnteredMouse: boolean;
    targetX: number;
    targetY: number;
    easedX: number;
    easedY: number;
    initialized: boolean;
  }>({
    hasEnteredMouse: false,
    targetX: 0,
    targetY: 0,
    easedX: 0,
    easedY: 0,
    initialized: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let grid: GridNode[][] = [];
    let rafId = 0;
    let t = 0;
    let lastNow = performance.now();

    const buildGrid = () => {
      grid = [];
      if (width <= 0 || height <= 0) return;

      // Extend slightly past edges so edge nodes remain connected when pulled inward
      const cols = Math.ceil(width / GRID_SPACING) + 3;
      const rows = Math.ceil(height / GRID_SPACING) + 3;
      const startX = -GRID_SPACING;
      const startY = -GRID_SPACING;

      for (let r = 0; r < rows; r++) {
        const row: GridNode[] = [];
        const by = startY + r * GRID_SPACING;
        for (let c = 0; c < cols; c++) {
          const bx = startX + c * GRID_SPACING;
          row.push({ bx, by, x: bx, y: by, g: 0 });
        }
        grid.push(row);
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!pointerRef.current.initialized) {
        const initX = (0.5 + 0.34 * Math.sin(0) * Math.cos(0)) * width;
        const initY = (0.5 + 0.3 * Math.sin(1.1)) * height;
        pointerRef.current.targetX = initX;
        pointerRef.current.targetY = initY;
        pointerRef.current.easedX = initX;
        pointerRef.current.easedY = initY;
        pointerRef.current.initialized = true;
      }

      buildGrid();
    };

    const onPointerEnterOrMove = (e: PointerEvent) => {
      // On touch, keep the Lissajous drift permanently
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.hasEnteredMouse = true;
      pointerRef.current.targetX = e.clientX - rect.left;
      pointerRef.current.targetY = e.clientY - rect.top;
    };

    window.addEventListener('pointerenter', onPointerEnterOrMove, { passive: true });
    window.addEventListener('pointermove', onPointerEnterOrMove, { passive: true });

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!prefersReducedMotion && active) {
        t += dt;
      }

      const ptr = pointerRef.current;
      if (!ptr.hasEnteredMouse) {
        ptr.targetX = (0.5 + 0.34 * Math.sin(t * 0.7) * Math.cos(t * 0.23)) * width;
        ptr.targetY = (0.5 + 0.3 * Math.sin(t * 0.52 + 1.1)) * height;
      }

      ptr.easedX += (ptr.targetX - ptr.easedX) * LERP_FACTOR;
      ptr.easedY += (ptr.targetY - ptr.easedY) * LERP_FACTOR;

      const minDim = Math.min(width, height);
      const SIG = 0.42 * minDim;
      const PULL = 0.3 * minDim;
      const twoSigSq = 2 * SIG * SIG;

      // 1. Update every point in the 2D grid via the Gaussian gravity well
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        for (let c = 0; c < row.length; c++) {
          const node = row[c];
          const dx = ptr.easedX - node.bx;
          const dy = ptr.easedY - node.by;
          const d = Math.hypot(dx, dy);
          const g = twoSigSq > 0 ? Math.exp(-(d * d) / twoSigSq) : 0;
          node.g = g;

          if (d > 0.0001) {
            const move = g * PULL;
            node.x = node.bx + (dx / d) * move;
            node.y = node.by + (dy / d) * move;
          } else {
            node.x = node.bx;
            node.y = node.by;
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      // 2. Draw lines to right and bottom neighbours (skip average g < 0.004)
      ctx.lineWidth = 1;
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        const nextRow = grid[r + 1];
        for (let c = 0; c < row.length; c++) {
          const p = row[c];

          const right = row[c + 1];
          if (right) {
            const avgG = (p.g + right.g) * 0.5;
            if (avgG >= 0.004) {
              const alpha = Math.min(1, 0.04 + avgG * 0.62);
              ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(right.x, right.y);
              ctx.stroke();
            }
          }

          if (nextRow) {
            const bottom = nextRow[c];
            if (bottom) {
              const avgG = (p.g + bottom.g) * 0.5;
              if (avgG >= 0.004) {
                const alpha = Math.min(1, 0.04 + avgG * 0.62);
                ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(bottom.x, bottom.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      // 3. Draw a dot at every grid point
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        for (let c = 0; c < row.length; c++) {
          const p = row[c];
          const radius = 0.9 + p.g * 1.9;
          const dotAlpha = Math.min(1, 0.16 + p.g * 0.62);
          ctx.fillStyle = `rgba(${DOT_RGB}, ${dotAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && active) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    draw(performance.now());
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    if (!prefersReducedMotion && active) {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      window.removeEventListener('pointerenter', onPointerEnterOrMove);
      window.removeEventListener('pointermove', onPointerEnterOrMove);
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden opacity-80"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
