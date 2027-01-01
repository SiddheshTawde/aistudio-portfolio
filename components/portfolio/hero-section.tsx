'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  Moon,
  Sun,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchProjects } from '@/lib/api/projects';
import { queryKeys } from '@/lib/query-keys';
import {
  PROFILE,
  ROLE_FOCUS_OPTIONS,
} from '@/lib/resume-data';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { useUiStore } from '@/stores/use-ui-store';

const FALLBACK_CHAPTERS = [
  {
    id: null as number | null,
    title: 'U.S. Bank SMB Banking Portal',
    meta: 'TCS · 19 micro-frontends',
    metric: '−45% build time',
  },
  {
    id: null as number | null,
    title: 'Semiconductor Equipment Analytics',
    meta: 'Infosys / Applied Materials · D3.js',
    metric: '100K+ data points',
  },
  {
    id: null as number | null,
    title: 'TheBPR Visual SOP Platform',
    meta: 'Optimum Output · AWS Lambda',
    metric: '1M+ req / month',
  },
];

export function HeroSection() {
  const roleFocus = usePreferencesStore((state) => state.roleFocus);
  const setRoleFocus = usePreferencesStore((state) => state.setRoleFocus);
  const theme = usePreferencesStore((state) => state.theme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  const openCaseStudy = useUiStore((state) => state.openCaseStudy);
  const openResumeDialog = useUiStore((state) => state.openResumeDialog);

  const { data: projects = [] } = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: fetchProjects,
  });

  const activeMeta =
    ROLE_FOCUS_OPTIONS.find((opt) => opt.id === roleFocus) ??
    ROLE_FOCUS_OPTIONS[0];

  const heroChapters =
    projects.length > 0
      ? projects.slice(0, 3).map((project) => ({
          id: project.id,
          title: project.title,
          meta: `${project.organization.split('·')[0].trim()} · ${project.period}`,
          metric:
            project.slug === 'us-bank-smb-banking-portal'
              ? '19 MFEs · −45% build'
              : project.slug === 'applied-materials-equipment-analytics'
                ? '100K+ pts · −35% p95'
                : project.slug === 'thebpr-visual-sop-platform'
                  ? '10K+ users · 99.9%'
                  : project.roleFocus
                      .map((f) =>
                        f === 'frontend'
                          ? 'Front-End'
                          : f === 'fullstack'
                            ? 'Full-Stack'
                            : 'Applied AI'
                      )
                      .join(' · '),
        }))
      : FALLBACK_CHAPTERS;

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-24"
    >
      {/* Subtle eyebrow row with tailored role note & minimal theme toggle */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{PROFILE.headline}</span>
          <span className="text-border" aria-hidden="true">
            ·
          </span>
          <span>
            {roleFocus === 'base' ? PROFILE.specialty : activeMeta.label}
          </span>
          <span className="hidden sm:inline text-border" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline">{PROFILE.location}</span>
          {roleFocus !== 'base' && (
            <>
              <span className="text-border" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => setRoleFocus('base')}
                className="text-primary hover:underline underline-offset-4 cursor-pointer"
              >
                Reset view
              </button>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label={
            theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
          }
          className="text-muted-foreground hover:text-foreground no-print -mr-2"
        >
          {theme === 'light' ? (
            <>
              <Moon className="size-4" />
              <span className="hidden sm:inline">Dark</span>
            </>
          ) : (
            <>
              <Sun className="size-4" />
              <span className="hidden sm:inline">Light</span>
            </>
          )}
        </Button>
      </div>

      {/* Balanced 2-Column Editorial Split */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
        <motion.div
          key={`hero-${roleFocus}`}
          initial={{ opacity: 0.75, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-7 lg:col-span-7"
        >
          <h1 className="font-serif text-[clamp(2.5rem,4.9vw,4.15rem)] font-medium leading-[1.06] tracking-[-0.025em] text-foreground [text-wrap:balance]">
            {activeMeta.headline}
          </h1>

          <p className="max-w-[60ch] text-base leading-[1.7] text-muted-foreground">
            {activeMeta.summary}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button size="lg" onClick={openResumeDialog}>
              <Download className="size-4" />
              <span>Download Resume</span>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#work">
                <span>View selected work</span>
                <ArrowDown className="size-4" />
              </a>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-sm text-muted-foreground">
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
            >
              {PROFILE.email}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
            >
              LinkedIn
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
            >
              GitHub
            </a>
          </div>
        </motion.div>

        {/* Right Column: Interactive Index of Flagship Case Studies */}
        <aside
          aria-label="Flagship initiatives"
          className="flex flex-col lg:col-span-5"
        >
          <div className="mb-3 flex items-baseline justify-between border-b border-border pb-3">
            <span className="text-xs font-medium text-foreground">
              Selected initiatives
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              2018 – Present
            </span>
          </div>

          <div className="flex flex-col divide-y divide-border border-b border-border">
            {heroChapters.map((chapter, idx) => (
              <button
                key={chapter.title}
                type="button"
                onClick={() => {
                  if (chapter.id !== null) {
                    openCaseStudy(chapter.id);
                  } else {
                    const workEl = document.getElementById('work');
                    workEl?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="group flex items-start justify-between gap-4 py-4 text-left transition-colors hover:bg-secondary/50 -mx-3 px-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="font-mono text-xs text-muted-foreground tabular-nums pt-1 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-serif text-lg font-medium leading-snug text-foreground group-hover:text-primary transition-colors truncate">
                      {chapter.title}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {chapter.meta}
                    </span>
                    <span className="font-mono text-xs text-foreground/80 tabular-nums mt-0.5">
                      {chapter.metric}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground shrink-0 mt-1 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* Full-Width 4-Column Quantitative Proof Row */}
      <div className="mt-16 grid grid-cols-2 gap-8 border-t border-border pt-10 lg:grid-cols-4">
        {activeMeta.metrics.map((metric) => (
          <div key={`${roleFocus}-${metric.label}`} className="flex flex-col gap-1">
            <span className="font-serif text-3xl font-medium tracking-tight text-foreground tabular-nums sm:text-4xl">
              {metric.value}
            </span>
            <span className="text-sm font-medium text-foreground">
              {metric.label}
            </span>
            <span className="text-xs leading-relaxed text-muted-foreground">
              {metric.context}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
