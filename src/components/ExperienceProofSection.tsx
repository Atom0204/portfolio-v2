import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Award, Briefcase, GraduationCap } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

type ProofTab = 'internship' | 'achievements' | 'education';

interface ExperienceProofSectionProps {
  onOpenAppScreen?: () => void;
  standalone?: boolean;
  showConsoleButton?: boolean;
}

/**
 * Job of this section: Show verifiable engineering proof (DigiFlute internship,
 * BitBox 5.0 1st place win, JIIT Noida 8.5 CGPA & 132+ LeetCode DSA) in the
 * signature dark band with the chrome specular-sweep wordmark (00:09-00:13 in video).
 */
export function ExperienceProofSection({
  onOpenAppScreen,
  standalone = false,
  showConsoleButton = false,
}: ExperienceProofSectionProps) {
  const { experience, education, achievements } = PORTFOLIO_DATA;
  const [activeTab, setActiveTab] = useState<ProofTab>('internship');
  const [chromeLit, setChromeLit] = useState(standalone);
  const [chromeReflect, setChromeReflect] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion || standalone) {
      setChromeLit(true);
      return;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    const ctx = gsap.context(() => {
      const wordmark = root.querySelector('.chrome-wordmark');
      if (wordmark) {
        gsap.fromTo(
          wordmark,
          { y: isMobile ? 16 : 34, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.6 : 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wordmark,
              start: 'top 82%',
              once: true,
              onEnter: () => setChromeLit(true),
            },
          }
        );
      }

      const reveals = root.querySelectorAll('.proof-reveal');
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)', y: isMobile ? 12 : 22 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: isMobile ? 0.55 : 0.78,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      const statCards = root.querySelectorAll('.proof-stat-card');
      if (statCards.length) {
        gsap.fromTo(
          statCards,
          { y: isMobile ? 10 : 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.45 : 0.62,
            stagger: isMobile ? 0.04 : 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: statCards[0],
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, standalone]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panel,
        { y: 10, clipPath: 'inset(0 0 12% 0)' },
        {
          y: 0,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.35,
          ease: 'power2.out',
          clearProps: 'transform,clipPath',
        }
      );
    }, panelRef);

    return () => ctx.revert();
  }, [activeTab, prefersReducedMotion]);

  const tabs: { id: ProofTab; label: string; icon: typeof Briefcase }[] = [
    { id: 'internship', label: 'Internship Impact', icon: Briefcase },
    { id: 'achievements', label: 'Hackathon & DSA', icon: Award },
    { id: 'education', label: 'Education & Coursework', icon: GraduationCap },
  ];

  return (
    <section
      id="proof"
      ref={sectionRef}
      aria-labelledby="proof-heading"
      className="contact-band relative z-20 bg-[#0F0F0F] px-4 py-16 text-[#FAFAF8] sm:px-6 sm:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Giant Metallic Specular-Sweep Work Heading (base shine preserved + additive hover glint) */}
        <div className="mb-10 overflow-hidden border-b border-white/10 pb-8 text-center sm:mb-14 sm:pb-12">
          <div className="flex justify-center">
            <p
              onPointerMove={(e) => {
                if (prefersReducedMotion) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                setChromeReflect({ x, y, active: true });
              }}
              onPointerLeave={() =>
                setChromeReflect((prev) => ({ ...prev, active: false }))
              }
              className={`chrome-wordmark font-display relative inline-block cursor-default select-none whitespace-nowrap text-center text-[clamp(2.25rem,9.8vw,8.6rem)] font-bold leading-[0.9] tracking-[-0.05em] ${
                chromeLit ? 'is-illuminated' : ''
              }`}
            >
              SHIPPED WORK
              {/* Additive metallic glint layer — only brightens hovered region, fades smoothly on leave */}
              <span
                aria-hidden="true"
                style={{
                  backgroundImage: `radial-gradient(260px circle at ${chromeReflect.x.toFixed(1)}% ${chromeReflect.y.toFixed(1)}%, #ffffff 0%, rgba(236, 242, 250, 0.85) 28%, rgba(255, 255, 255, 0) 72%)`,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  WebkitTextStroke: '1px rgba(255, 255, 255, 0.25)',
                  opacity: chromeReflect.active && !prefersReducedMotion ? 1 : 0,
                  transition: chromeReflect.active
                    ? 'opacity 180ms ease-out'
                    : 'opacity 680ms cubic-bezier(0.2, 0, 0, 1)',
                }}
                className="pointer-events-none absolute inset-0 select-none"
              >
                SHIPPED WORK
              </span>
            </p>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C7C7C1] sm:text-[15px]">
            From multi-tenant SaaS APIs to sub-100ms edge vision—engineering built to hold up under real load.
          </p>
        </div>

        {/* Editorial Header + Single Primary Action */}
        <div className="proof-reveal flex flex-col justify-between gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="font-mono-label text-xs font-medium text-[#B8B8B2]">
              02 // VERIFIED PROOF
            </span>
            <h2
              id="proof-heading"
              className="font-display mt-3 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.02] text-[#FAFAF8]"
            >
              Shipped in{' '}
              <em className="font-semibold italic tracking-[-0.04em]">production</em>,
              tested under{' '}
              <em className="font-semibold italic tracking-[-0.04em]">deadline</em>.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#C7C7C1]">
              Multi-tenant SaaS engineering at DigiFlute, 1st place among 50+ teams at BitBox
              5.0, and an 8.5 CGPA grounded in operating systems, networks, and machine learning.
            </p>
          </div>

          {showConsoleButton && (
            <div className="flex flex-wrap items-center gap-3">
              {onOpenAppScreen ? (
                <button
                  type="button"
                  onClick={onOpenAppScreen}
                  className="group inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FAFAF8] px-5 py-3 text-xs font-medium text-[#0F0F0F] shadow-[0_12px_28px_-14px_rgba(255,255,255,0.28)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#EFEEEA]"
                >
                  <span>Open Live Ops Console</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <a
                  href="?view=app"
                  className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#FAFAF8] px-5 py-3 text-xs font-medium text-[#0F0F0F] shadow-[0_12px_28px_-14px_rgba(255,255,255,0.28)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#EFEEEA]"
                >
                  <span>Open Live Ops Console</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Key Verified Metrics Strip */}
        <div className="proof-reveal mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            { label: 'DIGIFLUTE RBAC', value: '20+ Endpoints', sub: '10–12 SaaS REST APIs' },
            { label: 'BITBOX 5.0', value: '1st / 50+ Teams', sub: '95% CV model accuracy' },
            { label: 'NUTRI-VISION', value: '500+ Users', sub: '<500ms FastAPI gateway' },
            { label: 'JIIT NOIDA · DSA', value: '8.5 CGPA', sub: '132+ LeetCode solved' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="proof-stat-card rounded-2xl border border-white/12 bg-white/[0.04] p-4 sm:p-5"
            >
              <span className="font-mono-label block text-[10px] font-medium text-[#B8B8B2]">
                {stat.label}
              </span>
              <p
                className={`specular-sweep specular-sweep-dark font-display mt-2 text-xl font-bold tracking-tight text-[#FAFAF8] sm:text-2xl ${
                  chromeLit ? 'is-swept' : ''
                }`}
              >
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-[#C7C7C1]">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* Interactive Proof Switcher */}
        <div className="proof-reveal mt-8 rounded-[22px] border border-white/12 bg-white/[0.04] p-5 sm:p-7">
          <div
            className="flex flex-wrap gap-2 border-b border-white/12 pb-4"
            role="tablist"
            aria-label="Verified credentials"
          >
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`proof-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`proof-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      const nextIdx =
                        e.key === 'ArrowRight'
                          ? (idx + 1) % tabs.length
                          : (idx - 1 + tabs.length) % tabs.length;
                      const nextTab = tabs[nextIdx];
                      setActiveTab(nextTab.id);
                      document.getElementById(`proof-tab-${nextTab.id}`)?.focus();
                    }
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[#FAFAF8] text-[#0F0F0F]'
                      : 'border border-white/15 bg-white/[0.04] text-[#C7C7C1] hover:border-white/30 hover:text-[#FAFAF8]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            id={`proof-panel-${activeTab}`}
            ref={panelRef}
            role="tabpanel"
            aria-labelledby={`proof-tab-${activeTab}`}
            className="mt-6"
          >
            {activeTab === 'internship' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[#FAFAF8]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-accent)' }}
                    />
                    {experience.period}
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-bold text-[#FAFAF8]">
                    {experience.company}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#C7C7C1]">
                    {experience.role}
                  </p>
                  <p className="font-mono-label mt-2 text-[11px] text-[#B8B8B2]">
                    {experience.location}
                  </p>
                </div>

                <ul className="space-y-3 lg:col-span-8">
                  {experience.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-white/12 bg-[#161614] p-4 text-sm leading-relaxed text-[#E4E4DF]"
                    >
                      <span className="font-mono-label mt-0.5 text-xs font-medium text-[#B8B8B2]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {achievements.map((item) => (
                  <article
                    key={item.title}
                    className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#161614] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-label text-[11px] text-[#B8B8B2]">
                          {item.date}
                        </span>
                        <span className="font-mono-label shrink-0 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#FAFAF8]">
                          {item.metric}
                        </span>
                      </div>
                      <h3 className="font-display mt-3 text-lg font-bold text-[#FAFAF8]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#C7C7C1]">
                        {item.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'education' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-white/12 bg-[#161614] p-5 lg:col-span-5">
                  <span className="font-mono-label text-[11px] text-[#B8B8B2]">
                    {education.period} · {education.location}
                  </span>
                  <h3 className="font-display mt-2 text-xl font-bold text-[#FAFAF8]">
                    {education.institution}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#C7C7C1]">
                    {education.degree}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
                    <span className="font-mono-label text-xs font-medium text-[#FAFAF8]">
                      CGPA {education.cgpa}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/12 bg-[#161614] p-5 lg:col-span-7">
                  <span className="font-mono-label text-[11px] font-medium text-[#B8B8B2]">
                    CORE COMPUTER SCIENCE COURSEWORK
                  </span>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {education.coursework.map((course) => (
                      <span
                        key={course}
                        className="rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-[#FAFAF8]"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
