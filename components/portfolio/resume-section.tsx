'use client';

import * as React from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PROFILE } from '@/lib/resume-data';
import { useUiStore } from '@/stores/use-ui-store';

export function ResumeSection() {
  const openResumeDialog = useUiStore((state) => state.openResumeDialog);
  const [copied, setCopied] = React.useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      toast.success('Email address copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(`Email: ${PROFILE.email}`);
    }
  };

  return (
    <section
      id="resume"
      className="border-t border-border py-14 lg:py-16 no-print"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-1">
          <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            Resume
          </h2>
          <p className="text-sm text-muted-foreground">
            {PROFILE.headline} · {PROFILE.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={openResumeDialog}>
            <Download className="size-4" />
            <span>Download Resume</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyEmail}
            className="text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="size-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Copy email</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
