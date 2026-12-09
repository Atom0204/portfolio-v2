import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Play, RotateCcw } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface MotionPreset {
  id: string;
  label: string;
  bezier: [number, number, number, number];
  cssTiming: string;
  durationMs: number;
  useCase: string;
}

const MOTION_PRESETS: MotionPreset[] = [
  {
    id: 'crisp-snap',
    label: 'Crisp Snap',
    bezier: [0.22, 1, 0.36, 1],
    cssTiming: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationMs: 280,
    useCase: 'Menus, filter pills & focus shifts',
  },
  {
    id: 'damped-spring',
    label: 'Damped Spring',
    bezier: [0.18, 1.24, 0.32, 1],
    cssTiming: 'cubic-bezier(0.18, 1.24, 0.32, 1)',
    durationMs: 420,
    useCase: 'Tactile cards & drawer detents',
  },
  {
    id: 'editorial-ease',
    label: 'Editorial Glide',
    bezier: [0.32, 0.72, 0, 1],
    cssTiming: 'cubic-bezier(0.32, 0.72, 0, 1)',
    durationMs: 560,
    useCase: 'Masked typography & page reveals',
  },
];

export function ApproachSection() {
  const { principles } = PORTFOLIO_DATA;
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [stickyTop, setStickyTop] = useState<number>(96);
  const [activePresetId, setActivePresetId] = useState<string>(MOTION_PRESETS[0].id);
  const [engaged, setEngaged] = useState(false);
  const [hoverOffset, setHoverOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const activePreset =
    MOTION_PRESETS.find((preset) => preset.id === activePresetId) ?? MOTION_PRESETS[0];

  // Keep sticky top offset low enough that the entire Live Motion & Timing Lab is visible before pinning
  useEffect(() => {
    const col = stickyRef.current;
    if (!col) return;

    const updateStickyTop = () => {
      const colHeight = col.offsetHeight;
      const vh = window.innerHeight;
      setStickyTop(Math.min(96, vh - colHeight - 24));
    };

    updateStickyTop();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateStickyTop) : null;
    observer?.observe(col);
    window.addEventListener('resize', updateStickyTop);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateStickyTop);
    };
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    const ctx = gsap.context(() => {
      const blocks = root.querySelectorAll('.approach-reveal');
      blocks.forEach((block, index) => {
        gsap.fromTo(
          block,
          {
            clipPath: 'inset(0 0 100% 0)',
            y: isMobile ? 12 : 22,
          },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: isMobile ? 0.55 : 0.75,
            delay: Math.min(index * 0.06, 0.24),
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: block,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const [x1, y1, x2, y2] = activePreset.bezier;
  // Convert normalized cubic-bezier (0..1) into SVG viewBox (0..100, Y inverted)
  const p1x = x1 * 100;
  const p1y = (1 - y1) * 100;
  const p2x = x2 * 100;
  const p2y = (1 - y2) * 100;
  const svgCurvePath = `M 0 100 C ${p1x} ${p1y}, ${p2x} ${p2y}, 100 0`;

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHoverOffset({ x: nx * 18, y: ny * 12 });
  };

  return (
    <section
      id="approach"
      ref={sectionRef}
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Sticky Left Column — scrolls down until Timing Lab is fully in view before pinning */}
        <div
          ref={stickyRef}
          style={{ top: `${stickyTop}px` }}
          className="lg:col-span-5 lg:sticky lg:self-start"
        >
          <div className="approach-reveal">
            <span className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              ENGINEERING APPROACH
            </span>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-[1.02] text-[var(--color-ink)]">
              Engineering with{' '}
              <em className="font-semibold italic tracking-[-0.04em]">restraint</em> and
              measurable feedback.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--color-ink-soft)]">
              Good software feels calm under pressure. Every interaction should confirm intent
              immediately, keep layout shifts at zero, and leave clean code behind for the next
              person reading it.
            </p>
          </div>

          {/* Interactive Live Motion & Timing Lab Widget */}
          <div className="approach-reveal mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-5 shadow-[0_12px_32px_-24px_rgba(15,15,15,0.22)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
              <div>
                <span className="font-mono-label block text-[11px] font-medium text-[var(--color-muted)]">
                  LIVE MOTION &amp; TIMING LAB
                </span>
                <p className="mt-0.5 text-xs font-medium text-[var(--color-ink)]">
                  {activePreset.useCase}
                </p>
              </div>
              <span className="font-mono-label rounded-full bg-[var(--color-pill)] px-2.5 py-1 text-[11px] text-[var(--color-ink-soft)]">
                {activePreset.durationMs}ms
              </span>
            </div>

            {/* Preset Switcher Pills */}
            <div className="mt-3.5 flex flex-wrap gap-1.5" role="group" aria-label="Motion curve presets">
              {MOTION_PRESETS.map((preset) => {
                const selected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setActivePresetId(preset.id);
                      setEngaged((prev) => !prev);
                    }}
                    aria-pressed={selected}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                        : 'bg-[var(--color-pill)] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Curve Graph + Interactive Spring Sandbox */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="flex items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:col-span-5">
                <svg
                  viewBox="-12 -18 124 136"
                  className="h-24 w-24 overflow-visible"
                  role="img"
                  aria-label={`Cubic bezier curve for ${activePreset.label}`}
                >
                  {/* Baseline grid */}
                  <rect
                    x="0"
                    y="0"
                    width="100"
                    height="100"
                    fill="none"
                    stroke="rgba(15,15,15,0.12)"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="0"
                    y1="100"
                    x2="100"
                    y2="0"
                    stroke="rgba(15,15,15,0.14)"
                    strokeWidth="1"
                  />
                  {/* Control handles */}
                  <line
                    x1="0"
                    y1="100"
                    x2={p1x}
                    y2={p1y}
                    stroke="#5A5A56"
                    strokeWidth="1"
                  />
                  <line
                    x1="100"
                    y1="0"
                    x2={p2x}
                    y2={p2y}
                    stroke="#5A5A56"
                    strokeWidth="1"
                  />
                  {/* Curve path */}
                  <path
                    d={svgCurvePath}
                    fill="none"
                    stroke="#0F0F0F"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx={p1x} cy={p1y} r="3.2" fill="#FAFAF8" stroke="#0F0F0F" strokeWidth="1.5" />
                  <circle cx={p2x} cy={p2y} r="3.2" fill="#FAFAF8" stroke="#0F0F0F" strokeWidth="1.5" />
                </svg>
              </div>

              <div
                onPointerMove={handleStageMove}
                onPointerLeave={() => setHoverOffset({ x: 0, y: 0 })}
                onClick={() => setEngaged((prev) => !prev)}
                className="relative flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 sm:col-span-7 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
                    HOVER OR CLICK STAGE
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEngaged((prev) => !prev);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--color-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink)] border border-[var(--color-border)]"
                  >
                    {engaged ? (
                      <>
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Reset</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>Test curve</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Sliding Puck Track */}
                <div className="my-4 overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-paper)] p-1.5">
                  <div
                    className="w-full"
                    style={{
                      transform: prefersReducedMotion
                        ? engaged
                          ? 'translateX(calc(100% - 3rem))'
                          : 'translateX(0px)'
                        : `translate3d(${engaged ? 'calc(100% - 3rem)' : '0px'}, 0, 0) translate3d(${hoverOffset.x * 0.45}px, ${hoverOffset.y * 0.3}px, 0)`,
                      transition: prefersReducedMotion
                        ? 'none'
                        : `transform ${activePreset.durationMs}ms ${activePreset.cssTiming}`,
                    }}
                  >
                    <div className="h-7 w-12 rounded-full bg-[var(--color-ink)]" />
                  </div>
                </div>

                <code className="font-mono-label block truncate text-[10px] text-[var(--color-muted)]">
                  {activePreset.cssTiming}
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3 Engineering Principles */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {principles.map((item) => (
            <article
              key={item.id}
              className="approach-reveal group rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-6 transition-colors duration-200 hover:border-[var(--color-border-strong)] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono-label inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-pill)] text-xs font-medium text-[var(--color-ink)]">
                  {item.number}
                </span>
                <span className="font-mono-label text-[11px] text-[var(--color-muted)]">
                  PRINCIPLE // {item.number}
                </span>
              </div>

              <h3 className="font-display mt-5 text-xl font-bold text-[var(--color-ink)] sm:text-2xl">
                {item.title}
              </h3>

              <p className="mt-2.5 text-[15px] font-medium leading-relaxed text-[var(--color-ink-soft)]">
                {item.summary}
              </p>

              <p className="mt-3 border-t border-[var(--color-border)] pt-3.5 text-sm leading-relaxed text-[var(--color-muted)]">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
