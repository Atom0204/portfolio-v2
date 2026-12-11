import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  PORTFOLIO_DATA,
  type StackCategory,
  type TechBallItem,
} from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { TechLogoIcon } from './TechLogoIcon';

gsap.registerPlugin(ScrollTrigger);

interface BallBody {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  mass: number;
  angle: number;
  av: number;
}

type PhysicsMode = 'gravity' | 'float';

export function StackSection() {
  const { stackCategories, techBalls, marqueeRows } = PORTFOLIO_DATA;
  const [activeCategory, setActiveCategory] = useState<StackCategory>('All');
  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>('gravity');
  const [activeBall, setActiveBall] = useState<TechBallItem | null>(techBalls[0]);
  const [isInView, setIsInView] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const ballElRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bodiesRef = useRef<BallBody[]>([]);
  const lastBallsKeyRef = useRef<string>('');
  const arenaSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    active: boolean;
  }>({ x: -999, y: -999, vx: 0, vy: 0, active: false });

  const prefersReducedMotion = usePrefersReducedMotion();

  const filteredBalls = useMemo(
    () =>
      activeCategory === 'All'
        ? techBalls
        : techBalls.filter((item) => item.category === activeCategory),
    [activeCategory, techBalls]
  );

  // Header entrance reveal + ScrollTrigger refresh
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

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeCategory]);

  // Pause simulation offscreen
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(arena);
    return () => observer.disconnect();
  }, []);

  const computeRadius = useCallback(
    (item: TechBallItem, width: number, count: number) => {
      const base =
        width < 520
          ? count > 12
            ? 27
            : 32
          : width < 900
            ? count > 12
              ? 34
              : 38
            : count > 12
              ? 40
              : 44;
      return Math.round(base * item.sizeWeight);
    },
    []
  );

  const syncDomTransforms = useCallback(() => {
    for (const body of bodiesRef.current) {
      const el = ballElRefs.current[body.id];
      if (!el) continue;
      const d = body.r * 2;
      el.style.width = `${d}px`;
      el.style.height = `${d}px`;
      el.style.transform = `translate3d(${(body.x - body.r).toFixed(2)}px, ${(body.y - body.r).toFixed(2)}px, 0) rotate(${body.angle.toFixed(1)}deg)`;
    }
  }, []);

  const initializeBodies = useCallback(
    (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      const pad = 10;
      const count = filteredBalls.length;
      const cols = Math.max(3, Math.floor((width - pad * 2) / 96));

      bodiesRef.current = filteredBalls.map((item, idx) => {
        const r = computeRadius(item, width, count);
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const spacingX = (width - pad * 2) / cols;
        const rawX = pad + spacingX * (col + 0.5) + ((idx % 3) - 1) * 10;
        const rawY = pad + r + row * (r * 2.15) + (col % 2) * 12;

        return {
          id: item.id,
          x: Math.max(r + pad, Math.min(width - r - pad, rawX)),
          y: Math.max(r + pad, Math.min(height - r - pad, rawY)),
          vx: (((idx * 37) % 11) - 5) * 24,
          vy: ((idx % 4) - 1) * 18,
          r,
          mass: r * r,
          angle: ((idx * 19) % 24) - 12,
          av: 0,
        };
      });

      syncDomTransforms();
    },
    [computeRadius, filteredBalls, syncDomTransforms]
  );

  const shakeBalls = useCallback(() => {
    const bodies = bodiesRef.current;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      b.vy -= 260 + ((i * 53) % 180);
      b.vx += (((i * 71) % 19) - 9) * 32;
      b.av += (((i * 29) % 15) - 7) * 18;
    }
  }, []);

  // Measure arena + keep balls strictly bounded on resize or category switch
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena || prefersReducedMotion) return;

    const currentKey = filteredBalls.map((b) => b.id).join(',');

    const updateBounds = () => {
      const rect = arena.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const prev = arenaSizeRef.current;

      if (prev.width === 0 || lastBallsKeyRef.current !== currentKey) {
        arenaSizeRef.current = { width, height };
        lastBallsKeyRef.current = currentKey;
        initializeBodies(width, height);
        return;
      }

      if (prev.width === width && prev.height === height) return;
      arenaSizeRef.current = { width, height };

      const pad = 10;
      const count = filteredBalls.length;
      bodiesRef.current.forEach((b, idx) => {
        const item = filteredBalls[idx];
        if (item) {
          b.r = computeRadius(item, width, count);
          b.mass = b.r * b.r;
        }
        b.x = Math.max(b.r + pad, Math.min(width - b.r - pad, b.x));
        b.y = Math.max(b.r + pad, Math.min(height - b.r - pad, b.y));
      });
      syncDomTransforms();
    };

    updateBounds();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateBounds) : null;
    observer?.observe(arena);
    return () => observer?.disconnect();
  }, [computeRadius, filteredBalls, initializeBodies, prefersReducedMotion, syncDomTransforms]);

  // 2D rigid-body physics loop (gravity/float, pointer impulse, circle-circle collision, strict wall containment)
  useEffect(() => {
    if (prefersReducedMotion || !isInView) return;

    let rafId = 0;
    let lastTime = performance.now();

    const stepPhysics = (now: number) => {
      const rawDt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { width, height } = arenaSizeRef.current;
      const bodies = bodiesRef.current;
      if (width <= 0 || height <= 0 || bodies.length === 0) {
        rafId = requestAnimationFrame(stepPhysics);
        return;
      }

      const subSteps = 2;
      const dt = rawDt / subSteps;
      const pad = 8;
      const gravity = physicsMode === 'gravity' ? 540 : 0;
      const restitution = 0.74;
      const wallRestitution = 0.68;
      const airDamping = physicsMode === 'gravity' ? 0.994 : 0.988;
      const ptr = pointerRef.current;

      for (let s = 0; s < subSteps; s++) {
        // 1. Forces & Pointer Hover Repulsion/Impulse
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          b.vy += gravity * dt;

          if (physicsMode === 'float') {
            // Soft centering drift so balls roam smoothly inside the arena
            b.vx += (width * 0.5 - b.x) * 0.25 * dt;
            b.vy += (height * 0.5 - b.y) * 0.25 * dt;
            b.vx += Math.sin(now * 0.0012 + i * 1.7) * 18 * dt;
            b.vy += Math.cos(now * 0.001 + i * 2.3) * 18 * dt;
          }

          if (ptr.active) {
            const dx = b.x - ptr.x;
            const dy = b.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            const influence = b.r + 54;
            if (dist < influence) {
              const nx = dist > 0.001 ? dx / dist : Math.cos(i);
              const ny = dist > 0.001 ? dy / dist : Math.sin(i);
              const falloff = 1 - dist / influence;
              const push = (1200 * falloff + 240) * dt;
              b.vx += nx * push + ptr.vx * 0.14 * falloff;
              b.vy += ny * push + ptr.vy * 0.14 * falloff - (physicsMode === 'gravity' ? 280 * falloff * dt : 0);
              b.av += (ptr.vx * ny - ptr.vy * nx) * 0.05 * falloff;
            }
          }

          // Clamp max speed to keep motion crisp and stable
          const maxSpeed = 880;
          const speed = Math.hypot(b.vx, b.vy);
          if (speed > maxSpeed) {
            const scale = maxSpeed / speed;
            b.vx *= scale;
            b.vy *= scale;
          }

          b.vx *= airDamping;
          b.vy *= airDamping;
          b.av *= 0.975;

          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle = Math.max(-28, Math.min(28, b.angle + b.av * dt));
          b.angle *= 0.985;
        }

        // 2. Circle-to-Circle Elastic Collisions (2 passes for crisp stacking)
        for (let iter = 0; iter < 2; iter++) {
          for (let i = 0; i < bodies.length; i++) {
            const a = bodies[i];
            for (let j = i + 1; j < bodies.length; j++) {
              const b = bodies[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minDist = a.r + b.r + 2;
              const distSq = dx * dx + dy * dy;

              if (distSq >= minDist * minDist) continue;

              const dist = Math.sqrt(distSq) || 0.001;
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = minDist - dist;

              const invMassA = 1 / a.mass;
              const invMassB = 1 / b.mass;
              const invMassSum = invMassA + invMassB;

              // Separate overlapping circles proportionally to inverse mass
              a.x -= nx * overlap * (invMassA / invMassSum);
              a.y -= ny * overlap * (invMassA / invMassSum);
              b.x += nx * overlap * (invMassB / invMassSum);
              b.y += ny * overlap * (invMassB / invMassSum);

              // Relative velocity along collision normal
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const jImpulse = (-(1 + restitution) * velAlongNormal) / invMassSum;
                a.vx -= jImpulse * invMassA * nx;
                a.vy -= jImpulse * invMassA * ny;
                b.vx += jImpulse * invMassB * nx;
                b.vy += jImpulse * invMassB * ny;

                // Tangential spin transfer on glance collisions
                const tangent = -rvx * ny + rvy * nx;
                a.av -= tangent * 0.035;
                b.av += tangent * 0.035;
              }
            }
          }

          // 3. Strict Arena Wall Containment (never escapes section bounds)
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            const minX = b.r + pad;
            const maxX = width - b.r - pad;
            const minY = b.r + pad;
            const maxY = height - b.r - pad;

            if (b.x < minX) {
              b.x = minX;
              if (b.vx < 0) b.vx = -b.vx * wallRestitution;
            } else if (b.x > maxX) {
              b.x = maxX;
              if (b.vx > 0) b.vx = -b.vx * wallRestitution;
            }

            if (b.y < minY) {
              b.y = minY;
              if (b.vy < 0) b.vy = -b.vy * wallRestitution;
            } else if (b.y > maxY) {
              b.y = maxY;
              if (b.vy > 0) {
                b.vy = Math.abs(b.vy) < 28 ? 0 : -b.vy * 0.56;
                b.vx *= 0.96;
                b.av += b.vx * 0.04;
              }
            }
          }
        }
      }

      // Decay pointer velocity when idle
      ptr.vx *= 0.8;
      ptr.vy *= 0.8;

      syncDomTransforms();
      rafId = requestAnimationFrame(stepPhysics);
    };

    rafId = requestAnimationFrame(stepPhysics);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, physicsMode, prefersReducedMotion, syncDomTransforms]);

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    const prev = pointerRef.current;
    pointerRef.current = {
      x: nx,
      y: ny,
      vx: prev.active ? (nx - prev.x) * 38 : 0,
      vy: prev.active ? (ny - prev.y) * 38 : 0,
      active: true,
    };
  };

  const handleArenaPointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
  };

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="relative z-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Header + Category Filter Controls */}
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
                  onClick={() => {
                    setActiveCategory(category);
                    const nextFirst =
                      category === 'All'
                        ? techBalls[0]
                        : techBalls.find((b) => b.category === category) ?? techBalls[0];
                    setActiveBall(nextFirst);
                  }}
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

        {/* Seamless Physics Tech Ball Stage — blended directly into section surface */}
        <div className="mt-6">
          {/* Subtle Inline Readout + Physics Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {activeBall && (
                <>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-paper)]">
                    <TechLogoIcon logo={activeBall.logo} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--color-ink)]">
                      {activeBall.name}{' '}
                      <span className="font-mono-label font-normal text-[var(--color-muted)]">
                        · {activeBall.category}
                      </span>
                    </p>
                    <p className="truncate text-[11px] text-[var(--color-ink-soft)]">
                      {activeBall.context}
                    </p>
                  </div>
                </>
              )}
            </div>

            {!prefersReducedMotion && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPhysicsMode((m) => (m === 'gravity' ? 'float' : 'gravity'))
                  }
                  aria-pressed={physicsMode === 'float'}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-pill)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-border-strong)]"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{physicsMode === 'gravity' ? 'Zero-G Float' : 'Gravity Tray'}</span>
                </button>

                <button
                  type="button"
                  onClick={shakeBalls}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-paper)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Bounce</span>
                </button>
              </div>
            )}
          </div>

          {/* Interactive Physics Stage — blended with section background & strictly bounded */}
          {prefersReducedMotion ? (
            <div className="flex flex-wrap items-center justify-center gap-4 border-b border-[var(--color-border)] py-8">
              {filteredBalls.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveBall(item)}
                  onFocus={() => setActiveBall(item)}
                  onClick={() => setActiveBall(item)}
                  aria-label={`${item.name}: ${item.context}`}
                  className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border border-[var(--color-border)] bg-[radial-gradient(circle_at_32%_28%,#FFFFFF_0%,#F4F4F0_75%,#E6E5DF_100%)] shadow-[0_8px_20px_-10px_rgba(15,15,15,0.22)]"
                >
                  <TechLogoIcon logo={item.logo} className="h-7 w-7" />
                  <span className="max-w-[64px] truncate text-[9px] font-semibold text-[var(--color-ink)]">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div
              ref={arenaRef}
              onPointerMove={handleArenaPointerMove}
              onPointerDown={handleArenaPointerMove}
              onPointerLeave={handleArenaPointerLeave}
              className="relative h-[280px] w-full overflow-hidden border-b border-[var(--color-border)] bg-transparent select-none sm:h-[310px] lg:h-[330px]"
            >
              {filteredBalls.map((item) => {
                const isSelected = activeBall?.id === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      ballElRefs.current[item.id] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveBall(item)}
                    onFocus={() => setActiveBall(item)}
                    onClick={() => {
                      setActiveBall(item);
                      const body = bodiesRef.current.find((b) => b.id === item.id);
                      if (body) {
                        body.vy -= 360;
                        body.vx += (Math.random() - 0.5) * 260;
                      }
                    }}
                    aria-label={`${item.name}: ${item.context}`}
                    className={`absolute top-0 left-0 flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border transition-[border-color,box-shadow] duration-150 will-change-transform ${
                      isSelected
                        ? 'z-10 border-[var(--color-ink)] shadow-[0_14px_26px_-12px_rgba(15,15,15,0.38)]'
                        : 'border-[rgba(15,15,15,0.10)] shadow-[0_8px_20px_-12px_rgba(15,15,15,0.24)]'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle at 30% 26%, #FFFFFF 0%, #F7F6F2 72%, #EBEAE4 100%)',
                    }}
                  >
                    <TechLogoIcon
                      logo={item.logo}
                      className="pointer-events-none h-[40%] w-[40%]"
                    />
                    <span className="pointer-events-none max-w-[78%] truncate text-[9px] font-semibold leading-none tracking-tight text-[var(--color-ink)] sm:text-[10px]">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Kinetic Dual-Track Velocity Marquee */}
        <div className="marquee-wrapper mt-10 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-paper)] py-5">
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
