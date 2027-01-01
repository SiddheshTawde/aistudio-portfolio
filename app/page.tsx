import { SiteHeader } from '@/components/portfolio/site-header';
import { HeroSection } from '@/components/portfolio/hero-section';
import { ProjectsSection } from '@/components/portfolio/projects-section';
import { ExperienceSection } from '@/components/portfolio/experience-section';
import { ResumeSection } from '@/components/portfolio/resume-section';
import { ContactSection } from '@/components/portfolio/contact-section';
import { SiteFooter } from '@/components/portfolio/site-footer';
import { CaseStudyDialog } from '@/components/portfolio/case-study-dialog';
import { OwnerAuthDialog } from '@/components/portfolio/owner-auth-dialog';
import { OwnerInboxDialog } from '@/components/portfolio/owner-inbox-dialog';
import { ProjectEditorDialog } from '@/components/portfolio/project-editor-dialog';
import { DeleteProjectDialog } from '@/components/portfolio/delete-project-dialog';
import { ResumeCustomizerDialog } from '@/components/portfolio/resume-customizer-dialog';
import { RoleUrlSync } from '@/components/portfolio/role-url-sync';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <RoleUrlSync />
      <SiteHeader />
      <main>
        <HeroSection />
        <ProjectsSection />
        <ExperienceSection />
        <ResumeSection />
        <ContactSection />
      </main>
      <SiteFooter />

      {/* Interactive dialogs driven by Zustand UI state & React Query */}
      <CaseStudyDialog />
      <OwnerAuthDialog />
      <OwnerInboxDialog />
      <ProjectEditorDialog />
      <DeleteProjectDialog />
      <ResumeCustomizerDialog />
    </div>
  );
}
