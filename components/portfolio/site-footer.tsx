import { PROFILE } from '@/lib/resume-data';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-10 no-print">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row sm:items-center lg:px-8">
        <p>
          © {year} {PROFILE.name}
          <span className="mx-2 text-border" aria-hidden="true">
            ·
          </span>
          {PROFILE.location}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
          >
            GitHub
          </a>
          <a
            href={`mailto:${PROFILE.email}`}
            className="transition-colors hover:text-foreground underline-offset-4 hover:underline"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
