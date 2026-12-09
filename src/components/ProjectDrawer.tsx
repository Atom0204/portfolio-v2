import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Code2, X } from 'lucide-react';
import type { Project } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ProjectVisual } from './ProjectVisual';

interface ProjectDrawerProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const getFocusableElements = (): HTMLElement[] => {
      const panel = panelRef.current;
      if (!panel) return [];
      const selector =
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
      return Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements();
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !panelRef.current?.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (!active || active === last || !panelRef.current?.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (!prefersReducedMotion) {
      const ctx = gsap.context(() => {
        if (backdropRef.current) {
          gsap.fromTo(
            backdropRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.28, ease: 'power2.out' }
          );
        }
        if (panelRef.current) {
          gsap.fromTo(
            panelRef.current,
            { xPercent: 100 },
            { xPercent: 0, duration: 0.42, ease: 'power3.out', clearProps: 'transform' }
          );
        }
      });
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        ctx.revert();
        previousFocusRef.current?.focus();
      };
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [project, prefersReducedMotion]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[rgba(15,15,15,0.42)] backdrop-blur-xs"
      />

      {/* Slide-over Panel */}
      <div
        ref={panelRef}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto overscroll-contain border-l border-[var(--color-border)] bg-[var(--color-paper)] p-5 shadow-[-24px_0_64px_-20px_rgba(15,15,15,0.28)] sm:p-8"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="font-mono-label rounded-full bg-[var(--color-pill)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)]">
              PROJECT // {project.index}
            </span>
            <span className="font-mono-label text-xs text-[var(--color-muted)]">
              {project.year}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Header */}
        <div className="mt-6">
          <p className="font-mono-label text-xs text-[var(--color-muted)]">{project.category}</p>
          <h2
            id="drawer-project-title"
            className="font-display mt-2 text-3xl font-bold text-[var(--color-ink)] sm:text-4xl"
          >
            {project.title}
          </h2>
          <p className="mt-1.5 text-base font-medium text-[var(--color-ink-soft)]">
            {project.subtitle}
          </p>
        </div>

        {/* Interactive Visual Preview */}
        <div className="mt-6">
          <ProjectVisual kind={project.visualKind} isHovered={true} />
        </div>

        {/* Summary & Problem */}
        <div className="mt-7 space-y-6">
          <div>
            <h3 className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              OVERVIEW
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-ink-soft)]">
              {project.summary}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
            <h3 className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              PROBLEM STATEMENT
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
              {project.problem}
            </p>
          </div>

          {/* Architecture Breakdown */}
          <div>
            <h3 className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              ARCHITECTURE BREAKDOWN
            </h3>
            <ul className="mt-3 space-y-2.5">
              {project.architecture.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-paper)] p-3.5 text-sm leading-relaxed text-[var(--color-ink-soft)]"
                >
                  <span className="font-mono-label mt-0.5 text-xs font-medium text-[var(--color-muted)]">
                    0{idx + 1}
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Stack Tags */}
          <div>
            <h3 className="font-mono-label text-xs font-medium text-[var(--color-muted)]">
              STACK
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-[var(--color-pill)] px-3 py-1 text-xs font-medium text-[var(--color-ink)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Links */}
        <div className="mt-8 border-t border-[var(--color-border)] pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-xs font-medium text-[var(--color-paper)] transition-transform hover:-translate-y-0.5"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View on GitHub</span>
            </a>
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-pill)]"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
          <p className="font-mono-label mt-3 text-[11px] text-[var(--color-muted)]">
            {project.statusNote}
          </p>
        </div>
      </div>
    </div>
  );
}
