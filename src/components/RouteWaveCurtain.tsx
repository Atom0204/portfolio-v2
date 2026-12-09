import { useEffect, useRef } from 'react';
import WebThreads from './WebThreads';

interface RouteWaveCurtainProps {
  active: boolean;
  label: string;
}

const THREAD_COLORS: [string, string] = ['#5227FF', '#FF9FFC'];

/**
 * Full-screen liquid ink-splash transition overlay:
 * 1) Organic #0F0F0F ink splash splatters across the viewport (0-480ms)
 * 2) Heading rises with interactive WebThreads woven directly beneath it
 * 3) Sweeps cleanly upward to reveal the target view
 */
export function RouteWaveCurtain({ active, label }: RouteWaveCurtainProps) {
  const splashCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = splashCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width * 0.5;
    const cy = height * 0.52;
    const maxRadius = Math.hypot(width, height) * 0.72;

    // Precomputed splash droplets flying outward from the ink burst
    const droplets = Array.from({ length: 24 }, (_, idx) => {
      const ang = (idx / 24) * Math.PI * 2 + Math.sin(idx * 3.1) * 0.22;
      const distFactor = 0.42 + ((idx * 17) % 11) * 0.065;
      const size = 10 + ((idx * 13) % 24);
      return { ang, distFactor, size };
    });

    const start = performance.now();
    const splashDuration = 480;
    let rafId = 0;

    const renderSplash = (now: number) => {
      const rawT = Math.min(1, (now - start) / splashDuration);
      // Fast explosive splash expansion
      const t = 1 - Math.pow(1 - rawT, 3);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0F0F0F';

      if (rawT >= 1) {
        ctx.fillRect(0, 0, width, height);
        return;
      }

      // Main multi-lobe organic ink splash blob
      const lobes = 96;
      ctx.beginPath();
      for (let i = 0; i <= lobes; i++) {
        const theta = (i / lobes) * Math.PI * 2;
        const finger =
          1 +
          0.26 * Math.sin(theta * 7 + 0.4) +
          0.18 * Math.cos(theta * 11 - 1.1) +
          0.11 * Math.sin(theta * 17 + 2.3);
        // Smooth out irregularities once splash fills the screen
        const irregularity = 1 + (finger - 1) * (1 - rawT * 0.85);
        const r = Math.max(8, t * maxRadius * irregularity);
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Radiating splatter droplets
      for (const drop of droplets) {
        const dropDist = t * maxRadius * drop.distFactor * 1.18;
        const dx = cx + Math.cos(drop.ang) * dropDist;
        const dy = cy + Math.sin(drop.ang) * dropDist;
        const r = drop.size * (0.4 + 0.9 * t) * (1 - rawT * 0.55);
        if (r > 0.8) {
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(renderSplash);
    };

    rafId = requestAnimationFrame(renderSplash);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="route-curtain-panel fixed inset-0 z-[100] flex flex-col justify-center overflow-hidden"
    >
      {/* Animated #0F0F0F ink splash canvas covering background */}
      <canvas
        ref={splashCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Rising Heading + WebThreads directly below */}
      <div className="route-curtain-title relative z-10 flex w-full flex-col justify-center">
        <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10">
          <p className="font-display text-[clamp(2.6rem,7.2vw,6.2rem)] font-bold tracking-[-0.045em] text-[#FAFAF8]">
            {label.toUpperCase()}
          </p>
        </div>

        <div
          style={{ width: '100%', height: 'min(600px, 56vh)', position: 'relative' }}
          className="mt-2 sm:mt-4"
        >
          <WebThreads
            colors={THREAD_COLORS}
            coreColor="#FFFFFF"
            threadCount={6}
            spread={0.18}
            lightMode={false}
            speed={0.2}
            frequency={5}
            taper={1}
            position={0.5}
            pinch={0.5}
            nodes={1}
            angle={0}
            glow={0.02}
            falloff={0.6}
            thickness={1.1}
            brightness={0.6}
            opacity={1}
            depth={0}
            pulses={0}
            mirror
            shimmer={false}
            fade={0}
            grain={0.05}
            intro
            mouseInteraction
            mouseStrength={0.5}
            pulseOnClick
            paused={false}
          />
        </div>
      </div>
    </div>
  );
}
