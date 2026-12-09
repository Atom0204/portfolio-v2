import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUp, ArrowUpRight } from 'lucide-react';
import {
  PORTFOLIO_DATA,
  type Project,
  type ProjectFilterGroup,
} from '../data/portfolio';
import FluidGlass from './FluidGlass';
import { ProjectVisual } from './ProjectVisual';

interface AllProjectsPageProps {
  onBackToHome: () => void;
  onSelectProject: (project: Project) => void;
}

export function AllProjectsPage({
  onBackToHome,
  onSelectProject,
}: AllProjectsPageProps) {
  const { profile, projectFilterCategories, projects } = PORTFOLIO_DATA;
  const [activeFilter, setActiveFilter] = useState<ProjectFilterGroup>('All');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects;
    return projects.filter((p) => p.filterGroup === activeFilter);
  }, [activeFilter, projects]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Top Bar matching reference: Left brand/Projects pill + Right Back to home & Email me */}
      <header className="sticky top-0 z-30 bg-[rgba(250,250,248,0.88)] px-4 py-4 backdrop-blur-md sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-paper)] px-4 py-2 shadow-[0_6px_20px_-14px_rgba(15,15,15,0.2)]">
            <span className="font-mono-label text-xs font-semibold tracking-wider text-[var(--color-ink)]">
              {profile.brand}
            </span>
            <span className="text-xs text-[var(--color-muted)]">Projects</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-pill)] px-4 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[#E4E3DE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to home</span>
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-4 py-2 text-xs font-medium text-[var(--color-paper)] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Email me</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1380px] px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-10">
        {/* Hero Heading + Project Count */}
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[clamp(2.75rem,6.5vw,5.25rem)] font-medium leading-[0.95] tracking-[-0.04em] text-[var(--color-ink)]">
              All projects
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[var(--color-ink-soft)]">
              Systems, interfaces, and machine learning builds explored across backend
              engineering, edge computer vision, and full-stack web applications.
            </p>
          </div>

          <span className="font-mono-label text-sm font-medium text-[var(--color-muted)]">
            ({filteredProjects.length})
          </span>
        </div>

        {/* Category Filter Pills */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by category"
        >
          {projectFilterCategories.map((category) => {
            const selected = activeFilter === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(category)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[var(--color-ink)] text-[var(--color-paper)]'
                    : 'bg-[var(--color-pill)] text-[var(--color-ink-soft)] hover:bg-[#E4E3DE] hover:text-[var(--color-ink)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Projects Grid matching reference */}
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProjects.map((project) => {
            const isHovered = hoveredId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(project.id)}
                onBlur={() => setHoveredId(null)}
                className="group flex w-full cursor-pointer flex-col text-left focus-visible:outline-offset-4"
              >
                <div className="relative h-[240px] w-full overflow-hidden rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 sm:h-[260px]">
                  <ProjectVisual
                    kind={project.visualKind}
                    isHovered={isHovered}
                    className="h-full"
                  />

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-4 bottom-4 rounded-full border border-[var(--color-border)] bg-[#FAFAF8] px-4 py-1.5 text-xs font-medium text-[#0F0F0F] shadow-[0_10px_28px_rgba(15,15,15,0.18)] transition-opacity duration-200 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    View project
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-medium text-[var(--color-ink)]">
                    {project.title}
                  </span>
                  <span className="font-mono-label text-xs text-[var(--color-muted)]">
                    {project.index}
                  </span>
                </div>

                <p className="font-mono-label mt-0.5 text-[11px] text-[var(--color-muted)]">
                  {project.filterGroup} · {project.year}
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-soft)]">
                  {project.summary}
                </p>

                <span className="mt-3 inline-flex items-center gap-1 font-mono-label text-xs font-medium text-[var(--color-ink)]">
                  <span>View project</span>
                  <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* Clean Footer with ALWAYS BUILDING + FluidGlass hover refraction */}
      <footer className="mx-auto max-w-[1380px] border-t border-[var(--color-border)] px-4 pt-8 pb-6 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
          <span>© 2026 {profile.brand}</span>
          <span>Built by {profile.name}</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--color-ink)] hover:opacity-75"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-6 h-[220px] w-full sm:h-[280px] lg:h-[320px]">
          <FluidGlass
            text="ALWAYS BUILDING"
            shape="torus"
            size={260}
            refraction={1}
            dispersion={0.35}
            interaction="follow"
            frost={0}
            color="#ffffff"
            tint={0}
            reflection={1}
            shadow={0.5}
            elevation={0.4}
            smoothness={0.5}
            wobble={0.5}
            spin={0.3}
            idle
            morphOnClick
            intro
            backgroundColor="#FAFAF8"
            textColor="#0F0F0F"
          />
        </div>
      </footer>
    </div>
  );
}
