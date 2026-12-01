import { isLocale, type Locale } from '../content/prototype';
import { settings } from '../content/public';

export function requireLocale(value: unknown): Locale {
  if (!isLocale(value)) throw new Response('Not found', { status: 404 });
  return value;
}
export function pageMeta(locale: Locale, title: string, description: string, path: string) {
  const entries: Array<{ title?: string; name?: string; property?: string; content?: string }> = [
    { title }, { name: 'description', content: description },
    { property: 'og:title', content: title }, { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
  ];
  if (settings.siteUrl) {
    const url = new URL(`/${locale}${path}`, settings.siteUrl).toString();
    entries.push({ property: 'og:url', content: url });
  }
  return entries;
}
