import { isLocale, type Locale } from '../content/prototype';

export function requireLocale(value: unknown): Locale {
  if (!isLocale(value)) throw new Response('Not found', { status: 404 });
  return value;
}
export function pageMeta(locale: Locale, title: string, description: string, _path: string) {
  const entries: Array<{ title?: string; name?: string; property?: string; content?: string }> = [
    { title }, { name: 'description', content: description },
    { property: 'og:title', content: title }, { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: locale === 'ar' ? 'ar_IQ' : 'en_US' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
  return entries;
}
