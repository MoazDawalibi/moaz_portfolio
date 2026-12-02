import type { Locale } from '../content/prototype';
import type { JourneyMilestone, Project, ProjectCategory } from '../content/public';

export type Entry = { key: string; kind: string; title: string; summary: string; body: string; data: unknown };
type ApiProject = { id: string; slug: string; title: string; summary: string; overview: string; value: string; attribution: string; category: string; featured: boolean; technologies: string[]; media: { id: string; url: string; alt: string | null }[]; challenge?: string; solution?: string; outcome?: string; externalUrl?: string };
export type HomeData = { projects: readonly Project[]; milestones: readonly JourneyMilestone[]; entries: readonly Entry[] };
export type ResumeData = { items: readonly Entry[]; pdfUrl: string | null; projects: readonly Project[] };
export interface PublicContentRepository {
  home(locale: Locale): Promise<HomeData>;
  projectList(locale: Locale): Promise<readonly Project[]>;
  projectBySlug(locale: Locale, slug: string): Promise<Project | undefined>;
  resume(locale: Locale): Promise<ResumeData>;
}
const local = (value: string) => ({ en: value, ar: value });
export function apiBase(): string {
  const raw = process.env.PUBLIC_API_URL;
  if (!raw) throw new Error('PUBLIC_API_URL is required for public content.');
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid PUBLIC_API_URL.');
  return url.origin;
}
export async function apiGet<T>(path: string): Promise<T | undefined> {
  const response = await fetch(`${apiBase()}${path}`, { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Public API returned ${response.status}.`);
  return response.json() as Promise<T>;
}
function category(value: string): ProjectCategory { return ['platform', 'education', 'website', 'systems'].includes(value) ? value as ProjectCategory : 'other'; }
function project(record: ApiProject): Project {
  const firstMedia = record.media.find(item => item.alt);
  return {
    id: record.id, slug: record.slug, title: local(record.title), category: category(record.category),
    summary: local(record.summary), overview: local(record.overview), value: local(record.value), attribution: local(record.attribution),
    technologies: record.technologies, featured: record.featured,
    media: firstMedia ? { kind: 'image', src: `/published-media/${firstMedia.id}`, alt: local(firstMedia.alt ?? '') } : { kind: 'diagram' },
    ...(record.challenge ? { challenge: local(record.challenge) } : {}),
    ...(record.solution ? { solution: local(record.solution) } : {}),
    ...(record.outcome ? { outcome: local(record.outcome) } : {}),
    ...(record.externalUrl ? { externalUrl: record.externalUrl } : {}),
  };
}
function visible(record: Entry) { return !(record.data && typeof record.data === 'object' && 'visible' in record.data && record.data.visible === false); }
export const publicContentRepository: PublicContentRepository = {
  async home(locale) {
    const data = await apiGet<{ content: Entry[]; projects: ApiProject[] }>(`/v1/public/${locale}/home`);
    if (!data) throw new Error('Public home endpoint is unavailable.');
    const entries = data.content.filter(visible);
    return { entries, projects: data.projects.map(project), milestones: entries.filter(item => item.kind === 'JOURNEY').map(item => ({ id: item.key, title: local(item.title), description: local(item.body || item.summary) })) };
  },
  async projectList(locale) {
    const data = await apiGet<{ projects: ApiProject[] }>(`/v1/public/${locale}/projects`);
    if (!data) throw new Error('Public projects endpoint is unavailable.');
    return data.projects.map(project);
  },
  async projectBySlug(locale, slug) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return undefined;
    const data = await apiGet<{ project: ApiProject }>(`/v1/public/${locale}/projects/${slug}`);
    return data?.project ? project(data.project) : undefined;
  },
  async resume(locale) {
    const [data, projects] = await Promise.all([
      apiGet<{ items: Entry[]; pdfUrl: string | null }>(`/v1/public/${locale}/resume`),
      this.projectList(locale),
    ]);
    if (!data) throw new Error('Public resume endpoint is unavailable.');
    const pdfId = data.pdfUrl?.match(/^\/v1\/public\/media\/([0-9a-f-]{36})$/)?.[1];
    return { items: data.items.filter(visible), pdfUrl: pdfId ? `/published-media/${pdfId}` : null, projects };
  },
};
