import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface PointerState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  strength: number;
  targetStrength: number;
}

interface HalftoneCanvasProps {
  onIntroComplete?: () => void;
}

export function HalftoneCanvas({ onIntroComplete }: HalftoneCanvasProps = {}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [userPaused, setUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const introCompletedRef = useRef(false);
  const onIntroCompleteRef = useRef(onIntroComplete);
  onIntroCompleteRef.current = onIntroComplete;

  const isAnimating = !prefersReducedMotion && !userPaused && isInView;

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

  const drawFrame = useCallback(
    (time: number) => {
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

      ctx.fillStyle = '#FAFAF8';
      ctx.fillRect(0, 0, width, height);

      const step = width < 640 ? 13 : 16;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const offsetX = (width - (cols - 1) * step) * 0.5;
      const offsetY = (height - (rows - 1) * step) * 0.5;
      const maxRadius = step * 0.44;
      const influenceRadius = Math.min(width, height) * 0.45;

      // Left-to-right organic dot reveal on initial page load (~2.15s), then 1.0 steady state
      const introT = prefersReducedMotion ? 1 : Math.min(1, time / 2.15);
      const introFront = (1 - Math.pow(1 - introT, 3)) * 1.24;

      // Reveal content below 1s earlier (at ~1.15s instead of 2.15s)
      if ((prefersReducedMotion || time >= 1.15) && !introCompletedRef.current) {
        introCompletedRef.current = true;
        onIntroCompleteRef.current?.();
      }

      // Precompute column-invariant values once per frame (cuts trig/pow work ~20x)
      const colData = new Float32Array(cols * 3);
      for (let c = 0; c < cols; c++) {
        const baseX = offsetX + c * step;
        const nx = baseX / width;
        let colReveal = 1;
        if (introT < 1) {
          const u = Math.max(0, Math.min(1, (introFront - nx) / 0.24));
          colReveal = u * u * (3 - 2 * u);
        }
        const edgeX = Math.sin(Math.min(1, Math.max(0, nx)) * Math.PI);
        const edgeFade = 0.28 + 0.72 * Math.pow(edgeX, 0.35);
        colData[c * 3] = baseX;
        colData[c * 3 + 1] = colReveal;
        colData[c * 3 + 2] = edgeFade;
      }

      ctx.fillStyle = '#0F0F0F';
      ctx.beginPath();

      for (let r = 0; r < rows; r++) {
        const baseY = offsetY + r * step;
        const ny = baseY / height;

        for (let c = 0; c < cols; c++) {
          const baseX = colData[c * 3];
          const colReveal = colData[c * 3 + 1];
          if (colReveal <= 0.01) continue;

          const nx = baseX / width;
          const edgeFade = colData[c * 3 + 2];

          // Traveling left-to-right vertical/curved halftone columns matching the reference
          const bend =
            Math.sin(ny * 4.2 + nx * 2.0 - time * 0.55) * 0.42 +
            Math.cos(ny * 2.6 - time * 0.35) * 0.22;
          const primaryBands = Math.sin((nx * 5.6 + bend) * Math.PI * 2 - time * 1.45);
          const secondaryFlow = Math.sin((nx * 2.8 - ny * 1.4) * Math.PI * 2 - time * 0.85) * 0.28;

          // Shape sharper bright/dark contrast between columns and tiny pinpoints
          let energy = primaryBands * 0.82 + secondaryFlow;

          // Pointer ripple modulation
          let drawX = baseX;
          let drawY = baseY;
          if (ptr.strength > 0.01) {
            const dx = baseX - ptr.x;
            const dy = baseY - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < influenceRadius && dist > 0.001) {
              const falloff = 1 - dist / influenceRadius;
              const smoothFalloff = falloff * falloff * (3 - 2 * falloff);
              const ripple = Math.sin(dist * 0.06 - time * 4.2) * smoothFalloff;
              energy += (ripple * 0.55 + smoothFalloff * 0.65) * ptr.strength;
              const push = smoothFalloff * 6 * ptr.strength;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
            }
          }

          const raw = Math.max(0, Math.min(1, (energy + 0.85) / 1.7));
          const curved = Math.pow(raw, 1.35) * edgeFade;
          const radius = Math.max(0.55, curved * maxRadius) * colReveal;

          if (radius > 0.15) {
            ctx.moveTo(drawX + radius, drawY);
            ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          }
        }
      }

      ctx.fill();
    },
    [prefersReducedMotion]
  );

  // Handle DPR-aware canvas resize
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

  // Pause animation automatically when scrolled out of viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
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

  const updatePointerFromEvent = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current.targetX = clientX - rect.left;
    pointerRef.current.targetY = clientY - rect.top;
    pointerRef.current.targetStrength = 1;

    if (!isAnimating) {
      pointerRef.current.x = pointerRef.current.targetX;
      pointerRef.current.y = pointerRef.current.targetY;
      pointerRef.current.strength = 0.65;
      drawFrame(timeRef.current);
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetStrength = 0;
    if (!isAnimating) {
      pointerRef.current.strength = 0;
      drawFrame(timeRef.current);
    }
  };

  return (
    <div
      ref={containerRef}
      className="group relative h-[210px] w-full overflow-hidden bg-[var(--color-paper)] sm:h-[290px] lg:h-[340px]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive halftone wave matrix flowing left to right"
        role="img"
        onPointerMove={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
        onPointerLeave={handlePointerLeave}
        className="block h-full w-full touch-pan-y cursor-crosshair"
      />

      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={() => {
            if (!introCompletedRef.current) {
              introCompletedRef.current = true;
              onIntroCompleteRef.current?.();
            }
            setUserPaused((p) => !p);
          }}
          aria-pressed={userPaused}
          aria-label={userPaused ? 'Play halftone wave animation' : 'Pause halftone wave animation'}
          className="absolute right-2 bottom-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[rgba(250,250,248,0.86)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-muted)] opacity-0 backdrop-blur-sm transition-opacity duration-200 hover:text-[var(--color-ink)] group-hover:opacity-100 focus-visible:opacity-100"
        >
          {userPaused ? (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
