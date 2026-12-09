import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface WebThreadsProps {
  colors?: [string, string] | string[];
  coreColor?: string;
  threadCount?: number;
  spread?: number;
  lightMode?: boolean;
  speed?: number;
  frequency?: number;
  taper?: number;
  position?: number;
  pinch?: number;
  nodes?: number;
  angle?: number;
  glow?: number;
  falloff?: number;
  thickness?: number;
  brightness?: number;
  opacity?: number;
  depth?: number;
  pulses?: number;
  mirror?: boolean;
  shimmer?: boolean;
  fade?: number;
  grain?: number;
  intro?: boolean;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  pulseOnClick?: boolean;
  paused?: boolean;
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

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

export default function WebThreads({
  colors = ['#5227FF', '#FF9FFC'],
  coreColor = '#FFFFFF',
  threadCount = 6,
  spread = 0.18,
  lightMode = false,
  speed = 0.2,
  frequency = 5,
  taper = 1,
  position = 0.5,
  pinch = 0.5,
  nodes = 1,
  angle = 0,
  glow = 0.02,
  falloff = 0.6,
  thickness = 1.1,
  brightness = 0.6,
  opacity = 1,
  depth = 0,
  pulses = 0,
  mirror = false,
  shimmer = false,
  fade = 0,
  grain = 0.05,
  intro = false,
  mouseInteraction = true,
  mouseStrength = 0.5,
  pulseOnClick = true,
  paused = false,
}: WebThreadsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const introElapsedRef = useRef<number>(intro ? 0 : 10);
  const prefersReducedMotion = usePrefersReducedMotion();

  const colorsKey = colors.join(',');

  const pointerRef = useRef<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    active: number;
    targetActive: number;
    clickPulse: number;
  }>({
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    active: 0,
    targetActive: 0,
    clickPulse: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (grain > 0 && !grainCanvasRef.current) {
      const gCanvas = document.createElement('canvas');
      gCanvas.width = 96;
      gCanvas.height = 96;
      const gCtx = gCanvas.getContext('2d');
      if (gCtx) {
        const img = gCtx.createImageData(96, 96);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.floor(Math.random() * 255);
          img.data[i] = v;
          img.data[i + 1] = v;
          img.data[i + 2] = v;
          img.data[i + 3] = Math.round(grain * 255);
        }
        gCtx.putImageData(img, 0, 0);
        grainCanvasRef.current = gCanvas;
      }
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();

    const parsedColors = colorsKey.split(',').filter(Boolean);
    const cStart = hexToRgb(parsedColors[0] ?? '#5227FF');
    const cEnd = hexToRgb(parsedColors[parsedColors.length - 1] ?? '#FF9FFC');
    const cCore = hexToRgb(coreColor);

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
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!paused && !prefersReducedMotion) {
        simTime += dt * speed * 3.0;
        introElapsedRef.current += dt;
      }

      const ptr = pointerRef.current;
      ptr.x += (ptr.targetX - ptr.x) * 0.1;
      ptr.y += (ptr.targetY - ptr.y) * 0.1;
      ptr.active += (ptr.targetActive - ptr.active) * 0.08;
      ptr.clickPulse *= 0.92;

      ctx.clearRect(0, 0, width, height);
      if (opacity <= 0) return;

      ctx.save();
      ctx.globalAlpha = opacity;

      if (angle !== 0) {
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.translate(-width * 0.5, -height * 0.5);
      }

      ctx.globalCompositeOperation = lightMode ? 'multiply' : 'lighter';

      const count = Math.max(1, Math.min(24, threadCount));
      const segments = Math.max(110, Math.min(220, Math.floor(width / 6)));
      const introProgress =
        intro && !prefersReducedMotion ? Math.min(1, introElapsedRef.current / 2.35) : 1;
      const introEased = 1 - Math.pow(1 - introProgress, 3);
      const centerY = height * position;
      // Wide vertical reach so strands flare far apart toward left/right edges while pinching at center
      const flareScale = height * spread * 2.45;

      for (let tIdx = 0; tIdx < count; tIdx++) {
        const normIdx = count === 1 ? 0.5 : tIdx / (count - 1);
        const centeredIdx = normIdx - 0.5;
        const rgb = lerpRgb(cStart, cEnd, normIdx);
        const phaseOffset = tIdx * 1.18;
        const depthScale = 1 - depth * 0.35 * Math.abs(centeredIdx);
        const shimmerBoost = shimmer
          ? 0.85 + 0.15 * Math.sin(simTime * 5 + tIdx * 1.4)
          : 1;

        // Distinct per-strand wave frequency & flare multiplier so strands separate widely
        const strandFreq = frequency * (0.38 + normIdx * 0.34);
        const strandAmp = 0.65 + (tIdx % 3) * 0.24;

        const points: Array<{ x: number; y: number }> = [];

        for (let s = 0; s <= segments; s++) {
          const u = s / segments;
          if (u > introEased) break;

          const x = u * width;

          // Distance from the pinch waist (0 at center pinch -> 1 at left/right edges)
          const distFromPinch = Math.min(1, Math.abs(u - pinch) * (1.2 + nodes * 0.8));
          const pinchEnvelope = Math.pow(distFromPinch, 0.92 + taper * 0.22);

          // Left-to-right traveling wave (- simTime)
          const mirrorSign = mirror && u < pinch ? -1 : 1;
          const wave =
            Math.sin(u * Math.PI * strandFreq - simTime + phaseOffset) * 0.72 +
            Math.cos(u * Math.PI * (strandFreq * 0.55) - simTime * 0.75 + tIdx * 1.9) *
              0.28;

          // Wide vertical fan-out between threads as they leave the central pinch
          const laneFan = centeredIdx * flareScale * 0.95 * pinchEnvelope * mirrorSign;
          let y =
            centerY +
            (wave * flareScale * strandAmp * pinchEnvelope * depthScale + laneFan);

          if (pulses > 0 || ptr.clickPulse > 0.01) {
            const pulseMag = pulses * 0.35 + ptr.clickPulse * 30;
            y += Math.sin(u * Math.PI * 8 - simTime * 4 + tIdx) * pulseMag * pinchEnvelope;
          }

          if (mouseInteraction && ptr.active > 0.01) {
            const dx = u - ptr.x;
            const influence = Math.exp(-(dx * dx) / 0.038);
            const deltaY = (ptr.y - position) * height;
            y += deltaY * influence * mouseStrength * 0.45 * ptr.active;
          }

          if (fade > 0) {
            y = centerY + (y - centerY) * (1 - fade * 0.5);
          }

          points.push({ x, y });
        }

        if (points.length < 2) continue;

        const buildPath = () => {
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length - 1; i++) {
            const xc = (points[i].x + points[i + 1].x) * 0.5;
            const yc = (points[i].y + points[i + 1].y) * 0.5;
            ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
          }
          const last = points[points.length - 1];
          ctx.lineTo(last.x, last.y);
        };

        // Soft outer colored aura
        const auraAlpha = Math.min(1, brightness * (0.3 + glow * 3.8) * shimmerBoost);
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${auraAlpha})`;
        ctx.lineWidth = thickness * (4.2 + falloff * 3.5);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        buildPath();
        ctx.stroke();

        // Main colored strand
        const midAlpha = Math.min(1, brightness * 0.95 * shimmerBoost);
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${midAlpha})`;
        ctx.lineWidth = thickness * 1.55;
        buildPath();
        ctx.stroke();

        // Luminous white core spine
        const coreAlpha = Math.min(1, brightness * 0.92 * shimmerBoost);
        ctx.strokeStyle = `rgba(${cCore[0]}, ${cCore[1]}, ${cCore[2]}, ${coreAlpha})`;
        ctx.lineWidth = Math.max(0.65, thickness * 0.7);
        buildPath();
        ctx.stroke();
      }

      ctx.restore();

      if (grainCanvasRef.current && grain > 0) {
        const pattern = ctx.createPattern(grainCanvasRef.current, 'repeat');
        if (pattern) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-atop';
          ctx.globalAlpha = 0.45;
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
        }
      }

      if (!paused && !prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    rafId = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    angle,
    brightness,
    colorsKey,
    coreColor,
    depth,
    fade,
    falloff,
    frequency,
    glow,
    grain,
    intro,
    lightMode,
    mirror,
    mouseInteraction,
    mouseStrength,
    nodes,
    opacity,
    paused,
    pinch,
    position,
    prefersReducedMotion,
    pulseOnClick,
    pulses,
    shimmer,
    speed,
    spread,
    taper,
    thickness,
    threadCount,
  ]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (!mouseInteraction) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.targetX = (e.clientX - rect.left) / rect.width;
        pointerRef.current.targetY = (e.clientY - rect.top) / rect.height;
        pointerRef.current.targetActive = 1;
      }}
      onPointerLeave={() => {
        pointerRef.current.targetActive = 0;
      }}
      onClick={() => {
        if (pulseOnClick) {
          pointerRef.current.clickPulse = 1;
        }
      }}
      className="relative h-full w-full overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
