import { indexableSiteUrl } from '../seo.server';
import { publicContentRepository } from '../data/public-content.server';

const fixed = ['', '/projects', '/resume', '/privacy', '/start-a-project'];
const xml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export async function loader() {
  const site = indexableSiteUrl();
  if (!site) throw new Response('Not found', { status: 404 });
  const [english, arabic] = await Promise.all([
    publicContentRepository.projectList('en'),
    publicContentRepository.projectList('ar'),
  ]);
  const paths = fixed.flatMap(suffix => [`/en${suffix}`, `/ar${suffix}`]);
  paths.push(...english.map(item => `/en/projects/${encodeURIComponent(item.slug)}`));
  paths.push(...arabic.map(item => `/ar/projects/${encodeURIComponent(item.slug)}`));
  const entries = paths.map(path => `<url><loc>${xml(new URL(path, site).toString())}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}
