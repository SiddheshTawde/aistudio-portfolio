'use client';

import * as React from 'react';
import { Check, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  EXPERIENCE_ROLES,
  PROFILE,
  ROLE_FOCUS_OPTIONS,
  SKILL_GROUPS,
} from '@/lib/resume-data';
import { usePreferencesStore } from '@/stores/use-preferences-store';
import type { RoleFocus } from '@/lib/types';

export function ExperienceSection() {
  const roleFocus = usePreferencesStore((state) => state.roleFocus);
  const setRoleFocus = usePreferencesStore((state) => state.setRoleFocus);
  const [copiedRoleLink, setCopiedRoleLink] = React.useState(false);

  const activeMeta =
    ROLE_FOCUS_OPTIONS.find((opt) => opt.id === roleFocus) ??
    ROLE_FOCUS_OPTIONS[0];

  const { totalBullets, matchedBullets } = React.useMemo(() => {
    let total = 0;
    let matched = 0;
    for (const role of EXPERIENCE_ROLES) {
      for (const bullet of role.bullets) {
        total += 1;
        if (roleFocus === 'base' || bullet.tags.includes(roleFocus)) {
          matched += 1;
        }
      }
    }
    return { totalBullets: total, matchedBullets: matched };
  }, [roleFocus]);

  const orderedSkillGroups = React.useMemo(() => {
    if (roleFocus === 'base') return SKILL_GROUPS;
    return [...SKILL_GROUPS].sort((a, b) => {
      const aMatch = a.tags.includes(roleFocus) ? 0 : 1;
      const bMatch = b.tags.includes(roleFocus) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [roleFocus]);

  const handleCopyRoleLink = async () => {
    try {
      const url = new URL('/', window.location.origin);
      if (roleFocus !== 'base') {
        url.searchParams.set('role', roleFocus);
      }
      await navigator.clipboard.writeText(url.toString());
      setCopiedRoleLink(true);
      toast.success('Link copied.');
      window.setTimeout(() => setCopiedRoleLink(false), 2000);
    } catch {
      toast.error('Unable to copy link.');
    }
  };

  return (
    <section
      id="experience"
      className="border-t border-border py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col gap-3 max-w-2xl">
          <h2 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl [text-wrap:balance]">
            Experience & technical skills
          </h2>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Filter emphasis by discipline to review relevant experience and
            skills.
          </p>
        </div>

        {/* Dedicated, clearly labeled editorial underline lens + share/print actions */}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4 no-print">
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <span className="text-xs font-medium text-muted-foreground">
              Filter highlights
            </span>
            <Tabs
              value={roleFocus}
              onValueChange={(value) => setRoleFocus(value as RoleFocus)}
            >
              <TabsList aria-label="Filter experience highlights by discipline">
                {ROLE_FOCUS_OPTIONS.map((option) => (
                  <TabsTrigger key={option.id} value={option.id}>
                    {option.shortLabel}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-wrap items-center gap-3 pb-2">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {roleFocus === 'base'
                ? `${totalBullets} accomplishments`
                : `${matchedBullets} of ${totalBullets} highlighted`}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyRoleLink}
              className="text-muted-foreground hover:text-foreground h-8"
            >
              {copiedRoleLink ? (
                <>
                  <Check className="size-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="size-3.5" />
                  <span>Copy link</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Chronological Experience Ledger */}
        <div className="mt-2 flex flex-col divide-y divide-border border-b border-border">
          {EXPERIENCE_ROLES.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12 lg:gap-12"
            >
              <div className="flex flex-col gap-1 lg:col-span-4">
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {item.period}
                </span>
                <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground mt-1.5">
                  {item.company}
                </h3>
                <p className="text-sm font-medium text-foreground">
                  {item.role}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground mt-1">
                  {item.context}
                  <span className="mx-1.5 text-border" aria-hidden="true">
                    ·
                  </span>
                  {item.location}
                </p>
              </div>

              <ul className="flex flex-col gap-3.5 lg:col-span-8">
                {item.bullets.map((bullet, bulletIdx) => {
                  const isHighlighted =
                    roleFocus === 'base' || bullet.tags.includes(roleFocus);
                  const isDimmed = roleFocus !== 'base' && !isHighlighted;
                  return (
                    <li
                      key={`${item.id}-${bulletIdx}`}
                      className={
                        isDimmed
                          ? 'flex items-start gap-3.5 rounded-md px-3 py-1.5 -mx-3 text-[15px] leading-[1.65] text-muted-foreground/55 transition-colors duration-200'
                          : roleFocus !== 'base'
                            ? 'flex items-start gap-3.5 rounded-md bg-accent/55 px-3 py-1.5 -mx-3 text-[15px] leading-[1.65] text-foreground transition-colors duration-200'
                            : 'flex items-start gap-3.5 px-3 py-1 -mx-3 text-[15px] leading-[1.65] text-foreground transition-colors duration-200'
                      }
                    >
                      <span
                        className={
                          isDimmed
                            ? 'font-mono text-xs text-muted-foreground/45 tabular-nums pt-1.5 shrink-0'
                            : 'font-mono text-xs text-primary tabular-nums pt-1.5 shrink-0'
                        }
                      >
                        {String(bulletIdx + 1).padStart(2, '0')}
                      </span>
                      <span>{bullet.text}</span>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>

        {/* Technical Skills Ledger */}
        <div className="mt-16">
          <div className="flex flex-col gap-1.5 mb-8">
            <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground">
              Technical skills
            </h3>
            <p className="text-sm text-muted-foreground">
              {roleFocus === 'base'
                ? 'Core technologies across front-end architecture, back-end APIs, applied AI, cloud, and testing.'
                : `Prioritized with ${activeMeta.shortLabel} skill groups listed first.`}
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-border border-t border-b border-border">
            {orderedSkillGroups.map((group) => {
              const isMatch =
                roleFocus === 'base' || group.tags.includes(roleFocus);
              return (
                <div
                  key={group.id}
                  className={
                    isMatch
                      ? 'grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-8 transition-opacity duration-200'
                      : 'grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-8 opacity-55 transition-opacity duration-200'
                  }
                >
                  <div className="text-sm font-medium text-foreground sm:col-span-3">
                    {group.title}
                  </div>
                  <div className="text-sm leading-relaxed text-muted-foreground sm:col-span-9">
                    {group.items.join(' · ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Education Row */}
        <div className="mt-12 grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-baseline sm:gap-8">
          <div className="text-sm font-medium text-foreground sm:col-span-3">
            Education
          </div>
          <div className="flex flex-col gap-1 sm:col-span-9">
            <p className="text-sm font-medium text-foreground">
              {PROFILE.education.degree}
            </p>
            <p className="text-sm text-muted-foreground">
              {PROFILE.education.institution}
              <span className="mx-2 text-border" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums">
                {PROFILE.education.period}
              </span>
              <span className="mx-2 text-border" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums">
                {PROFILE.education.score}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
