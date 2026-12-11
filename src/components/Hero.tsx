import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { SingularityGridCanvas } from './SingularityGridCanvas';

interface HeroProps {
  onExploreWork: () => void;
}

export function Hero({ onExploreWork }: HeroProps) {
  const { profile } = PORTFOLIO_DATA;
  const heroRef = useRef<HTMLElement | null>(null);
  const meshScrollWrapRef = useRef<HTMLDivElement | null>(null);
  const [meshActive, setMeshActive] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Keep fixed background mesh overlapping the pixel wipe and fade it out only as #proof covers the full viewport
  useEffect(() => {
    const wrap = meshScrollWrapRef.current;
    if (!wrap) return;

    let rafId = 0;

    const updateMeshOpacity = () => {
      rafId = 0;
      const proofEl = document.getElementById('proof');
      if (!proofEl) {
        wrap.style.opacity = '1';
        wrap.style.visibility = 'visible';
        setMeshActive((prev) => (prev ? prev : true));
        return;
      }

      const rect = proofEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progressToCover = Math.min(1, Math.max(0, 1 - rect.top / vh));
      const nextOpacity =
        rect.top <= 0 ? 0 : Math.max(0, Math.min(1, 1 - Math.pow(progressToCover, 2.2)));

      wrap.style.opacity = nextOpacity.toFixed(4);
      const isVisible = nextOpacity > 0.002;
      wrap.style.visibility = isVisible ? 'visible' : 'hidden';
      setMeshActive((prev) => (prev === isVisible ? prev : isVisible));
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(updateMeshOpacity);
    };

    updateMeshOpacity();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useLayoutEffect(() => {
    const root = heroRef.current;
    if (!root || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const canvasWrap = root.querySelector<HTMLElement>('.hero-canvas-reveal');
      const revealItems = root.querySelectorAll<HTMLElement>('.hero-clip-reveal');

      if (canvasWrap) {
        gsap.fromTo(
          canvasWrap,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.8,
            ease: 'power2.out',
            force3D: true,
            clearProps: 'opacity',
          }
        );
      }

      gsap.fromTo(
        revealItems,
        {
          yPercent: 105,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          delay: 0.45,
          ease: 'power4.out',
          stagger: 0.09,
          force3D: true,
          clearProps: 'transform,opacity',
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="intro"
      ref={heroRef}
      className="relative flex min-h-[100svh] flex-col justify-start bg-transparent px-4 pt-24 pb-12 sm:px-6 sm:pt-[clamp(8.5rem,30svh,16rem)] sm:pb-16 lg:px-10 lg:pt-[clamp(10rem,34svh,21rem)] lg:pb-20"
    >
      {/* Full-viewport fixed gravitational dot-grid at 80% opacity that overlaps the wipe and fades only when #proof covers the page */}
      <div
        ref={meshScrollWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] h-[100svh] w-full"
      >
        <div className="hero-canvas-reveal h-full w-full">
          <SingularityGridCanvas active={meshActive} />
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1380px]">
        {/* Asymmetric Editorial Headline (Left) + Student Bio & CTA (Right) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <h1 className="font-display text-[clamp(2.25rem,5.4vw,4.65rem)] font-bold leading-[0.98] text-[var(--color-ink)]">
              <span className="reveal-mask">
                <span className="hero-clip-reveal block will-change-transform">
                  {profile.heroHeadlineLead}
                  <em className="font-semibold italic tracking-[-0.04em]">
                    {profile.heroHeadlineEmphasis}
                  </em>
                </span>
              </span>
              <span className="reveal-mask">
                <span className="hero-clip-reveal block will-change-transform">
                  {profile.heroHeadlineTail.trim()}
                </span>
              </span>
            </h1>
          </div>

          <div className="lg:col-span-4 lg:pb-1">
            <span className="reveal-mask mb-2.5">
              <p className="hero-clip-reveal font-mono-label text-[12px] font-medium text-[var(--color-muted)] will-change-transform">
                {profile.name} · {profile.universityLine}
              </p>
            </span>
            <span className="reveal-mask">
              <p className="hero-clip-reveal text-base leading-relaxed text-[var(--color-ink-soft)] will-change-transform">
                {profile.heroIntro}
              </p>
            </span>

            <span className="reveal-mask mt-5">
              <div className="hero-clip-reveal flex flex-wrap items-center gap-3 will-change-transform">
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
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
