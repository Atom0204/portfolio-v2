import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA, type Project } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ProjectVisual } from './ProjectVisual';

gsap.registerPlugin(ScrollTrigger);

interface WorkSectionProps {
  onSelectProject: (project: Project) => void;
  onSeeAllProjects?: () => void;
  onHireMe?: () => void;
}

export function WorkSection({
  onSelectProject,
  onSeeAllProjects,
  onHireMe,
}: WorkSectionProps) {
  const featuredProjects = PORTFOLIO_DATA.projects.slice(0, 3);
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cursorBadge, setCursorBadge] = useState<{
    id: string;
    x: number;
    y: number;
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
          { clipPath: 'inset(0 0 16% 0)', y: isMobile ? 14 : 26, opacity: 0 },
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

  // Varying editorial visual heights across the 3 featured columns (tall -> medium -> compact)
  const heightClasses = [
    'h-[260px] sm:h-[320px] md:h-[340px] lg:h-[400px]',
    'h-[240px] sm:h-[280px] md:h-[285px] lg:h-[320px]',
    'h-[220px] sm:h-[240px] md:h-[220px] lg:h-[245px]',
  ];

  const handleVisualMove = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorBadge({
      id,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative z-20 border-t border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Section Header matching editorial reference */}
        <div className="work-header-reveal flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-start">
          <span className="font-mono-label text-[11px] font-medium tracking-[0.14em] text-[var(--color-muted)]">
            OUR WORK
          </span>

          <h2 className="font-display max-w-xl text-left text-[clamp(2rem,3.8vw,3.3rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[var(--color-ink)] md:text-right">
            Selected work and ongoing builds
          </h2>
        </div>

        {/* 3-Column Open Asymmetric Gallery */}
        <div className="mt-6 grid grid-cols-1 items-start gap-8 md:grid-cols-3 lg:gap-9">
          {featuredProjects.map((project, idx) => {
            const isHovered = hoveredId === project.id;
            const badgePos = cursorBadge?.id === project.id ? cursorBadge : null;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => {
                  setHoveredId(null);
                  setCursorBadge(null);
                }}
                onFocus={() => setHoveredId(project.id)}
                onBlur={() => {
                  setHoveredId(null);
                  setCursorBadge(null);
                }}
                className="work-card-reveal group flex w-full cursor-pointer flex-col text-left focus-visible:outline-offset-4"
              >
                {/* Visual Frame with Cursor-Following "View project" Pill */}
                <div
                  onPointerMove={(e) => handleVisualMove(project.id, e)}
                  className={`relative w-full overflow-hidden rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 motion-reduce:transition-none ${heightClasses[idx] ?? 'h-[260px]'}`}
                >
                  <ProjectVisual
                    kind={project.visualKind}
                    isHovered={isHovered}
                    className="h-full"
                  />

                  {/* Rounded Pill Badge: "View project" */}
                  <span
                    aria-hidden="true"
                    style={
                      badgePos && !prefersReducedMotion
                        ? {
                            left: 0,
                            top: 0,
                            transform: `translate3d(${Math.max(12, badgePos.x - 54)}px, ${Math.max(12, badgePos.y - 18)}px, 0)`,
                          }
                        : undefined
                    }
                    className={`pointer-events-none absolute rounded-full border border-[var(--color-border)] bg-[#FAFAF8] px-4 py-1.5 text-xs font-medium text-[#0F0F0F] shadow-[0_10px_28px_rgba(15,15,15,0.18)] transition-opacity duration-200 ${
                      badgePos ? '' : 'right-4 bottom-4'
                    } ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                  >
                    View project
                  </span>
                </div>

                {/* Clean Editorial Title + Summary below */}
                <h3 className="font-display mt-5 text-xl font-medium tracking-[-0.02em] text-[var(--color-ink)] sm:text-2xl">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                  {project.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Centered Action Pills: "See all projects" + "Hire me" */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-3 sm:mt-16">
          {onSeeAllProjects ? (
            <button
              type="button"
              onClick={onSeeAllProjects}
              className="cursor-pointer rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-[var(--color-paper)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#2E2E2B] active:translate-y-0"
            >
              See all projects
            </button>
          ) : (
            <a
              href="?view=projects"
              className="rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-[var(--color-paper)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#2E2E2B]"
            >
              See all projects
            </a>
          )}

          {onHireMe ? (
            <button
              type="button"
              onClick={onHireMe}
              className="cursor-pointer rounded-full border border-[var(--color-ink)] bg-transparent px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition-colors duration-200 hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]"
            >
              Hire me
            </button>
          ) : (
            <a
              href="#contact"
              className="rounded-full border border-[var(--color-ink)] bg-transparent px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition-colors duration-200 hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]"
            >
              Hire me
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
