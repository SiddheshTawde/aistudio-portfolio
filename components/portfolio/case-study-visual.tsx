import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Minimal architectural plate rendered purely with HTML/CSS and crisp hairlines
 * for balanced light/dark editorial case studies without external stock images.
 */
export function CaseStudyVisual({
  project,
  index,
  large = false,
}: {
  project: Project;
  index: number;
  large?: boolean;
}) {
  const indexLabel = String(index + 1).padStart(2, '0');
  const containerClass = cn(
    'relative flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-secondary/55 p-6 transition-colors duration-150 group-hover:border-foreground/20',
    large ? 'h-full min-h-[240px]' : 'h-48'
  );

  if (project.slug === 'us-bank-smb-banking-portal') {
    return (
      <div className={containerClass}>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">Plate {indexLabel}</span>
          <span>Turborepo · Module Federation</span>
        </div>
        <div className="grid grid-cols-6 gap-2 my-4" aria-hidden="true">
          <div className="col-span-6 h-7 rounded-sm border border-primary/35 bg-primary/10" />
          <div className="col-span-2 h-11 rounded-sm border border-border bg-card" />
          <div className="col-span-2 h-11 rounded-sm border border-border bg-card" />
          <div className="col-span-2 h-11 rounded-sm border border-primary/25 bg-primary/5" />
          <div className="col-span-1 h-5 rounded-sm border border-border bg-card/80" />
          <div className="col-span-2 h-5 rounded-sm border border-border bg-card/80" />
          <div className="col-span-1 h-5 rounded-sm border border-border bg-card/80" />
          <div className="col-span-2 h-5 rounded-sm border border-border bg-card/80" />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Host Shell · 19 Micro-Frontends</span>
          <span className="font-mono tabular-nums">−45% build</span>
        </div>
      </div>
    );
  }

  if (project.slug === 'applied-materials-equipment-analytics') {
    const bars = [28, 48, 40, 68, 56, 82, 52, 90, 72, 62, 78, 96];
    return (
      <div className={containerClass}>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">Plate {indexLabel}</span>
          <span>D3.js · FastAPI</span>
        </div>
        <div
          className="flex h-20 items-end gap-1.5 border-b border-border pb-1 my-2"
          aria-hidden="true"
        >
          {bars.map((height, i) => (
            <div
              key={i}
              style={{ height: `${height}%` }}
              className={
                i === 7 || i === 11
                  ? 'flex-1 rounded-t-[2px] bg-primary/75'
                  : 'flex-1 rounded-t-[2px] bg-foreground/18'
              }
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Real-Time Equipment Telemetry</span>
          <span className="font-mono tabular-nums">100K+ pts</span>
        </div>
      </div>
    );
  }

  if (project.slug === 'thebpr-visual-sop-platform') {
    return (
      <div className={containerClass}>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">Plate {indexLabel}</span>
          <span>Next.js · AWS Lambda</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 my-3" aria-hidden="true">
          <div className="flex flex-col gap-2 rounded-sm border border-border bg-card p-3">
            <div className="h-2 w-8 rounded-full bg-foreground/25" />
            <div className="h-1.5 w-full rounded-full bg-border" />
            <div className="h-1.5 w-4/5 rounded-full bg-border" />
          </div>
          <div className="flex flex-col gap-2 rounded-sm border border-primary/35 bg-card p-3">
            <div className="h-2 w-10 rounded-full bg-primary/65" />
            <div className="h-1.5 w-full rounded-full bg-border" />
            <div className="h-1.5 w-3/4 rounded-full bg-border" />
          </div>
          <div className="flex flex-col gap-2 rounded-sm border border-border bg-card p-3">
            <div className="h-2 w-9 rounded-full bg-foreground/25" />
            <div className="h-1.5 w-full rounded-full bg-border" />
            <div className="h-1.5 w-2/3 rounded-full bg-border" />
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Visual SOP Workflows & S3</span>
          <span className="font-mono tabular-nums">1M+ req/mo</span>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-mono tabular-nums">Plate {indexLabel}</span>
        <span>
          {project.roleFocus
            .map((focus) =>
              focus === 'frontend'
                ? 'Front-End'
                : focus === 'fullstack'
                  ? 'Full-Stack'
                  : 'Applied AI'
            )
            .join(' · ')}
        </span>
      </div>
      <div className="flex flex-col gap-2 py-3">
        <span className="font-serif text-2xl font-medium tracking-tight text-foreground line-clamp-1">
          {project.title}
        </span>
        <span className="text-xs text-muted-foreground line-clamp-2">
          {project.subtitle}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="truncate">{project.organization}</span>
        <span className="font-mono tabular-nums shrink-0">{project.period}</span>
      </div>
    </div>
  );
}
