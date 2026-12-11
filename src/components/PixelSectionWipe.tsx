import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface PixelSectionWipeProps {
  fromColor: string;
  toColor: string;
  tileColor: string;
  reverse?: boolean;
}

const COLS = 44;
const ROWS = 8;

/**
 * Crisp scroll-scrubbed pixel-skyline transition positioned right under the Hero
 * (and exiting the dark band): animates solid ink square scale only (no muddy gray fade).
 */
export function PixelSectionWipe({
  fromColor,
  toColor,
  tileColor,
  reverse = false,
}: PixelSectionWipeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const tiles = useMemo(() => {
    const items: { id: number; row: number; col: number; delayRatio: number }[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const colWave = Math.abs(Math.sin((c + 1) * 0.42) * 0.45 + Math.cos((c + 3) * 1.15) * 0.35);
        const cellJitter = (Math.abs(Math.sin((r + 1) * 78.233 + (c + 1) * 37.719)) % 1) * 0.25;
        const verticalProgress = reverse ? r / (ROWS - 1) : (ROWS - 1 - r) / (ROWS - 1);
        const delayRatio = verticalProgress * 0.62 + colWave * 0.28 + cellJitter;

        items.push({
          id: r * COLS + c,
          row: r,
          col: c,
          delayRatio,
        });
      }
    }
    return items;
  }, [reverse]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const cells = root.querySelectorAll<HTMLElement>('.pixel-wipe-cell');
      if (!cells.length) return;

      gsap.fromTo(
        cells,
        {
          scale: reverse ? 1.04 : 0,
        },
        {
          scale: reverse ? 0 : 1.04,
          ease: 'none',
          stagger: (index) => tiles[index]?.delayRatio ?? 0,
          scrollTrigger: {
            trigger: root,
            start: 'top 95%',
            end: 'bottom 25%',
            scrub: 0.3,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, reverse, tiles]);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="relative z-20 h-12 w-full"
        style={{ background: `linear-gradient(to bottom, ${fromColor}, ${toColor})` }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none relative z-20 h-44 w-full overflow-hidden sm:h-60 lg:h-72"
      style={{
        backgroundColor: fromColor,
      }}
    >
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        }}
      >
        {tiles.map((tile) => (
          <span
            key={tile.id}
            className="pixel-wipe-cell block h-full w-full will-change-transform"
            style={{
              backgroundColor: tileColor,
              transformOrigin: 'center center',
              transform: reverse ? 'scale(1.04)' : 'scale(0)',
            }}
          />
        ))}
      </div>
      {!reverse && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1"
          style={{ backgroundColor: toColor }}
        />
      )}
    </div>
  );
}
