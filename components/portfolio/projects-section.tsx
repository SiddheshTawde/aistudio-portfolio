'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Inbox,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Unlock,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CaseStudyVisual } from '@/components/portfolio/case-study-visual';
import { fetchProjects } from '@/lib/api/projects';
import { fetchOwnerMessages, logoutOwner } from '@/lib/api/owner';
import { queryKeys } from '@/lib/query-keys';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { useUiStore } from '@/stores/use-ui-store';
import type { ShowcaseFilter } from '@/lib/types';

const FILTER_OPTIONS: { id: ShowcaseFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Front-End' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'ai', label: 'Applied AI' },
];

export function ProjectsSection() {
  const queryClient = useQueryClient();
  const showcaseFilter = usePreferencesStore((state) => state.showcaseFilter);
  const setShowcaseFilter = usePreferencesStore(
    (state) => state.setShowcaseFilter
  );

  const ownerToken = useUiStore((state) => state.ownerToken);
  const openCaseStudy = useUiStore((state) => state.openCaseStudy);
  const openCreateEditor = useUiStore((state) => state.openCreateEditor);
  const openEditEditor = useUiStore((state) => state.openEditEditor);
  const openDeleteConfirm = useUiStore((state) => state.openDeleteConfirm);
  const openOwnerDialog = useUiStore((state) => state.openOwnerDialog);
  const openInbox = useUiStore((state) => state.openInbox);
  const clearOwnerSession = useUiStore((state) => state.clearOwnerSession);

  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: fetchProjects,
  });

  const { data: inboxMessages = [] } = useQuery({
    queryKey: queryKeys.owner.messages(Boolean(ownerToken)),
    queryFn: () => fetchOwnerMessages(ownerToken ?? ''),
    enabled: Boolean(ownerToken),
  });

  const logoutMutation = useMutation({
    mutationFn: () => logoutOwner(ownerToken),
    onSuccess: () => {
      clearOwnerSession();
      queryClient.invalidateQueries({ queryKey: queryKeys.owner.all });
      toast.success('Owner editing locked.');
    },
    onError: () => {
      clearOwnerSession();
    },
  });

  const filteredProjects = React.useMemo(() => {
    if (showcaseFilter === 'all') return projects;
    return projects.filter((project) =>
      project.roleFocus.includes(showcaseFilter)
    );
  }, [projects, showcaseFilter]);

  const handleAddProject = () => {
    if (!ownerToken) {
      openOwnerDialog('create');
      return;
    }
    openCreateEditor();
  };

  const handleEditProject = (projectId: number) => {
    if (!ownerToken) {
      openOwnerDialog({ type: 'edit', projectId });
      return;
    }
    openEditEditor(projectId);
  };

  const handleDeleteProject = (projectId: number) => {
    if (!ownerToken) {
      openOwnerDialog({ type: 'delete', projectId });
      return;
    }
    openDeleteConfirm(projectId);
  };

  const showFeaturedSpotlight =
    showcaseFilter === 'all' && filteredProjects.length >= 2;
  const featuredProject = showFeaturedSpotlight ? filteredProjects[0] : null;
  const gridProjects = showFeaturedSpotlight
    ? filteredProjects.slice(1)
    : filteredProjects;

  return (
    <section
      id="work"
      className="border-t border-border py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl [text-wrap:balance]">
              Selected work
            </h2>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Selected engineering systems across banking, semiconductor
              software, and cloud SaaS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            {ownerToken ? (
              <>
                <Button size="sm" variant="outline" onClick={openInbox}>
                  <Inbox className="size-3.5" />
                  <span>
                    Inbox{inboxMessages.length > 0 ? ` (${inboxMessages.length})` : ''}
                  </span>
                </Button>
                <Button size="sm" onClick={handleAddProject}>
                  <Plus className="size-4" />
                  <span>Add project</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  <Unlock className="size-3.5" />
                  <span>Lock edits</span>
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => openOwnerDialog(null)}
              >
                <Lock className="size-3.5" />
                <span>Manage projects</span>
              </Button>
            )}
          </div>
        </div>

        {/* Single clean editorial underline filter bar */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4 no-print">
          <Tabs
            value={showcaseFilter}
            onValueChange={(value) =>
              setShowcaseFilter(value as ShowcaseFilter)
            }
            className="w-full sm:w-auto"
          >
            <TabsList aria-label="Filter projects by engineering area">
              {FILTER_OPTIONS.map((option) => (
                <TabsTrigger key={option.id} value={option.id}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {!isLoading && !isError && (
            <span className="font-mono text-xs text-muted-foreground tabular-nums pb-3">
              {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'case study' : 'case studies'}
            </span>
          )}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[0, 1].map((skeletonIdx) => (
              <Card key={skeletonIdx} className="p-6">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-6 w-5/6" />
                <Skeleton className="h-16 w-full" />
              </Card>
            ))}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
            <p className="font-serif text-xl text-foreground">
              Unable to load projects right now
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Please refresh or try again in a moment.
            </p>
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className="size-4" />
              <span>Retry</span>
            </Button>
          </div>
        )}

        {/* Empty filtered state */}
        {!isLoading && !isError && filteredProjects.length === 0 && (
          <div className="mt-8 flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-14 text-center">
            <p className="font-serif text-xl text-foreground">
              No projects match this filter
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Switch back to all work or add a project in this category.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setShowcaseFilter('all')}
              >
                Show all work
              </Button>
              <Button onClick={handleAddProject}>
                <Plus className="size-4" />
                <span>Add project</span>
              </Button>
            </div>
          </div>
        )}

        {/* Asymmetric Editorial Showcase Layout */}
        {!isLoading && !isError && filteredProjects.length > 0 && (
          <div className="mt-8 flex flex-col gap-6">
            {featuredProject && (
              <Card className="group grid grid-cols-1 gap-8 p-6 transition-colors duration-150 hover:border-foreground/25 lg:grid-cols-12 lg:p-8">
                <button
                  type="button"
                  onClick={() => openCaseStudy(featuredProject.id)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg cursor-pointer lg:col-span-6"
                >
                  <CaseStudyVisual
                    project={featuredProject}
                    index={0}
                    large
                  />
                </button>

                <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-muted-foreground">
                      <span>{featuredProject.organization}</span>
                      <span className="mx-1.5 text-border" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {featuredProject.period}
                      </span>
                    </p>

                    <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                      <button
                        type="button"
                        onClick={() => openCaseStudy(featuredProject.id)}
                        className="text-left transition-colors hover:text-primary cursor-pointer"
                      >
                        {featuredProject.title}
                      </button>
                    </h3>

                    <p className="text-[15px] leading-relaxed text-muted-foreground">
                      {featuredProject.summary}
                    </p>

                    {featuredProject.outcomes[0] && (
                      <p className="border-t border-border pt-4 text-sm leading-relaxed text-foreground">
                        {featuredProject.outcomes[0]}
                      </p>
                    )}

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {featuredProject.techStack.slice(0, 8).join(' · ')}
                      {featuredProject.techStack.length > 8
                        ? ` · +${featuredProject.techStack.length - 8}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => openCaseStudy(featuredProject.id)}
                      className="text-foreground hover:text-primary"
                    >
                      <span>Read full case study</span>
                      <ArrowUpRight className="size-4" />
                    </Button>

                    {ownerToken && (
                      <div className="flex items-center gap-1 no-print">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-foreground"
                          onClick={() => handleEditProject(featuredProject.id)}
                          aria-label={`Edit ${featuredProject.title}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteProject(featuredProject.id)}
                          aria-label={`Delete ${featuredProject.title}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {gridProjects.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {gridProjects.map((project, idx) => (
                  <Card
                    key={project.id}
                    className="group p-6 transition-colors duration-150 hover:border-foreground/25"
                  >
                    <button
                      type="button"
                      onClick={() => openCaseStudy(project.id)}
                      className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg cursor-pointer"
                    >
                      <CaseStudyVisual
                        project={project}
                        index={showFeaturedSpotlight ? idx + 1 : idx}
                      />
                    </button>

                    <CardHeader className="gap-2 pt-1">
                      <p className="text-xs text-muted-foreground leading-snug">
                        <span>{project.organization}</span>
                        <span className="mx-1.5 text-border" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">
                          {project.period}
                        </span>
                      </p>
                      <CardTitle className="font-serif text-2xl font-medium tracking-tight text-foreground">
                        <button
                          type="button"
                          onClick={() => openCaseStudy(project.id)}
                          className="text-left transition-colors hover:text-primary cursor-pointer"
                        >
                          {project.title}
                        </button>
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="gap-4">
                      <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
                        {project.summary}
                      </p>

                      {project.outcomes[0] && (
                        <p className="border-t border-border pt-3 text-xs leading-relaxed text-foreground">
                          {project.outcomes[0]}
                        </p>
                      )}

                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {project.techStack.slice(0, 6).join(' · ')}
                        {project.techStack.length > 6
                          ? ` · +${project.techStack.length - 6}`
                          : ''}
                      </p>
                    </CardContent>

                    <CardFooter className="justify-between border-t border-border pt-4">
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => openCaseStudy(project.id)}
                        className="text-foreground hover:text-primary"
                      >
                        <span>Read case study</span>
                        <ArrowUpRight className="size-3.5" />
                      </Button>

                      {ownerToken && (
                        <div className="flex items-center gap-1 no-print">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-foreground"
                            onClick={() => handleEditProject(project.id)}
                            aria-label={`Edit ${project.title}`}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteProject(project.id)}
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
