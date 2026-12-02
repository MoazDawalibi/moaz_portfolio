export function indexableSiteUrl(): URL | null {
  if (process.env.PUBLIC_INDEXABLE !== 'true') return null;
  const raw = process.env.PUBLIC_SITE_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}
