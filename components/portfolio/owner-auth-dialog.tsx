'use client';

import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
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
import { Skeleton } from '@/components/ui/skeleton';
import {
  fetchOwnerStatus,
  loginOwner,
  setupOwnerPasscode,
} from '@/lib/api/owner';
import { queryKeys } from '@/lib/query-keys';
import { useUiStore } from '@/stores/use-ui-store';

export function OwnerAuthDialog() {
  const queryClient = useQueryClient();
  const isOwnerDialogOpen = useUiStore((state) => state.isOwnerDialogOpen);
  const pendingOwnerAction = useUiStore((state) => state.pendingOwnerAction);
  const ownerToken = useUiStore((state) => state.ownerToken);
  const closeOwnerDialog = useUiStore((state) => state.closeOwnerDialog);
  const setOwnerToken = useUiStore((state) => state.setOwnerToken);
  const openCreateEditor = useUiStore((state) => state.openCreateEditor);
  const openEditEditor = useUiStore((state) => state.openEditEditor);
  const openDeleteConfirm = useUiStore((state) => state.openDeleteConfirm);
  const openInbox = useUiStore((state) => state.openInbox);

  const [passcode, setPasscode] = React.useState('');
  const [confirmPasscode, setConfirmPasscode] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);

  const { data: status, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.owner.status(Boolean(ownerToken)),
    queryFn: () => fetchOwnerStatus(ownerToken),
    enabled: isOwnerDialogOpen,
  });

  const completeUnlock = (token: string, message: string) => {
    const nextAction = pendingOwnerAction;
    setOwnerToken(token);
    setPasscode('');
    setConfirmPasscode('');
    setFormError(null);
    queryClient.invalidateQueries({ queryKey: queryKeys.owner.all });
    toast.success(message);
    closeOwnerDialog();

    if (nextAction === 'create') {
      openCreateEditor();
    } else if (nextAction === 'inbox') {
      openInbox();
    } else if (nextAction && nextAction.type === 'edit') {
      openEditEditor(nextAction.projectId);
    } else if (nextAction && nextAction.type === 'delete') {
      openDeleteConfirm(nextAction.projectId);
    }
  };

  const setupMutation = useMutation({
    mutationFn: (value: string) => setupOwnerPasscode(value),
    onSuccess: (session) =>
      completeUnlock(session.token, 'Owner passcode created and editing unlocked.'),
    onError: (err: Error) => setFormError(err.message),
  });

  const loginMutation = useMutation({
    mutationFn: (value: string) => loginOwner(value),
    onSuccess: (session) =>
      completeUnlock(session.token, 'Owner editing unlocked for this session.'),
    onError: (err: Error) => setFormError(err.message),
  });

  const isSetup = status?.mode === 'unconfigured';
  const isBusy = setupMutation.isPending || loginMutation.isPending;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (isSetup) {
      if (passcode.length < 6) {
        setFormError('Choose a passcode of at least 6 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setFormError('Passcodes do not match.');
        return;
      }
      setupMutation.mutate(passcode);
      return;
    }

    if (!passcode.trim()) {
      setFormError('Please enter your owner passcode.');
      return;
    }
    loginMutation.mutate(passcode);
  };

  return (
    <Dialog
      open={isOwnerDialogOpen}
      onOpenChange={(open) => {
        if (!open) {
          setPasscode('');
          setConfirmPasscode('');
          setFormError(null);
          closeOwnerDialog();
        }
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Lock className="size-3.5" />
            <span>Owner access</span>
          </div>
          <DialogTitle>
            {isSetup ? 'Set owner passcode' : 'Unlock project editing'}
          </DialogTitle>
          <DialogDescription>
            {isSetup
              ? 'Create a passcode to protect editing and inbox access.'
              : 'Enter your passcode to manage projects and view inquiries.'}
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex flex-col gap-3 py-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {isError && (
          <div className="flex flex-col gap-3 py-2 text-sm text-muted-foreground">
            <p>Unable to verify owner status right now.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="owner-passcode">
                {isSetup ? 'New passcode' : 'Passcode'}
              </Label>
              <Input
                id="owner-passcode"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                placeholder={isSetup ? 'At least 6 characters' : 'Enter passcode'}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                disabled={isBusy}
                required
              />
            </div>

            {isSetup && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="owner-passcode-confirm">Confirm passcode</Label>
                <Input
                  id="owner-passcode-confirm"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter passcode"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  disabled={isBusy}
                  required
                />
              </div>
            )}

            {formError && (
              <p
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {formError}
              </p>
            )}

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => closeOwnerDialog()}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isBusy}>
                {isBusy
                  ? isSetup
                    ? 'Saving...'
                    : 'Unlocking...'
                  : isSetup
                    ? 'Save & unlock'
                    : 'Unlock'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
