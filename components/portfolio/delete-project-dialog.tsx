'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ApiError } from '@/lib/api/client';
import { deleteProject, fetchProjects } from '@/lib/api/projects';
import { queryKeys } from '@/lib/query-keys';
import { useUiStore } from '@/stores/use-ui-store';

export function DeleteProjectDialog() {
  const queryClient = useQueryClient();
  const deletingProjectId = useUiStore((state) => state.deletingProjectId);
  const ownerToken = useUiStore((state) => state.ownerToken);
  const closeDeleteConfirm = useUiStore((state) => state.closeDeleteConfirm);
  const clearOwnerSession = useUiStore((state) => state.clearOwnerSession);
  const openOwnerDialog = useUiStore((state) => state.openOwnerDialog);

  const { data: projects = [] } = useQuery({
    queryKey: queryKeys.projects.list(),
    queryFn: fetchProjects,
  });

  const project =
    deletingProjectId !== null
      ? projects.find((item) => item.id === deletingProjectId) ?? null
      : null;

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      deleteProject({ id, token: ownerToken ?? '' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      toast.success('Project removed from showcase.');
      closeDeleteConfirm();
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        const targetId = deletingProjectId;
        clearOwnerSession();
        toast.error('Your editing session expired. Please unlock again.');
        if (targetId !== null) {
          openOwnerDialog({ type: 'delete', projectId: targetId });
        }
        return;
      }
      toast.error(
        err instanceof Error ? err.message : 'Unable to delete project.'
      );
    },
  });

  return (
    <AlertDialog
      open={Boolean(project)}
      onOpenChange={(open) => {
        if (!open) closeDeleteConfirm();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>
            {project
              ? `This will permanently remove "${project.title}" from the showcase.`
              : 'This action cannot be undone.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={deleteMutation.isPending || !project}
            onClick={(event) => {
              event.preventDefault();
              if (project) {
                deleteMutation.mutate(project.id);
              }
            }}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete project'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
