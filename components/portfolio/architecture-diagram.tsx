'use client';

import * as React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DiagramNode {
  id: string;
  layer: string;
  title: string;
  tech: string;
  detail: string;
  impact: string;
}

function getProjectNodes(project: Project): DiagramNode[] {
  if (project.slug === 'us-bank-smb-banking-portal') {
    return [
      {
        id: 'monorepo',
        layer: '01 · Workspace',
        title: 'Turborepo & 7 Apps',
        tech: 'React · TypeScript',
        detail:
          'Shared monorepo uniting 7 React and TypeScript applications with consistent linting, typed contracts, and cached task execution across parallel squads.',
        impact: 'Coordinated multi-team delivery',
      },
      {
        id: 'mfe',
        layer: '02 · Composition',
        title: 'Host Shell + 19 MFEs',
        tech: 'Module Federation',
        detail:
          'Runtime federation composes 19 independently deployable micro-frontends inside one unified SMB banking shell without cross-team release lockstep.',
        impact: '19 federated modules',
      },
      {
        id: 'design-system',
        layer: '03 · UI System',
        title: 'Shield Component Library',
        tech: 'shadcn/ui · Radix · Tailwind v4',
        detail:
          'Reusable, accessible banking UI primitives shared across every micro-frontend, eliminating duplicated forms, modals, and layout drift.',
        impact: '−35% UI build effort',
      },
      {
        id: 'tooling',
        layer: '04 · Build & Test',
        title: 'Vite 8 & Vitest 4',
        tech: 'Rolldown bundler',
        detail:
          'Upgraded application build and unit testing pipelines to Vite 8 (Rolldown) and Vitest 4 for dramatically faster local feedback and CI execution.',
        impact: '−45% build · −30% tests',
      },
      {
        id: 'ai',
        layer: '05 · Applied AI',
        title: 'CRAFT & Review Agents',
        tech: 'Copilot · Claude Code · MCP',
        detail:
          'Automated agents compare UI against Figma specs, verify responsive layouts, patch accessibility gaps, and review merge requests before human sign-off.',
        impact: '12 hrs saved weekly · −30% cycle',
      },
      {
        id: 'delivery',
        layer: '06 · Runtime',
        title: 'Hardened Docker & CI',
        tech: 'CSP · HSTS · GitLab CI',
        detail:
          'Non-root Docker images with Content Security Policy, HSTS, and runtime env config deploy one artifact per environment across per-app GitLab CI pipelines.',
        impact: '−40% pipeline duration',
      },
    ];
  }

  if (project.slug === 'applied-materials-equipment-analytics') {
    return [
      {
        id: 'sources',
        layer: '01 · Data Sources',
        title: 'Equipment Telemetry',
        tech: 'Process & sensor streams',
        detail:
          'High-volume semiconductor equipment logs and diagnostic parameters captured across global fabrication tools used by 500+ engineers.',
        impact: '500+ global engineers',
      },
      {
        id: 'api',
        layer: '02 · Service Layer',
        title: 'FastAPI Services',
        tech: 'Python · REST · GraphQL',
        detail:
          'Typed Python FastAPI microservices unifying REST and GraphQL queries with response tuning to serve dense engineering datasets reliably.',
        impact: '−35% p95 response time',
      },
      {
        id: 'state',
        layer: '03 · App State',
        title: 'Modular Workspace UI',
        tech: 'React · Redux · TypeScript',
        detail:
          'Predictable TypeScript and Redux client architecture managing filters, synchronized cross-chart selections, and multi-parameter comparisons.',
        impact: '−25% defect turnaround',
      },
      {
        id: 'viz',
        layer: '04 · Visualization',
        title: 'D3.js High-Density Plots',
        tech: 'D3.js · Canvas/SVG',
        detail:
          'Custom interactive D3.js charts engineered to stay smooth while exploring over 100K equipment and process telemetry points.',
        impact: '100K+ pts · −40% analysis',
      },
      {
        id: 'qa',
        layer: '05 · Verification',
        title: 'Playwright E2E Suite',
        tech: 'Automated critical flows',
        detail:
          'End-to-end automated regression checks covering core equipment workflows across releases, freeing engineers from manual verification.',
        impact: '40% → 80% coverage · −60% QA',
      },
    ];
  }

  if (project.slug === 'thebpr-visual-sop-platform') {
    return [
      {
        id: 'clients',
        layer: '01 · Clients',
        title: 'Desktop, Tablet & Mobile',
        tech: 'Responsive UI · QR scan',
        detail:
          'Shop-floor operators open procedures directly via QR codes while managers author and approve updates from desktop and tablet devices.',
        impact: '−30% onboarding time',
      },
      {
        id: 'frontend',
        layer: '02 · Web App',
        title: 'SOP Authoring Studio',
        tech: 'React · Next.js · Material UI',
        detail:
          'Visual step-by-step SOP builder with approval workflows, version history tracking, and role-based access control across organizations.',
        impact: '10,000+ active users',
      },
      {
        id: 'api',
        layer: '03 · Compute',
        title: 'Serverless API Layer',
        tech: 'Node.js · Express · AWS Lambda',
        detail:
          'Event-driven serverless back end handling procedure queries, approvals, version diffs, and access checks reliably at cloud scale.',
        impact: '1M+ req/mo · 99.9% uptime',
      },
      {
        id: 'media',
        layer: '04 · Storage',
        title: 'S3 Media Pipeline',
        tech: 'Amazon S3 upload & delivery',
        detail:
          'Optimized photo and video upload and delivery pipeline backed by Amazon S3 so rich visual instructions load quickly on mobile networks.',
        impact: '−50% media load time',
      },
    ];
  }

  const stack = project.techStack.slice(0, 4);
  return [
    {
      id: 'context',
      layer: '01 · Context',
      title: project.organization,
      tech: project.period,
      detail: project.challenge,
      impact: project.roleFocus
        .map((focus) =>
          focus === 'frontend'
            ? 'Front-End'
            : focus === 'fullstack'
              ? 'Full-Stack'
              : 'Applied AI'
        )
        .join(' · '),
    },
    {
      id: 'core',
      layer: '02 · Architecture',
      title: 'Core System Design',
      tech: stack.join(' · ') || 'Custom Stack',
      detail: project.architecture,
      impact: project.subtitle,
    },
    {
      id: 'result',
      layer: '03 · Outcomes',
      title: 'Verified Impact',
      tech: `${project.outcomes.length} outcomes`,
      detail: project.outcomes[0] ?? project.summary,
      impact: 'Production delivery',
    },
  ];
}

