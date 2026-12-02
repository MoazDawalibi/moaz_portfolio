import type { Route } from './+types/published-media';
import { apiBase } from '../data/public-content.server';

export async function loader({ params }: Route.LoaderArgs) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id ?? '')) throw new Response('Not found', { status: 404 });
  const upstream = await fetch(`${apiBase()}/v1/public/media/${params.id}`, { signal: AbortSignal.timeout(8000) });
  if (!upstream.ok) throw new Response('Not found', { status: upstream.status === 404 ? 404 : 503 });
  const headers = new Headers();
  for (const name of ['Content-Type', 'Content-Length', 'Content-Disposition', 'Cache-Control', 'X-Content-Type-Options']) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { headers });
}
