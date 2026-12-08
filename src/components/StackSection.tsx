import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA, type StackCategory } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function StackSection() {
  const { stackCategories, stackItems, marqueeRows } = PORTFOLIO_DATA;
  const [activeCategory, setActiveCategory] = useState<StackCategory>('All');
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const filteredItems =
    activeCategory === 'All'
      ? stackItems
      : stackItems.filter((item) => item.category === activeCategory);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const header = root.querySelector('.stack-reveal');
      if (header) {
        gsap.fromTo(
          header,
          { clipPath: 'inset(0 0 100% 0)', y: 20 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: 0.75,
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
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Tactile card entrance + ScrollTrigger refresh when switching stack filter categories
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) {
      return () => cancelAnimationFrame(rafId);
    }

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll('.stack-card');
      gsap.fromTo(
        cards,
        { y: 12, clipPath: 'inset(0 0 24% 0)' },
        {
          y: 0,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.36,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'transform,clipPath',
        }
      );
    }, gridRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [activeCategory, prefersReducedMotion]);

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Header + Filter Controls */}
        <div className="stack-reveal flex flex-col justify-between gap-6 border-b border-[var(--color-border)] pb-8 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              04 // TECH STACK
            </span>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.02] text-[var(--color-ink)]">
              Tools I reach for to{' '}
              <em className="font-semibold italic tracking-[-0.04em]">ship &amp; verify</em>.
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter stack by category"
          >
            {stackCategories.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={selected}
                  className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                      : 'border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filterable Tech Stack Matrix */}
        <div
          ref={gridRef}
          className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredItems.map((item) => (
            <div
              key={item.name}
              className="stack-card flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] p-5 transition-colors duration-200 hover:border-[var(--color-border-strong)]"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[var(--color-ink)]">
                  {item.name}
                </h3>
                <span className="font-mono-label rounded-full bg-[var(--color-pill)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--color-muted)]">
                  {item.category.split(' ')[0].toUpperCase()}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-soft)]">
                {item.context}
              </p>
            </div>
          ))}
        </div>

        {/* Kinetic Dual-Track Velocity Marquee (pauses on hover, static under reduced-motion) */}
        <div className="marquee-wrapper mt-12 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] py-5">
          <div className="mb-3 flex items-center justify-between px-5">
            <span className="font-mono-label text-[11px] text-[var(--color-muted)]">
              CORE TOOLKIT // HOVER TO PAUSE
            </span>
            <span className="font-mono-label text-[11px] text-[var(--color-muted)]">
              {marqueeRows.top.length + marqueeRows.bottom.length} CORE ITEMS
            </span>
          </div>

          {prefersReducedMotion ? (
            <div className="flex flex-wrap gap-2 px-5">
              {[...marqueeRows.top, ...marqueeRows.bottom].map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink)]"
                >
                  {label}
                </span>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Top Track */}
              <div className="marquee-track-left flex items-center gap-2.5">
                {[...marqueeRows.top, ...marqueeRows.top].map((label, idx) => (
                  <span
                    key={`top-${label}-${idx}`}
                    aria-hidden={idx >= marqueeRows.top.length}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-xs font-medium text-[var(--color-ink)]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-ink)]" />
                    {label}
                  </span>
                ))}
              </div>

              {/* Bottom Track */}
              <div className="marquee-track-right flex items-center gap-2.5">
                {[...marqueeRows.bottom, ...marqueeRows.bottom].map((label, idx) => (
                  <span
                    key={`bot-${label}-${idx}`}
                    aria-hidden={idx >= marqueeRows.bottom.length}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-pill)] px-4 py-1.5 text-xs font-medium text-[var(--color-ink-soft)]"
                  >
                    <span className="font-mono-label text-[10px] text-[var(--color-muted)]">
                      //
                    </span>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