export function ArchitectureDiagram({ project }: { project: Project }) {
  const nodes = React.useMemo(() => getProjectNodes(project), [project]);
  const [activeId, setActiveId] = React.useState<string>(nodes[0]?.id ?? '');

  const activeNode =
    nodes.find((node) => node.id === activeId) ?? nodes[0] ?? null;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-secondary/40 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-foreground">
          Interactive architecture map
        </span>
        <span className="text-xs text-muted-foreground">
          Select any layer to inspect details
        </span>
      </div>

      {/* Interactive Node Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {nodes.map((node, idx) => {
          const isActive = activeNode?.id === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveId(node.id)}
              aria-pressed={isActive}
              className={cn(
                'group flex flex-col gap-1 rounded-md border p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                isActive
                  ? 'border-primary bg-card shadow-xs'
                  : 'border-border bg-card/70 hover:border-foreground/25 hover:bg-card'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'font-mono text-[11px] tabular-nums',
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  {node.layer}
                </span>
                {idx < nodes.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className={cn(
                      'size-3 transition-transform',
                      isActive
                        ? 'text-primary translate-x-0.5'
                        : 'text-border'
                    )}
                  />
                )}
              </div>
              <span className="text-sm font-medium text-foreground leading-snug">
                {node.title}
              </span>
              <span className="text-xs text-muted-foreground truncate">
                {node.tech}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Node Detail Readout */}
      {activeNode && (
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-1.5 rounded-md border border-border bg-card p-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-foreground">
              {activeNode.title}
            </span>
            <span className="font-mono text-xs text-primary tabular-nums">
              {activeNode.impact}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {activeNode.detail}
          </p>
        </motion.div>
      )}
    </div>
  );
}
