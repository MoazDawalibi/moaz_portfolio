import { milestones, projects, type JourneyMilestone, type Project } from '../content/public';
import type { Locale } from '../content/prototype';

export interface PublicContentRepository {
  home(locale: Locale): Promise<{ projects: readonly Project[]; milestones: readonly JourneyMilestone[] }>;
  projectList(locale: Locale): Promise<readonly Project[]>;
  projectBySlug(locale: Locale, slug: string): Promise<Project | undefined>;
  resume(locale: Locale): Promise<{ projects: readonly Project[]; milestones: readonly JourneyMilestone[] }>;
}

// Development-only source. Phase 5 replaces this adapter with published API
// reads. Routes and components continue to receive the same typed contracts.
export const developmentContentRepository: PublicContentRepository = {
  async home(_locale) { return { projects, milestones }; },
  async projectList(_locale) { return projects; },
  async projectBySlug(_locale, slug) { return projects.find(item => item.slug === slug); },
  async resume(_locale) { return { projects, milestones }; },
};
