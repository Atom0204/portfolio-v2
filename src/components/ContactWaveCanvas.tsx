import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface PointerState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  strength: number;
  targetStrength: number;
}

/**
 * Interactive halftone dot-ribbon sine wave with organic non-uniform amplitude,
 * perpendicular ribbon thickness, soft outer dot falloff, and pointer-reactive bending.
 */
export function ContactWaveCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [isInView, setIsInView] = useState(true);
  const isAnimating = !prefersReducedMotion && isInView;

  const pointerRef = useRef<PointerState>({
    x: -999,
    y: -999,
    targetX: -999,
    targetY: -999,
    strength: 0,
    targetStrength: 0,
  });
  const timeRef = useRef(0);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const drawFrame = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    if (width === 0 || height === 0) return;

    const ptr = pointerRef.current;
    ptr.x += (ptr.targetX - ptr.x) * 0.12;
    ptr.y += (ptr.targetY - ptr.y) * 0.12;
    ptr.strength += (ptr.targetStrength - ptr.strength) * 0.1;

    ctx.clearRect(0, 0, width, height);

    const step = width < 640 ? 9 : 10.5;
    const cols = Math.ceil(width / step) + 1;
    const rows = Math.ceil(height / step) + 1;
    const offsetX = (width - (cols - 1) * step) * 0.5;
    const offsetY = (height - (rows - 1) * step) * 0.5;
    const maxRadius = step * 0.43;
    const centerY = height * 0.52;
    const maxWaveSwing = height * 0.32;
    const halfThickness = width < 640 ? 18.2 : 32.75;
    const hoverSpread = Math.max(115, width * 0.15);

    const evalWaveY = (xPos: number) => {
      const nx = xPos / width;
      // Smoothly varying organic amplitude envelope (stays active 0.28..1.0 with no flatlines)
      const env1 = 0.5 + 0.5 * Math.sin(nx * 3.4 - time * 0.38 - 0.9);
      const env2 = 0.5 + 0.5 * Math.cos(nx * 5.8 + time * 0.24 + 0.6);
      const amp = 0.28 + 0.72 * (env1 * 0.65 + env2 * 0.35);

      // Pure smooth sine wave traveling left-to-right (~5 cycles across width)
      const phase = nx * Math.PI * 10 - time * 1.35;
      const shape = Math.sin(phase);

      let y = centerY + shape * maxWaveSwing * amp;

      if (ptr.strength > 0.01) {
        const dx = xPos - ptr.x;
        const gaussian = Math.exp(-(dx * dx) / (2 * hoverSpread * hoverSpread));
        const deltaY = ptr.y - y;
        const bendDir = Math.abs(deltaY) < 12 ? 1 : -Math.sign(deltaY);
        const pull = bendDir * Math.min(78, 32 + Math.abs(deltaY) * 0.42);
        y += pull * gaussian * ptr.strength;
      }

      return y;
    };

    // Draw in 2 opacity passes (crisp white core dots + soft muted outer edge dots)
    const coreDots: Array<{ x: number; y: number; r: number }> = [];
    const edgeDots: Array<{ x: number; y: number; r: number }> = [];

    for (let c = 0; c < cols; c++) {
      const x = offsetX + c * step;
      const waveY = evalWaveY(x);
      // Finite-difference slope for true perpendicular ribbon thickness
      const slope = (evalWaveY(x + 2) - evalWaveY(x - 2)) / 4;
      const slopeFactor = Math.hypot(1, slope);
      const verticalReach = halfThickness * slopeFactor;

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * step;
        const dy = Math.abs(y - waveY);
        if (dy > verticalReach) continue;

        const perpDist = dy / slopeFactor;
        const norm = 1 - perpDist / halfThickness;
        if (norm <= 0) continue;

        const radius = Math.pow(norm, 1.1) * maxRadius;
        if (radius < 0.65) continue;

        if (norm > 0.38) {
          coreDots.push({ x, y, r: radius });
        } else {
          edgeDots.push({ x, y, r: radius });
        }
      }
    }

    if (edgeDots.length) {
      ctx.fillStyle = 'rgba(250, 250, 248, 0.48)';
      ctx.beginPath();
      for (const dot of edgeDots) {
        ctx.moveTo(dot.x + dot.r, dot.y);
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    if (coreDots.length) {
      ctx.fillStyle = '#FAFAF8';
      ctx.beginPath();
      for (const dot of coreDots) {
        ctx.moveTo(dot.x + dot.r, dot.y);
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }, []);

  // DPR-aware resize
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      const prev = sizeRef.current;
      if (prev.width === width && prev.height === height && prev.dpr === dpr) {
        return;
      }

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawFrame(timeRef.current);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [drawFrame]);

  // Pause when scrolled offscreen
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isAnimating) {
      drawFrame(timeRef.current);
      return;
    }

    let rafId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;
      timeRef.current += dt;
      drawFrame(timeRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimating, drawFrame]);

  // Listen on parent stage so hovering over the centered CTA pill also bends the wave smoothly
  useEffect(() => {
    const stage = containerRef.current?.parentElement ?? containerRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.targetX = e.clientX - rect.left;
      pointerRef.current.targetY = e.clientY - rect.top;
      pointerRef.current.targetStrength = 1;

      if (!isAnimating) {
        pointerRef.current.x = pointerRef.current.targetX;
        pointerRef.current.y = pointerRef.current.targetY;
        pointerRef.current.strength = 0.85;
        drawFrame(timeRef.current);
      }
    };

    const onLeave = () => {
      pointerRef.current.targetStrength = 0;
      if (!isAnimating) {
        pointerRef.current.strength = 0;
        drawFrame(timeRef.current);
      }
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerdown', onMove);
    stage.addEventListener('pointerleave', onLeave);

    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [drawFrame, isAnimating]);

  return (
    <div
      ref={containerRef}
      className="relative h-[220px] w-full overflow-hidden sm:h-[260px] lg:h-[300px]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive dot sine wave reacting to hover"
        role="img"
        className="block h-full w-full touch-pan-y cursor-crosshair"
      />
    </div>
  );
}
