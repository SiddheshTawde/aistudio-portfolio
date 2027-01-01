'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/lib/api/client';
import {
  createProject,
  fetchProjects,
  updateProject,
} from '@/lib/api/projects';
import { queryKeys } from '@/lib/query-keys';
import { projectPayloadSchema } from '@/lib/validation';
import { useUiStore } from '@/stores/use-ui-store';
import type { Project, ProjectCategory, ProjectPayload } from '@/lib/types';

const CATEGORY_CHOICES: { id: ProjectCategory; label: string }[] = [
  { id: 'frontend', label: 'Front-End' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'ai', label: 'Applied AI' },
];

interface DraftState {
  title: string;
  subtitle: string;
  organization: string;
  period: string;
  roleFocus: ProjectCategory[];
  summary: string;
  challenge: string;
  architecture: string;
  outcomesText: string;
  techStackText: string;
  liveUrl: string;
  repoUrl: string;
  sortOrder: string;
  featured: boolean;
}

function buildInitialDraft(existingProject: Project | null): DraftState {
  if (!existingProject) {
    return {
      title: '',
      subtitle: '',
      organization: 'Personal project',
      period: new Date().getFullYear().toString(),
      roleFocus: ['frontend'],
      summary: '',
      challenge: '',
      architecture: '',
      outcomesText: '',
      techStackText: '',
      liveUrl: '',
      repoUrl: '',
      sortOrder: '10',
      featured: false,
    };
  }

  return {
    title: existingProject.title,
    subtitle: existingProject.subtitle,
    organization: existingProject.organization,
    period: existingProject.period,
    roleFocus: [...existingProject.roleFocus],
    summary: existingProject.summary,
    challenge: existingProject.challenge,
    architecture: existingProject.architecture,
    outcomesText: existingProject.outcomes.join('\n'),
    techStackText: existingProject.techStack.join(', '),
    liveUrl: existingProject.liveUrl ?? '',
    repoUrl: existingProject.repoUrl ?? '',
    sortOrder: String(existingProject.sortOrder),
    featured: existingProject.featured,
  };
}

