import type { Route } from './+types/home';
import { content, isLocale } from '../content/prototype';
import { Hero } from '../components/Hero';
import { AboutStudy } from '../components/AboutStudy';
import { ParticleStage } from '../components/ParticleStage';
import { PublicShell } from '../components/PublicShell';
import { SelectedWork, BeyondDevelopment, Journey, WorkTogether } from '../components/HomeSections';
import { pageMeta } from './common';
import { developmentContentRepository } from '../data/public-content.server';
export async function loader({ params }: Route.LoaderArgs) {
  if (!isLocale(params.locale)) throw new Response('Not found', { status: 404 });
  return { locale: params.locale, copy: content[params.locale], ...await developmentContentRepository.home(params.locale) };
}
export function meta({ loaderData }: Route.MetaArgs) { return pageMeta(loaderData.locale, loaderData.copy.title, loaderData.copy.description, ''); }
export default function Home({ loaderData: { locale, copy, projects, milestones } }: Route.ComponentProps) {
  return <PublicShell locale={locale}>
    <div className="experience"><ParticleStage copy={copy} /><Hero locale={locale} copy={copy} /><AboutStudy copy={copy} locale={locale} /></div>
    <SelectedWork locale={locale} projects={projects} /><BeyondDevelopment locale={locale} /><Journey locale={locale} milestones={milestones} /><WorkTogether locale={locale} />
  </PublicShell>;
}
