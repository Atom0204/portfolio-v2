import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface PixelBlastProps {
  variant?: 'square' | 'circle' | 'diamond';
  pixelSize?: number;
  color?: string;
  patternScale?: number;
  patternDensity?: number;
  softness?: number;
  glow?: number;
  twinkle?: number;
  drift?: number;
  hoverEffect?: 'reveal' | 'repel' | 'glow';
  enableRipples?: boolean;
  edgeFade?: number;
  accentColor?: string;
  pixelSizeJitter?: number;
  smoothing?: number;
  speed?: number;
  driftAngle?: number;
  hoverRadius?: number;
  rippleSpeed?: number;
  rippleThickness?: number;
  rippleIntensityScale?: number;
  autoRipple?: number;
  tiltX?: number;
  tiltY?: number;
  intro?: boolean;
  lightMode?: boolean;
}

interface Ripple {
  x: number;
  y: number;
  bornAt: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [180, 151, 207];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

// Fast deterministic 2D hash for crisp pixel noise
function hash2d(ix: number, iy: number): number {
  const s = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export default function PixelBlast({
  variant = 'square',
  pixelSize = 3,
  color = '#B497CF',
  patternScale = 2,
  patternDensity = 1,
  softness = 0.6,
  glow = 0.4,
  twinkle = 0.25,
  drift = 0.2,
  hoverEffect = 'reveal',
  enableRipples = true,
  edgeFade = 0.25,
  accentColor = '#B497CF',
  pixelSizeJitter = 0,
  smoothing = 1,
  speed = 0.5,
  driftAngle = 30,
  hoverRadius = 140,
  rippleSpeed = 0.3,
  rippleThickness = 0.1,
  rippleIntensityScale = 1,
  autoRipple = 0,
  tiltX = 0,
  tiltY = 0,
  intro = true,
  lightMode = false,
}: PixelBlastProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  const pointerRef = useRef<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    strength: number;
    targetStrength: number;
  }>({
    x: -999,
    y: -999,
    targetX: -999,
    targetY: -999,
    strength: 0,
    targetStrength: 0,
  });

  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.02 }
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

