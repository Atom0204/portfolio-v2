import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PORTFOLIO_DATA, type NavItem } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const { profile, navItems } = PORTFOLIO_DATA;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navExpanded, setNavExpanded] = useState(false);
  const isDarkBand = activeSection === 'proof' || activeSection === 'contact';
  const isCompactPill = scrolled && !navExpanded;
  const activeNavLabel =
    navItems.find((item) => item.id === activeSection)?.label ?? 'Intro';
  const [thumbStyle, setThumbStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const navListRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  // Keep the frosted-glass sliding pill thumb aligned with the active nav item.
  useEffect(() => {
    const updateThumb = () => {
      const container = navListRef.current;
      const activeEl = buttonRefs.current[activeSection];
      if (!container || !activeEl) return;

      setThumbStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    };

    updateThumb();
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) updateThumb();
    });

    const observer =
      typeof ResizeObserver !== 'undefined' && navListRef.current
        ? new ResizeObserver(updateThumb)
        : null;
    if (observer && navListRef.current) {
      observer.observe(navListRef.current);
    }

    window.addEventListener('resize', updateThumb);
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('resize', updateThumb);
    };
  }, [activeSection, isCompactPill]);

  // Track scroll threshold past the hero for compact pill morph (00:09-00:16 in video)
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on Escape key (returning focus to toggle) and lock background scroll while open.
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        requestAnimationFrame(() => mobileToggleRef.current?.focus());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (item: NavItem) => {
    setMobileOpen(false);
    onNavigate(item.id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3">
        {/* Left Brand Mark + Live Availability Dot (fades neatly when scrolled pill compacts) */}
        <a
          href="#intro"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('intro');
          }}
          className={`group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border px-3.5 py-2 backdrop-blur-md transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
            isCompactPill ? 'md:pointer-events-none md:opacity-0 md:-translate-y-1' : 'opacity-100'
          } ${
            isDarkBand
              ? 'border-white/15 bg-[rgba(15,15,15,0.86)] text-[#FAFAF8] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.65)] hover:border-white/30'
              : 'border-[var(--color-border)] bg-[rgba(250,250,248,0.82)] text-[var(--color-ink)] hover:border-[var(--color-border-strong)]'
          }`}
        >
          <span className="font-mono-label text-xs font-medium tracking-wider">
            {profile.brand}
          </span>
          <span
            className={`hidden h-3 w-px sm:inline-block ${
              isDarkBand ? 'bg-white/15' : 'bg-[var(--color-border)]'
            }`}
            aria-hidden="true"
          />
          <span
            className={`hidden items-center gap-1.5 text-[11px] font-medium sm:inline-flex ${
              isDarkBand ? 'text-[#C7C7C1]' : 'text-[var(--color-muted)]'
            }`}
            title={profile.availabilityLabel}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="status-dot-ring absolute inline-flex h-full w-full rounded-full"
                style={{ backgroundColor: 'var(--color-accent)' }}
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--color-accent)' }}
              />
            </span>
            <span className="hidden lg:inline">{profile.availabilityLabel}</span>
          </span>
        </a>

        {/* Center Frosted-Glass Pill Navigation — compacts to BRAND · Section on scroll, expands on hover */}
        <nav
          aria-label="Primary navigation"
          onMouseEnter={() => setNavExpanded(true)}
          onMouseLeave={() => setNavExpanded(false)}
          onFocus={() => setNavExpanded(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setNavExpanded(false);
            }
          }}
          className={`hidden md:flex items-center rounded-full border p-1 backdrop-blur-md transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out motion-reduce:transition-none ${
            isDarkBand
              ? 'border-white/15 bg-[rgba(15,15,15,0.88)] shadow-[0_14px_32px_-16px_rgba(0,0,0,0.65)]'
              : scrolled
                ? 'border-[var(--color-border-strong)] bg-[rgba(242,241,237,0.9)] shadow-[0_12px_30px_-16px_rgba(15,15,15,0.22)]'
                : 'border-[var(--color-border)] bg-[rgba(242,241,237,0.78)] shadow-[0_8px_24px_-16px_rgba(15,15,15,0.18)]'
          }`}
        >
          {isCompactPill ? (
            <button
              type="button"
              onClick={() => setNavExpanded(true)}
              className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isDarkBand ? 'text-[#FAFAF8]' : 'text-[var(--color-ink)]'
              }`}
            >
              <span className="font-mono-label font-semibold tracking-wider">
                {profile.brand}
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: 'var(--color-accent)' }}
                aria-hidden="true"
              />
              <span className={isDarkBand ? 'text-[#C7C7C1]' : 'text-[var(--color-muted)]'}>
                {activeNavLabel}
              </span>
            </button>
          ) : (
            <div ref={navListRef} className="relative flex items-center gap-0.5">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 bottom-0 rounded-full shadow-[0_1px_3px_rgba(15,15,15,0.08)] transition-[transform,width,opacity,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isDarkBand ? 'bg-[#FAFAF8]' : 'bg-[var(--color-paper)]'
                }`}
                style={{
                  width: `${thumbStyle.width}px`,
                  transform: `translate3d(${thumbStyle.left}px, 0, 0)`,
                  opacity: thumbStyle.opacity,
                }}
              />
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      buttonRefs.current[item.id] = el;
                    }}
                    type="button"
                    onClick={() => handleLinkClick(item)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative z-10 cursor-pointer whitespace-nowrap rounded-full py-1.5 text-[13px] font-medium transition-colors duration-200 md:px-2.5 lg:px-3.5 ${
                      isDarkBand
                        ? isActive
                          ? 'text-[#0F0F0F]'
                          : 'text-[#C7C7C1] hover:text-[#FAFAF8]'
                        : isActive
                          ? 'text-[var(--color-ink)]'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </nav>

        {/* Right CTA + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`mailto:${profile.email}`}
            className={`hidden shrink-0 whitespace-nowrap sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-[transform,background-color,color,opacity] duration-200 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transition-none ${
              isCompactPill ? 'md:pointer-events-none md:opacity-0 md:-translate-y-1' : 'opacity-100'
            } ${
              isDarkBand
                ? 'bg-[#FAFAF8] text-[#0F0F0F] hover:bg-[#EFEEEA]'
                : 'bg-[var(--color-ink)] text-[var(--color-paper)]'
            }`}
          >
            <span>Email me</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(250,250,248,0.9)] text-[var(--color-ink)] backdrop-blur-md md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="mobile-drawer-enter mx-auto mt-2.5 max-w-[1380px] rounded-2xl border border-[var(--color-border)] bg-[rgba(250,250,248,0.96)] p-4 shadow-[0_20px_48px_-20px_rgba(15,15,15,0.22)] backdrop-blur-lg md:hidden"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--color-accent)' }}
              />
              {profile.availabilityLabel}
            </span>
            <span className="font-mono-label text-[11px] text-[var(--color-muted)]">NAV // 01–05</span>
          </div>

          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(item)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--color-surface)] text-[var(--color-ink)]'
                        : 'text-[var(--color-ink-soft)] hover:bg-[var(--color-pill)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono-label text-xs text-[var(--color-muted)]">
                      {item.index}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-[var(--color-border)] pt-3">
            <a
              href={`mailto:${profile.email}`}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-[var(--color-paper)]"
            >
              <span>Email me</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
