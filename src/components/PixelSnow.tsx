import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface PixelSnowProps {
  color?: string;
  variant?: 'snowflake' | 'square' | 'round';
  density?: number;
  speed?: number;
  wind?: number;
  flakeSize?: number;
  pixelSize?: number;
  glow?: number;
  mouseInteraction?: boolean;
  sway?: number;
  twinkle?: number;
  accumulate?: boolean;
  depth?: number;
  brightness?: number;
  fade?: number;
  opacity?: number;
  intro?: boolean;
  lightMode?: boolean;
}

interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number; // 0.25 (far) .. 1.0 (near)
  phase: number;
  twinkleSpeed: number;
  kind: number;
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
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

// Pixel-art snowflake patterns on a 5x5 / 7x7 grid (normalized offsets in pixelSize units)
const SNOWFLAKE_PATTERNS: Array<Array<[number, number]>> = [
  // Classic 5x5 pixel cross + diagonals
  [
    [0, -2],
    [0, -1],
    [-2, 0],
    [-1, 0],
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [0, 2],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
  // 5x5 crisp star crystal
  [
    [-2, -2],
    [2, -2],
    [0, -1],
    [-1, 0],
    [0, 0],
    [1, 0],
    [0, 1],
    [-2, 2],
    [2, 2],
  ],
  // Small 3x3 pixel diamond
  [
    [0, -1],
    [-1, 0],
    [0, 0],
    [1, 0],
    [0, 1],
  ],
];

export default function PixelSnow({
  color = '#ffffff',
  variant = 'snowflake',
  density = 0.5,
  speed = 1,
  wind = 0.25,
  flakeSize = 1,
  pixelSize = 3,
  glow = 0.8,
  mouseInteraction = true,
  sway = 0.5,
  twinkle = 0.35,
  accumulate = false,
  depth = 0.6,
  brightness = 1,
  fade = 0,
  opacity = 1,
  intro = true,
  lightMode = false,
}: PixelSnowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInView, setIsInView] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    active: boolean;
  }>({ x: -999, y: -999, vx: 0, vy: 0, active: false });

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

    const rgb = hexToRgb(color);
    const pSize = Math.max(1, Math.round(pixelSize));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    const createFlake = (startFromTop: boolean): Flake => {
      const z = 1 - depth * 0.7 * Math.random();
      return {
        x: Math.random() * Math.max(1, width),
        y: startFromTop ? -Math.random() * height * 0.85 : Math.random() * Math.max(1, height),
        vx: 0,
        vy: 0,
        z,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.6 + Math.random() * 2.4,
        kind: Math.floor(Math.random() * SNOWFLAKE_PATTERNS.length),
      };
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(
        28,
        Math.min(220, Math.round(((width * height) / 7200) * density * 1.45))
      );

      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createFlake(intro && !prefersReducedMotion)
        );
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(false));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);
      if (opacity <= 0) return;

      const ptr = pointerRef.current;
      const baseFall = 44 * speed;
      const baseWind = 26 * wind;
      const swayAmp = 22 * sway;

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = lightMode ? 'multiply' : 'source-over';

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        if (!prefersReducedMotion && isInView) {
          const swayX = Math.sin(elapsed * 1.15 + f.phase) * swayAmp * f.z;
          const fallY = baseFall * (0.45 + 0.75 * f.z);

          if (mouseInteraction && ptr.active) {
            const dx = f.x - ptr.x;
            const dy = f.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            const radius = 110;
            if (dist < radius && dist > 0.5) {
              const push = (1 - dist / radius) * 260 * f.z;
              f.vx += ((dx / dist) * push + ptr.vx * 0.16) * dt;
              f.vy += ((dy / dist) * push + ptr.vy * 0.16) * dt;
            }
          }

          f.vx *= 0.94;
          f.vy *= 0.94;

          f.x += (baseWind * f.z + swayX + f.vx) * dt;
          f.y += (fallY + f.vy) * dt;

          // Wrap cleanly around arena boundaries
          if (f.y > height + 16) {
            if (accumulate) {
              f.y = height - pSize * 2;
            } else {
              f.y = -14;
              f.x = Math.random() * width;
            }
          } else if (f.y < -28) {
            f.y = height + 10;
          }

          if (f.x > width + 16) f.x = -14;
          else if (f.x < -16) f.x = width + 14;
        }

        // Quantize to crisp pixel grid
        const qx = Math.round(f.x / pSize) * pSize;
        const qy = Math.round(f.y / pSize) * pSize;

        // Soft top & bottom fade so snow blends seamlessly into #0F0F0F background
        const edgeY =
          Math.min(1, Math.max(0, qy / 48)) *
          Math.min(1, Math.max(0, (height - qy) / 64));
        const twinkleMod =
          1 - twinkle * (0.5 + 0.5 * Math.sin(elapsed * f.twinkleSpeed + f.phase));
        const alpha = Math.max(
          0,
          Math.min(
            1,
            (0.28 + 0.72 * f.z) * brightness * twinkleMod * edgeY * (1 - fade * 0.4)
          )
        );
        if (alpha <= 0.02) continue;

        const block = Math.max(1, Math.round(pSize * flakeSize * (0.65 + 0.45 * f.z)));

        // Subtle pixel glow halo behind larger foreground snowflakes
        if (glow > 0 && f.z > 0.65) {
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * glow * 0.14).toFixed(3)})`;
          const haloR = block * 3.2;
          ctx.fillRect(qx - haloR, qy - haloR, haloR * 2, haloR * 2);
        }

        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

        if (variant === 'snowflake' && f.z > 0.52) {
          const pattern = SNOWFLAKE_PATTERNS[f.kind];
          for (let p = 0; p < pattern.length; p++) {
            const [ox, oy] = pattern[p];
            ctx.fillRect(qx + ox * block, qy + oy * block, block, block);
          }
        } else if (variant === 'round') {
          ctx.beginPath();
          ctx.arc(qx, qy, block * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(qx, qy, block, block);
        }
      }

      ctx.restore();

      ptr.vx *= 0.85;
      ptr.vy *= 0.85;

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
    accumulate,
    brightness,
    color,
    density,
    depth,
    fade,
    flakeSize,
    glow,
    intro,
    isInView,
    lightMode,
    mouseInteraction,
    opacity,
    pixelSize,
    prefersReducedMotion,
    speed,
    sway,
    twinkle,
    variant,
    wind,
  ]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (!mouseInteraction) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = e.clientX - rect.left;
        const ny = e.clientY - rect.top;
        const prev = pointerRef.current;
        pointerRef.current = {
          x: nx,
          y: ny,
          vx: prev.active ? (nx - prev.x) * 30 : 0,
          vy: prev.active ? (ny - prev.y) * 30 : 0,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        pointerRef.current.vx = 0;
        pointerRef.current.vy = 0;
      }}
      className="relative h-full w-full overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
