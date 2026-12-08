import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA, type Project } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ProjectVisual } from './ProjectVisual';

gsap.registerPlugin(ScrollTrigger);

interface WorkSectionProps {
  onSelectProject: (project: Project) => void;
}

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const { projects } = PORTFOLIO_DATA;
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cardTilt, setCardTilt] = useState<{
    id: string;
    rx: number;
    ry: number;
    sx: number;
    sy: number;
  } | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    const ctx = gsap.context(() => {
      const header = root.querySelector('.work-header-reveal');
      if (header) {
        gsap.fromTo(
          header,
          { clipPath: 'inset(0 0 100% 0)', y: isMobile ? 14 : 24 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: isMobile ? 0.6 : 0.8,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: header,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      const cards = root.querySelectorAll('.work-card-reveal');
      if (cards.length) {
        gsap.fromTo(
          cards,
          { clipPath: 'inset(0 0 18% 0)', y: isMobile ? 14 : 26, opacity: 0 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.55 : 0.78,
            stagger: isMobile ? 0.05 : 0.09,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: cards[0],
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleCardPointerMove = (
    id: string,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    setCardTilt({
      id,
      rx: -ny * 4.5,
      ry: nx * 5,
      sx: nx * 36,
      sy: ny * 24,
    });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="border-t border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header */}
        <div className="work-header-reveal flex flex-col justify-between gap-6 border-b border-[var(--color-border)] pb-8 md:flex-row md:items-end">
          <div>
            <span className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              03 // SELECTED WORK
            </span>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] text-[var(--color-ink)]">
              Builds &amp;{' '}
              <em className="font-semibold italic tracking-[-0.04em]">systems</em> in
              motion.
            </h2>
          </div>

          <p className="max-w-md text-[15px] leading-relaxed text-[var(--color-ink-soft)]">
            Production internship APIs, hackathon-winning edge vision, and full-stack ML
            services. Select any card to inspect architecture notes and verified metrics.
          </p>
        </div>

        {/* 2-Column Project Card Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {projects.map((project) => {
            const isHovered = hoveredId === project.id;
            const activeTilt = cardTilt?.id === project.id ? cardTilt : null;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => {
                  setHoveredId(null);
                  setCardTilt(null);
                }}
                onPointerMove={(e) => handleCardPointerMove(project.id, e)}
                onFocus={() => setHoveredId(project.id)}
                onBlur={() => {
                  setHoveredId(null);
                  setCardTilt(null);
                }}
                style={
                  activeTilt && !prefersReducedMotion
                    ? {
                        transform: `perspective(1000px) rotateX(${activeTilt.rx.toFixed(2)}deg) rotateY(${activeTilt.ry.toFixed(2)}deg) translate3d(0, -4px, 0)`,
                      }
                    : undefined
                }
                className="work-card-reveal group relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-left transition-[border-color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[var(--color-border-strong)] hover:shadow-[0_20px_48px_-28px_rgba(15,15,15,0.22)] motion-reduce:transition-none sm:p-7"
              >
                {/* GPU-composited cursor-follow sheen overlay */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
                  style={{
                    background:
                      'radial-gradient(320px circle at 50% 35%, rgba(255,255,255,0.45), transparent 72%)',
                    transform: activeTilt
                      ? `translate3d(${activeTilt.sx.toFixed(1)}px, ${activeTilt.sy.toFixed(1)}px, 0)`
                      : 'translate3d(0, 0, 0)',
                  }}
                />
                <div>
                  {/* Card Meta Row */}
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-label rounded-full bg-[var(--color-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink)] border border-[var(--color-border)]">
                        {project.index}
                      </span>
                      <span className="font-mono-label text-[11px] text-[var(--color-muted)]">
                        {project.category}
                      </span>
                    </div>

                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[var(--color-ink)] group-hover:text-[var(--color-paper)]">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Interactive Coded SVG / Canvas Micro-Preview */}
                  <ProjectVisual kind={project.visualKind} isHovered={isHovered} />

                  {/* Title & Summary */}
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl font-bold text-[var(--color-ink)]">
                        {project.title}
                      </h3>
                      <span className="font-mono-label text-xs text-[var(--color-muted)]">
                        {project.year}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[var(--color-ink-soft)]">
                      {project.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                      {project.summary}
                    </p>
                  </div>
                </div>

                {/* Stack Tags & Drawer Cue */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[var(--color-pill)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono-label text-[11px] font-medium text-[var(--color-ink)]">
                    Inspect architecture →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
