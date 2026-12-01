import { redirect } from 'react-router';
import type { Route } from './+types/preview';
import { requireLocale } from './common';
export function loader({ params }: Route.LoaderArgs) {
  const locale = requireLocale(params.locale);
  const destinations: Record<string, string> = {
    'start-a-project': `/${locale}/start-a-project`,
    projects: `/${locale}/projects`,
    journey: `/${locale}#journey`,
    contact: `/${locale}#contact`,
  };
  const destination = destinations[params.destination ?? ''];
  if (!destination) throw new Response('Not found', { status: 404 });
  return redirect(destination, 302);
}
export default function Preview() { return null; }
