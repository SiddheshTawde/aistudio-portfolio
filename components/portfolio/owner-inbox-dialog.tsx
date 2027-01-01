'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Inbox, Mail, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api/client';
import { deleteOwnerMessage, fetchOwnerMessages } from '@/lib/api/owner';
import { queryKeys } from '@/lib/query-keys';
import { ROLE_FOCUS_OPTIONS } from '@/lib/resume-data';
import { useUiStore } from '@/stores/use-ui-store';

function getRoleLabel(roleFocus: string): string | null {
  if (roleFocus === 'base') return null;
  return (
    ROLE_FOCUS_OPTIONS.find((opt) => opt.id === roleFocus)?.shortLabel ?? null
  );
}

export function OwnerInboxDialog() {
  const queryClient = useQueryClient();
  const isInboxOpen = useUiStore((state) => state.isInboxOpen);
  const ownerToken = useUiStore((state) => state.ownerToken);
  const closeInbox = useUiStore((state) => state.closeInbox);
  const clearOwnerSession = useUiStore((state) => state.clearOwnerSession);
  const openOwnerDialog = useUiStore((state) => state.openOwnerDialog);

  const {
    data: messages = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: queryKeys.owner.messages(Boolean(ownerToken)),
    queryFn: () => fetchOwnerMessages(ownerToken ?? ''),
    enabled: isInboxOpen && Boolean(ownerToken),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      deleteOwnerMessage({ id, token: ownerToken ?? '' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.owner.all });
      toast.success('Inquiry deleted.');
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        clearOwnerSession();
        toast.error('Your session expired. Please unlock again.');
        openOwnerDialog('inbox');
        return;
      }
      toast.error(
        err instanceof Error ? err.message : 'Unable to delete message.'
      );
    },
  });

  return (
    <Dialog
      open={isInboxOpen}
      onOpenChange={(open) => {
        if (!open) closeInbox();
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Inbox className="size-3.5" />
            <span>Private owner inbox</span>
          </div>
          <DialogTitle>Contact inquiries</DialogTitle>
          <DialogDescription>
            Inquiries submitted through the contact form.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex flex-col gap-3 py-2">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 rounded-lg border border-border p-4"
              >
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-start gap-3 py-6 text-sm text-muted-foreground">
            <p>Unable to load your saved inquiries right now.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className="size-3.5" />
              <span>Retry</span>
            </Button>
          </div>
        )}

        {!isLoading && !isError && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border bg-secondary/40 px-6 py-12 text-center">
            <Inbox className="size-6 text-muted-foreground" />
            <p className="font-serif text-lg text-foreground">No inquiries yet</p>
            <p className="text-sm text-muted-foreground">
              Messages sent via the Contact section will appear here.
            </p>
          </div>
        )}

        {!isLoading && !isError && messages.length > 0 && (
          <div className="flex flex-col divide-y divide-border border-t border-b border-border">
            {messages.map((msg) => (
              <article key={msg.id} className="flex flex-col gap-3 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="font-medium text-foreground">
                      {msg.subject}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-foreground">{msg.name}</span>
                      <span className="mx-1.5 text-border" aria-hidden="true">
                        ·
                      </span>
                      <a
                        href={`mailto:${msg.email}`}
                        className="hover:text-primary underline-offset-4 hover:underline"
                      >
                        {msg.email}
                      </a>
                      {getRoleLabel(msg.roleFocus) && (
                        <>
                          <span className="mx-1.5 text-border" aria-hidden="true">
                            ·
                          </span>
                          <span>{getRoleLabel(msg.roleFocus)}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-foreground"
                    >
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                        aria-label={`Reply to ${msg.name}`}
                      >
                        <Mail className="size-3.5" />
                      </a>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-destructive"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(msg.id)}
                      aria-label={`Delete inquiry from ${msg.name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <Separator className="opacity-50" />

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {msg.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
