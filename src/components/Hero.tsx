import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { HalftoneCanvas } from './HalftoneCanvas';

interface HeroProps {
  onExploreWork: () => void;
}

export function Hero({ onExploreWork }: HeroProps) {
  const { profile } = PORTFOLIO_DATA;
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = heroRef.current;
    if (!root || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const canvasWrap = root.querySelector('.hero-canvas-reveal');
      const revealItems = root.querySelectorAll('.hero-clip-reveal');

      if (canvasWrap) {
        gsap.fromTo(
          canvasWrap,
          {
            clipPath: 'inset(6% 0 0 0)',
            y: 14,
          },
          {
            clipPath: 'inset(0% 0 0 0)',
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
          }
        );
      }

      gsap.fromTo(
        revealItems,
        {
          clipPath: 'inset(0 0 100% 0)',
          y: 26,
        },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          duration: 0.85,
          delay: 0.1,
          ease: 'power4.out',
          stagger: 0.09,
          clearProps: 'clipPath,transform',
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="intro"
      ref={heroRef}
      className="relative px-4 pt-20 pb-10 sm:px-6 sm:pt-24 sm:pb-14 lg:px-10 lg:pt-24 lg:pb-16"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Top Interactive Halftone Dot-Matrix Field (flowing left to right) */}
        <div className="hero-canvas-reveal mb-8 sm:mb-10 lg:mb-12">
          <HalftoneCanvas />
        </div>

        {/* Asymmetric Editorial Headline (Left) + Student Bio & CTA (Right) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <h1 className="font-display text-[clamp(2.25rem,5.4vw,4.65rem)] font-bold leading-[0.98] text-[var(--color-ink)]">
              <span className="reveal-mask">
                <span className="hero-clip-reveal block">
                  {profile.heroHeadlineLead}
                  <em className="font-semibold italic tracking-[-0.04em]">
                    {profile.heroHeadlineEmphasis}
                  </em>
                </span>
              </span>
              <span className="reveal-mask">
                <span className="hero-clip-reveal block">
                  {profile.heroHeadlineTail.trim()}
                </span>
              </span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-1">
            <p className="hero-clip-reveal font-mono-label mb-2.5 text-[11px] font-medium text-[var(--color-muted)]">
              {profile.name} · {profile.universityLine}
            </p>
            <p className="hero-clip-reveal text-sm leading-relaxed text-[var(--color-ink-soft)] sm:text-[15px]">
              {profile.heroIntro}
            </p>

            <div className="hero-clip-reveal mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreWork}
                className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-xs font-medium text-[var(--color-paper)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{profile.primaryCta}</span>
                <ArrowDown
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