function ProjectEditorForm({
  existingProject,
}: {
  existingProject: Project | null;
}) {
  const queryClient = useQueryClient();
  const ownerToken = useUiStore((state) => state.ownerToken);
  const closeEditor = useUiStore((state) => state.closeEditor);
  const clearOwnerSession = useUiStore((state) => state.clearOwnerSession);
  const openOwnerDialog = useUiStore((state) => state.openOwnerDialog);

  const [draft, setDraft] = React.useState<DraftState>(() =>
    buildInitialDraft(existingProject)
  );
  const [formError, setFormError] = React.useState<string | null>(null);

  const handleAuthExpired = () => {
    clearOwnerSession();
    toast.error('Your editing session expired. Please unlock again.');
    openOwnerDialog(
      existingProject
        ? { type: 'edit', projectId: existingProject.id }
        : 'create'
    );
  };

  const createMutation = useMutation({
    mutationFn: (payload: ProjectPayload) =>
      createProject({ payload, token: ownerToken ?? '' }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      toast.success(`Added "${created.title}" to your showcase.`);
      closeEditor();
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setFormError(
        err instanceof Error ? err.message : 'Unable to save project.'
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: (params: { id: number; payload: ProjectPayload }) =>
      updateProject({ ...params, token: ownerToken ?? '' }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      toast.success(`Updated "${updated.title}".`);
      closeEditor();
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setFormError(
        err instanceof Error ? err.message : 'Unable to update project.'
      );
    },
  });

  const toggleCategory = (category: ProjectCategory) => {
    setDraft((prev) => {
      const has = prev.roleFocus.includes(category);
      if (has && prev.roleFocus.length === 1) return prev;
      return {
        ...prev,
        roleFocus: has
          ? prev.roleFocus.filter((item) => item !== category)
          : [...prev.roleFocus, category],
      };
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const outcomes = draft.outcomesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const techStack = draft.techStackText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const parsedOrder = Number.parseInt(draft.sortOrder, 10);

    const candidate: ProjectPayload = {
      title: draft.title,
      subtitle: draft.subtitle,
      organization: draft.organization,
      period: draft.period,
      roleFocus: draft.roleFocus,
      summary: draft.summary,
      challenge: draft.challenge,
      architecture: draft.architecture,
      outcomes,
      techStack,
      liveUrl: draft.liveUrl.trim() || null,
      repoUrl: draft.repoUrl.trim() || null,
      featured: draft.featured,
      sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : 100,
    };

    const validated = projectPayloadSchema.safeParse(candidate);
    if (!validated.success) {
      const firstIssue = validated.error.issues[0];
      setFormError(firstIssue?.message ?? 'Please check your project details.');
      return;
    }

    if (existingProject) {
      updateMutation.mutate({
        id: existingProject.id,
        payload: validated.data,
      });
    } else {
      createMutation.mutate(validated.data);
    }
  };

  const isBusy = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-title">Title</Label>
          <Input
            id="project-title"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="e.g. Accessibility Review Agent"
            disabled={isBusy}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-subtitle">Subtitle</Label>
          <Input
            id="project-subtitle"
            value={draft.subtitle}
            onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
            placeholder="Short positioning line"
            disabled={isBusy}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-org">Organization / context</Label>
          <Input
            id="project-org"
            value={draft.organization}
            onChange={(e) =>
              setDraft({ ...draft, organization: e.target.value })
            }
            placeholder="Company, client, or open source"
            disabled={isBusy}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-period">Timeframe</Label>
          <Input
            id="project-period"
            value={draft.period}
            onChange={(e) => setDraft({ ...draft, period: e.target.value })}
            placeholder="e.g. 2025 – Present"
            disabled={isBusy}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Focus areas</Label>
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_CHOICES.map((cat) => {
            const active = draft.roleFocus.includes(cat.id);
            return (
              <Button
                key={cat.id}
                type="button"
                size="sm"
                variant={active ? 'default' : 'outline'}
                onClick={() => toggleCategory(cat.id)}
                disabled={isBusy}
              >
                {cat.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-summary">Summary</Label>
        <Textarea
          id="project-summary"
          rows={2}
          value={draft.summary}
          onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          placeholder="Concise overview shown on the showcase card."
          disabled={isBusy}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-challenge">Context & challenge</Label>
        <Textarea
          id="project-challenge"
          rows={2}
          value={draft.challenge}
          onChange={(e) => setDraft({ ...draft, challenge: e.target.value })}
          placeholder="What problem needed solving?"
          disabled={isBusy}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-architecture">Architecture & delivery</Label>
        <Textarea
          id="project-architecture"
          rows={3}
          value={draft.architecture}
          onChange={(e) =>
            setDraft({ ...draft, architecture: e.target.value })
          }
          placeholder="How you designed, built, and shipped the solution."
          disabled={isBusy}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="project-outcomes">Outcomes (one per line)</Label>
        <Textarea
          id="project-outcomes"
          rows={3}
          value={draft.outcomesText}
          onChange={(e) =>
            setDraft({ ...draft, outcomesText: e.target.value })
          }
          placeholder="Cut build time by 45%..."
          disabled={isBusy}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="flex flex-col gap-1.5 sm:col-span-3">
          <Label htmlFor="project-stack">Technologies (comma separated)</Label>
          <Input
            id="project-stack"
            value={draft.techStackText}
            onChange={(e) =>
              setDraft({ ...draft, techStackText: e.target.value })
            }
            placeholder="React, TypeScript, FastAPI, Docker"
            disabled={isBusy}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-order">Sort order</Label>
          <Input
            id="project-order"
            type="number"
            min={0}
            max={999}
            value={draft.sortOrder}
            onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })}
            disabled={isBusy}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-live-url">Live URL (optional)</Label>
          <Input
            id="project-live-url"
            type="url"
            value={draft.liveUrl}
            onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
            placeholder="https://example.com"
            disabled={isBusy}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="project-repo-url">Repository URL (optional)</Label>
          <Input
            id="project-repo-url"
            type="url"
            value={draft.repoUrl}
            onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
            placeholder="https://github.com/SiddheshTawde/..."
            disabled={isBusy}
          />
        </div>
      </div>

      {formError && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {formError}
        </p>
      )}

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => closeEditor()}
          disabled={isBusy}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy
            ? 'Saving...'
            : existingProject
              ? 'Save changes'
              : 'Create project'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProjectEditorDialog() {
  const isEditorOpen = useUiStore((state) => state.isEditorOpen);
  const editingProjectId = useUiStore((state) => state.editingProjectId);
  const closeEditor = useUiStore((state) => state.closeEditor);

  const { data: projects = [] } = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: fetchProjects,
  });

  const existingProject =
    editingProjectId !== null
      ? projects.find((item) => item.id === editingProjectId) ?? null
      : null;

  return (
    <Dialog
      open={isEditorOpen}
      onOpenChange={(open) => {
        if (!open) closeEditor();
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {existingProject ? 'Edit project' : 'Add project'}
          </DialogTitle>
          <DialogDescription>
            Updates appear immediately in the project showcase.
          </DialogDescription>
        </DialogHeader>

        {isEditorOpen && (
          <ProjectEditorForm
            key={existingProject ? `edit-${existingProject.id}` : 'create-new'}
            existingProject={existingProject}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
