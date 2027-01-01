'use client';

import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PROFILE } from '@/lib/resume-data';
import { useUiStore } from '@/stores/use-ui-store';

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#resume', label: 'Resume' },
  { href: '#contact', label: 'Contact' },
];

export function SiteHeader() {
  const openResumeDialog = useUiStore((state) => state.openResumeDialog);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#top"
          className="font-serif text-lg font-medium tracking-tight text-foreground whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          {PROFILE.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-muted-foreground"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-foreground underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <Button
          size="sm"
          onClick={openResumeDialog}
          className="shrink-0"
        >
          <Download className="size-3.5" />
          <span>Download Resume</span>
        </Button>
      </div>
    </header>
  );
}
