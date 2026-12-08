import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AllProjectsPage } from './components/AllProjectsPage';
import { AppScreenPreview } from './components/AppScreenPreview';
import { ApproachSection } from './components/ApproachSection';
import { ContactSection } from './components/ContactSection';
import { ExperienceProofSection } from './components/ExperienceProofSection';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PixelSectionWipe } from './components/PixelSectionWipe';
import { ProjectDrawer } from './components/ProjectDrawer';
import { RouteWaveCurtain } from './components/RouteWaveCurtain';
import { StackSection } from './components/StackSection';
import { WorkSection } from './components/WorkSection';
import { PORTFOLIO_DATA, type Project } from './data/portfolio';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

type ViewMode = 'portfolio' | 'section' | 'app' | 'projects';

function readViewModeFromUrl(): ViewMode {
  if (typeof window === 'undefined') return 'portfolio';
  const param = new URLSearchParams(window.location.search).get('view');
  if (param === 'section') return 'section';
  if (param === 'app') return 'app';
  if (param === 'projects') return 'projects';
  return 'portfolio';
}

const VIEW_LABELS: Record<ViewMode, string> = {
  portfolio: 'Portfolio',
  section: 'Verified Proof',
  app: 'Ops Console',
  projects: 'Projects',
};

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const curtainSwapTimerRef = useRef<number | null>(null);
  const curtainEndTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>(readViewModeFromUrl);
  const [curtainState, setCurtainState] = useState<{ active: boolean; label: string }>({
    active: false,
    label: 'Portfolio',
  });
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    return () => {
      if (curtainSwapTimerRef.current !== null) {
        window.clearTimeout(curtainSwapTimerRef.current);
      }
      if (curtainEndTimerRef.current !== null) {
        window.clearTimeout(curtainEndTimerRef.current);
      }
    };
  }, []);

  // Sync browser back/forward navigation with ?view= parameter
  useEffect(() => {
    const onPopState = () => {
      setSelectedProject(null);
      setViewMode(readViewModeFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const applyViewMode = useCallback((nextMode: ViewMode) => {
    setSelectedProject(null);
    const url = new URL(window.location.href);
    if (nextMode === 'portfolio') {
      url.searchParams.delete('view');
      setActiveSection('intro');
    } else {
      url.searchParams.set('view', nextMode);
    }
    window.history.pushState({}, '', url);
    setViewMode(nextMode);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const switchViewMode = useCallback(
    (nextMode: ViewMode) => {
      if (nextMode === viewMode) return;

      if (prefersReducedMotion) {
        applyViewMode(nextMode);
        return;
      }

      if (curtainSwapTimerRef.current !== null) {
        window.clearTimeout(curtainSwapTimerRef.current);
      }
      if (curtainEndTimerRef.current !== null) {
        window.clearTimeout(curtainEndTimerRef.current);
      }

      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      const swapDelay = isMobile ? 600 : 720;
      const endDelay = isMobile ? 2200 : 2600;

      setCurtainState({ active: true, label: VIEW_LABELS[nextMode] });

      curtainSwapTimerRef.current = window.setTimeout(() => {
        applyViewMode(nextMode);
      }, swapDelay);

      curtainEndTimerRef.current = window.setTimeout(() => {
        setCurtainState((prev) => ({ ...prev, active: false }));
      }, endDelay);
    },
    [applyViewMode, prefersReducedMotion, viewMode]
  );

  // Sync Lenis smooth scroll with GSAP ticker & ScrollTrigger (portfolio mode only)
  useEffect(() => {
    if (viewMode !== 'portfolio') return;

    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion, viewMode]);

  // Pause Lenis background scroll while ProjectDrawer is open in portfolio mode
  useEffect(() => {
    const lenis = lenisRef.current;
    if (viewMode === 'portfolio' && selectedProject) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else if (selectedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedProject, prefersReducedMotion, viewMode]);

  // Scroll-spy for floating pill navigation thumb
  useEffect(() => {
    if (viewMode !== 'portfolio') return;

    const sectionIds = PORTFOLIO_DATA.navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-32% 0px -48% 0px',
        threshold: [0, 0.2, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleBottomCheck = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 48) {
        setActiveSection('contact');
      } else if (window.scrollY < 80) {
        setActiveSection('intro');
      }
    };

    window.addEventListener('scroll', handleBottomCheck, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleBottomCheck);
    };
  }, [viewMode]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      setActiveSection(sectionId);

      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -20 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [prefersReducedMotion]
  );

  const closeDrawer = useCallback(() => setSelectedProject(null), []);

  return (
    <>
      <RouteWaveCurtain active={curtainState.active} label={curtainState.label} />

      {viewMode === 'section' ? (
        <main className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
          <ExperienceProofSection
            standalone
            onOpenAppScreen={() => switchViewMode('app')}
          />
        </main>
      ) : viewMode === 'app' ? (
        <AppScreenPreview onBackToPortfolio={() => switchViewMode('portfolio')} />
      ) : viewMode === 'projects' ? (
        <>
          <AllProjectsPage
            onBackToHome={() => switchViewMode('portfolio')}
            onSelectProject={setSelectedProject}
          />
          <ProjectDrawer project={selectedProject} onClose={closeDrawer} />
        </>
      ) : (
        <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[var(--color-paper)]"
          >
            Skip to main content
          </a>

          <Navbar activeSection={activeSection} onNavigate={navigateToSection} />

          <main id="main-content">
            <Hero onExploreWork={() => navigateToSection('work')} />

            {/* Tall scroll-scrubbed pixel skyline wipe right below Hero (00:05-00:10) */}
            <PixelSectionWipe
              fromColor="var(--color-paper)"
              toColor="var(--color-ink)"
              tileColor="var(--color-ink)"
            />

            <ExperienceProofSection onOpenAppScreen={() => switchViewMode('app')} />

            {/* Reverse pixel dissolve from dark Proof band back to light Approach surface (00:13-00:15) */}
            <PixelSectionWipe
              fromColor="var(--color-surface)"
              toColor="var(--color-surface)"
              tileColor="var(--color-ink)"
              reverse
            />

            <ApproachSection />
            <WorkSection
              onSelectProject={setSelectedProject}
              onSeeAllProjects={() => switchViewMode('projects')}
              onHireMe={() => navigateToSection('contact')}
            />
            <StackSection />
          </main>

          <ContactSection onSwitchView={switchViewMode} />

          <ProjectDrawer project={selectedProject} onClose={closeDrawer} />
        </div>
      )}
    </>
  );
}

export default App;
