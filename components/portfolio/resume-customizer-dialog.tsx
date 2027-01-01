'use client';

import * as React from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
} from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { generateTailoredResumePdf } from '@/lib/api/resume';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import { useUiStore } from '@/stores/use-ui-store';
import type { GenerateResumeResponse } from '@/lib/types';

const ROLE_PRESETS = [
  'Senior Front-End Engineer',
  'Full-Stack Engineer',
  'Applied AI Engineer',
  'Staff UI Architect',
];

function triggerPdfDownload(pdfBase64: string, filename: string) {
  const binary = window.atob(pdfBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function defaultRoleForFocus(roleFocus: string): string {
  switch (roleFocus) {
    case 'frontend':
      return 'Senior Front-End Engineer';
    case 'fullstack':
      return 'Senior Full-Stack Engineer';
    case 'ai':
      return 'Applied AI Engineer';
    default:
      return '';
  }
}

export function ResumeCustomizerDialog() {
  const isResumeDialogOpen = useUiStore((state) => state.isResumeDialogOpen);
  const closeResumeDialog = useUiStore((state) => state.closeResumeDialog);
  const roleFocus = usePreferencesStore((state) => state.roleFocus);

  const [targetRole, setTargetRole] = React.useState('');
  const [jobDescription, setJobDescription] = React.useState('');
  const [formError, setFormError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<GenerateResumeResponse | null>(
    null
  );

  const mutation = useMutation({
    mutationFn: generateTailoredResumePdf,
    onSuccess: (data) => {
      setResult(data);
      setFormError(null);
      triggerPdfDownload(data.pdfBase64, data.filename);
      toast.success('Resume downloaded.');
    },
    onError: (err: Error) => {
      setFormError(err.message);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (open) {
      if (!targetRole && roleFocus !== 'base') {
        setTargetRole(defaultRoleForFocus(roleFocus));
      }
      return;
    }
    setFormError(null);
    closeResumeDialog();
  };

  const handleGenerate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const cleanedRole = targetRole.trim();
    if (cleanedRole.length < 2) {
      setFormError('Enter a target role title to continue.');
      return;
    }

    mutation.mutate({
      targetRole: cleanedRole,
      jobDescription: jobDescription.trim(),
    });
  };

  return (
    <Dialog open={isResumeDialogOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {result ? 'Resume Ready' : 'Download Resume'}
          </DialogTitle>
          <DialogDescription>
            {result
              ? result.filename
              : 'Enter the role you are hiring for, and optionally paste the job description.'}
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="flex flex-col gap-5">
            <div className="flex items-start gap-3 rounded-lg border border-border bg-secondary/45 p-4">
              <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {result.tailoredResume.headline}
                </p>
                <p className="text-xs text-muted-foreground">
                  {result.filename}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <h3 className="text-xs font-medium text-muted-foreground">
                Summary
              </h3>
              <p className="text-sm leading-relaxed text-foreground">
                {result.tailoredResume.summary}
              </p>
            </div>

            {result.tailoredResume.matchedKeywords.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">
                  Relevant skills
                </h3>
                <p className="text-sm text-foreground">
                  {result.tailoredResume.matchedKeywords.join(' · ')}
                </p>
              </div>
            )}

            <Separator />

            <div className="flex flex-col gap-3 max-h-56 overflow-y-auto pr-1">
              {result.tailoredResume.experience.map((exp) => (
                <div key={exp.id} className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground">
                      {exp.role}, {exp.company}
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {exp.bullets[0]}
                  </p>
                </div>
              ))}
            </div>

            <DialogFooter className="pt-2 sm:justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setResult(null)}
              >
                <ArrowLeft className="size-4" />
                <span>Edit role</span>
              </Button>
              <Button
                type="button"
                onClick={() => {
                  triggerPdfDownload(result.pdfBase64, result.filename);
                  toast.success('Resume downloaded.');
                }}
              >
                <Download className="size-4" />
                <span>Download PDF</span>
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Role presets
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {ROLE_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    size="sm"
                    variant={targetRole === preset ? 'default' : 'outline'}
                    onClick={() => {
                      setTargetRole(preset);
                      setFormError(null);
                    }}
                    disabled={mutation.isPending}
                  >
                    {preset}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="custom-target-role">Target role</Label>
              <Input
                id="custom-target-role"
                placeholder="Senior Front-End Engineer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                disabled={mutation.isPending}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="custom-job-description">
                Job description (optional)
              </Label>
              <Textarea
                id="custom-job-description"
                rows={5}
                placeholder="Paste the role description or key requirements."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                disabled={mutation.isPending}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {formError}
              </p>
            )}

            <DialogFooter className="pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={closeResumeDialog}
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="size-4" />
                    <span>Download</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