    const baseRgb = hexToRgb(color);
    const accentRgb = hexToRgb(accentColor);
    const rad = (driftAngle * Math.PI) / 180;
    const dirX = Math.cos(rad);
    const dirY = Math.sin(rad);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let elapsed = intro && !prefersReducedMotion ? 0 : 3;
    let lastNow = performance.now();
    let lastAutoRipple = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!prefersReducedMotion && isInView) {
        elapsed += dt * speed * 2;
      }

      if (
        autoRipple > 0 &&
        enableRipples &&
        !prefersReducedMotion &&
        now - lastAutoRipple > autoRipple * 1000
      ) {
        lastAutoRipple = now;
        ripplesRef.current.push({
          x: width * (0.2 + Math.random() * 0.6),
          y: height * (0.2 + Math.random() * 0.6),
          bornAt: now,
        });
      }

      const ptr = pointerRef.current;
      const lerpRate = Math.min(1, 0.14 * smoothing);
      ptr.x += (ptr.targetX - ptr.x) * lerpRate;
      ptr.y += (ptr.targetY - ptr.y) * lerpRate;
      ptr.strength += (ptr.targetStrength - ptr.strength) * 0.1;

      // Prune expired ripples
      ripplesRef.current = ripplesRef.current.filter((rp) => now - rp.bornAt < 2400);

      ctx.clearRect(0, 0, width, height);

      const step = Math.max(5, pixelSize * patternScale * 1.65);
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);
      const offsetX = (width - (cols - 1) * step) * 0.5;
      const offsetY = (height - (rows - 1) * step) * 0.5;
      const introProgress =
        intro && !prefersReducedMotion ? Math.min(1, elapsed / 0.85) : 1;

      ctx.save();
      ctx.globalCompositeOperation = lightMode ? 'multiply' : 'source-over';

      const driftOffsetX = elapsed * drift * dirX * 2.2;
      const driftOffsetY = elapsed * drift * dirY * 2.2;
      const maxDiag = Math.hypot(width, height);
      const bandWidth = Math.max(24, maxDiag * rippleThickness);

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * step;
        const ny = y / height;
        const fadeY =
          edgeFade > 0
            ? Math.min(1, ny / edgeFade) * Math.min(1, (1 - ny) / edgeFade)
            : 1;
        if (fadeY <= 0.01) continue;

        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * step;
          const nx = x / width;
          const fadeX =
            edgeFade > 0
              ? Math.min(1, nx / edgeFade) * Math.min(1, (1 - nx) / edgeFade)
              : 1;
          const edgeMask = fadeX * fadeY;
          if (edgeMask <= 0.01) continue;

          // Multi-octave pixel pattern field
          const sx = c * 0.22 * patternDensity + driftOffsetX + tiltX * 0.05;
          const sy = r * 0.22 * patternDensity + driftOffsetY + tiltY * 0.05;
          const n1 = smoothNoise(sx, sy);
          const n2 = smoothNoise(sx * 2.1 + 7.3, sy * 2.1 - 4.1) * 0.45;
          const field = (n1 * 0.72 + n2 * 0.28) * 1.1;

          const thresh = 0.44 - softness * 0.18;
          let alpha = Math.max(0, Math.min(1, (field - thresh) / Math.max(0.15, softness)));

          // Subtle cell twinkle
          if (twinkle > 0) {
            const cellRand = hash2d(c * 1.7, r * 2.3);
            const tw = 0.5 + 0.5 * Math.sin(elapsed * (2 + cellRand * 3) + cellRand * 12);
            alpha *= 1 - twinkle * 0.65 * (1 - tw);
          }

          // Hover reveal / repel / glow boost
          let hoverBoost = 0;
          if (ptr.strength > 0.01) {
            const d = Math.hypot(x - ptr.x, y - ptr.y);
            if (d < hoverRadius) {
              const u = 1 - d / hoverRadius;
              const smoothU = u * u * (3 - 2 * u);
              hoverBoost = smoothU * ptr.strength;
              if (hoverEffect === 'reveal') {
                alpha = Math.min(1, alpha * 0.55 + hoverBoost * 0.92);
              } else if (hoverEffect === 'repel') {
                alpha *= 1 - hoverBoost * 0.85;
              } else {
                alpha = Math.min(1, alpha + hoverBoost * 0.7);
              }
            } else if (hoverEffect === 'reveal') {
              // Keep gentle ambient pattern visible while reserving full brilliance for hover
              alpha *= 0.42;
            }
          } else if (hoverEffect === 'reveal') {
            alpha *= 0.42;
          }

          // Click/auto ripple rings
          let rippleBoost = 0;
          if (enableRipples && ripplesRef.current.length > 0) {
            for (const rp of ripplesRef.current) {
              const age = (now - rp.bornAt) / 1000;
              const ringR = age * maxDiag * rippleSpeed * 1.4;
              const d = Math.hypot(x - rp.x, y - rp.y);
              const diff = Math.abs(d - ringR);
              if (diff < bandWidth) {
                const ringFade = Math.max(0, 1 - age / 2.2);
                const strength = (1 - diff / bandWidth) * ringFade * rippleIntensityScale;
                rippleBoost = Math.max(rippleBoost, strength);
              }
            }
            if (rippleBoost > 0.01) {
              alpha = Math.min(1, alpha + rippleBoost * 0.9);
            }
          }

          alpha *= edgeMask * introProgress;
          if (alpha <= 0.025) continue;

          const jitter =
            pixelSizeJitter > 0 ? 1 + (hash2d(c, r) - 0.5) * pixelSizeJitter : 1;
          const size = Math.max(1.5, pixelSize * jitter * (0.75 + 0.45 * alpha));

          const mix = Math.min(1, hoverBoost + rippleBoost);
          const cr = Math.round(baseRgb[0] + (accentRgb[0] - baseRgb[0]) * mix);
          const cg = Math.round(baseRgb[1] + (accentRgb[1] - baseRgb[1]) * mix);
          const cb = Math.round(baseRgb[2] + (accentRgb[2] - baseRgb[2]) * mix);

          if (glow > 0 && (alpha > 0.45 || mix > 0.25)) {
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(alpha * glow * 0.22).toFixed(3)})`;
            const halo = size * 2.2;
            ctx.fillRect(x - halo * 0.5, y - halo * 0.5, halo, halo);
          }

          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          if (variant === 'circle') {
            ctx.beginPath();
            ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (variant === 'diamond') {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.PI * 0.25);
            ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
            ctx.restore();
          } else {
            ctx.fillRect(x - size * 0.5, y - size * 0.5, size, size);
          }
        }
      }

      ctx.restore();

      if (!prefersReducedMotion && isInView) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    rafId = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    accentColor,
    autoRipple,
    color,
    drift,
    driftAngle,
    edgeFade,
    enableRipples,
    glow,
    hoverEffect,
    hoverRadius,
    intro,
    isInView,
    lightMode,
    patternDensity,
    patternScale,
    pixelSize,
    pixelSizeJitter,
    prefersReducedMotion,
    rippleIntensityScale,
    rippleSpeed,
    rippleThickness,
    smoothing,
    softness,
    speed,
    tiltX,
    tiltY,
    twinkle,
    variant,
  ]);

  // Listen on parent stage so hovering/clicking over the centered CTA pill also drives PixelBlast
  useEffect(() => {
    const stage = containerRef.current?.parentElement ?? containerRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.targetX = e.clientX - rect.left;
      pointerRef.current.targetY = e.clientY - rect.top;
      pointerRef.current.targetStrength = 1;
    };

    const onLeave = () => {
      pointerRef.current.targetStrength = 0;
    };

    const onClick = (e: MouseEvent) => {
      if (!enableRipples) return;
      const rect = canvas.getBoundingClientRect();
      ripplesRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        bornAt: performance.now(),
      });
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('click', onClick);

    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('click', onClick);
    };
  }, [enableRipples]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full cursor-crosshair" aria-hidden="true" />
    </div>
  );
}
