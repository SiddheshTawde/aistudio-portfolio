'use client';

import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { ArchitectureDiagram } from '@/components/portfolio/architecture-diagram';
import { fetchProjects } from '@/lib/api/projects';
import { queryKeys } from '@/lib/query-keys';
import { sanitizeExternalUrl } from '@/lib/validation';
import { useUiStore } from '@/stores/use-ui-store';

export function CaseStudyDialog() {
  const selectedProjectId = useUiStore((state) => state.selectedProjectId);
  const closeCaseStudy = useUiStore((state) => state.closeCaseStudy);
  const ownerToken = useUiStore((state) => state.ownerToken);
  const openEditEditor = useUiStore((state) => state.openEditEditor);
  const openDeleteConfirm = useUiStore((state) => state.openDeleteConfirm);

  const { data: projects = [] } = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: fetchProjects,
  });

  const project =
    projects.find((item) => item.id === selectedProjectId) ?? null;

  const safeLiveUrl = sanitizeExternalUrl(project?.liveUrl);
  const safeRepoUrl = sanitizeExternalUrl(project?.repoUrl);

  return (
    <Dialog
      open={Boolean(project)}
      onOpenChange={(open) => {
        if (!open) closeCaseStudy();
      }}
    >
      <DialogContent className="max-w-3xl">
        {project && (
          <>
            <DialogHeader>
              <p className="text-xs text-muted-foreground">
                <span>{project.organization}</span>
                <span className="mx-1.5 text-border" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums">{project.period}</span>
                {project.isCore && (
                  <>
                    <span className="mx-1.5 text-border" aria-hidden="true">
                      ·
                    </span>
                    <span>Core case study</span>
                  </>
                )}
              </p>
              <DialogTitle>{project.title}</DialogTitle>
              <DialogDescription>{project.subtitle}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-5 text-sm leading-relaxed text-foreground">
              <p className="text-muted-foreground">{project.summary}</p>

              {/* Interactive architecture map */}
              <ArchitectureDiagram key={project.id} project={project} />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-medium text-foreground">
                    Context & Challenge
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {project.challenge}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="font-medium text-foreground">
                    Architecture & Delivery
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {project.architecture}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex flex-col gap-2.5">
                <h3 className="font-medium text-foreground">
                  Measurable Outcomes
                </h3>
                <ul className="flex flex-col gap-2">
                  {project.outcomes.map((outcome, index) => (
                    <li
                      key={`${project.id}-outcome-${index}`}
                      className="flex items-start gap-3 text-muted-foreground"
                    >
                      <span className="font-mono text-xs text-primary tabular-nums pt-0.5 shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-foreground">{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              <div className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">
                  Technologies used
                </h3>
                <p className="text-sm text-foreground leading-relaxed">
                  {project.techStack.join(' · ')}
                </p>
              </div>

              {(safeLiveUrl || safeRepoUrl || ownerToken) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {safeLiveUrl && (
                      <Button asChild size="sm">
                        <a
                          href={safeLiveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Visit project</span>
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    )}
                    {safeRepoUrl && (
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={safeRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>View repository</span>
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    )}
                  </div>

                  {ownerToken && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const targetId = project.id;
                          closeCaseStudy();
                          openEditEditor(targetId);
                        }}
                      >
                        <Pencil className="size-3.5" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => {
                          const targetId = project.id;
                          closeCaseStudy();
                          openDeleteConfirm(targetId);
                        }}
                      >
                        <Trash2 className="size-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
