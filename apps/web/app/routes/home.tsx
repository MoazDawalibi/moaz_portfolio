import type { Route } from './+types/home';
import { content, isLocale } from '../content/prototype';
import { Hero } from '../components/Hero';
import { AboutStudy } from '../components/AboutStudy';
import { ParticleStage } from '../components/ParticleStage';
import { PublicShell } from '../components/PublicShell';
import { SelectedWork, BeyondDevelopment, Journey, WorkTogether } from '../components/HomeSections';
import { pageMeta } from './common';
import { publicContentRepository, type Entry } from '../data/public-content.server';
import type { Copy } from '../content/prototype';
function fields(entry: Entry | undefined) { return entry?.data && typeof entry.data === 'object' ? entry.data as Record<string, unknown> : {}; }
export async function loader({ params }: Route.LoaderArgs) {
  if (!isLocale(params.locale)) throw new Response('Not found', { status: 404 });
  const data = await publicContentRepository.home(params.locale);
  const entry = (kind: string, key: string) => data.entries.find(item => item.kind === kind && item.key === key);
  const profile = entry('PROFILE', 'main');
  const hero = entry('HOMEPAGE', 'hero');
  const about = entry('HOMEPAGE', 'about');
  const work = entry('HOMEPAGE', 'work');
  const beyond = entry('HOMEPAGE', 'beyond');
  const journey = entry('HOMEPAGE', 'journey');
  const contact = entry('HOMEPAGE', 'contact');
  const profileData = fields(profile);
  const heroData = fields(hero);
  const portraitId = typeof profileData.mediaId === 'string' ? profileData.mediaId : typeof heroData.mediaId === 'string' ? heroData.mediaId : null;
  const base = content[params.locale];
  const copy = {
    ...base,
    discipline: hero?.title || base.discipline,
    role: profileData.professionalTitle || hero?.summary || base.role,
    introduction: hero?.body || profileData.heroDescription || base.introduction,
    ...(about?.title ? { aboutTitle: [about.title] } : {}),
    aboutCopy: about?.body || base.aboutCopy,
  } as Copy;
  return { locale: params.locale, copy, portraitUrl: portraitId ? `/published-media/${portraitId}` : null, work, beyond, journey, contact, ...data };
}
export function meta({ loaderData }: Route.MetaArgs) { return pageMeta(loaderData.locale, loaderData.copy.title, loaderData.copy.description, ''); }
export default function Home({ loaderData: { locale, copy, portraitUrl, projects, milestones, entries, work, beyond, journey, contact } }: Route.ComponentProps) {
  const initiative = (key: string) => entries.find(item => item.kind === 'INITIATIVE' && item.key === key);
  const expertise = entries.filter(item => item.kind === 'EXPERTISE');
  return <PublicShell locale={locale}>
    <div className="experience"><ParticleStage copy={copy} /><Hero locale={locale} copy={copy} portraitUrl={portraitUrl} /><AboutStudy copy={copy} locale={locale} expertise={expertise} /></div>
    <SelectedWork locale={locale} projects={projects} slot={work} /><BeyondDevelopment locale={locale} slot={beyond} basma={initiative('basma')} academy={initiative('basma-academy')} /><Journey locale={locale} milestones={milestones} slot={journey} /><WorkTogether locale={locale} slot={contact} />
  </PublicShell>;
}
