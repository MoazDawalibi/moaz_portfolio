import { index, route, type RouteConfig } from '@react-router/dev/routes';
export default [
  index('routes/index.ts'),
  route(':locale', 'routes/home.tsx'),
  route(':locale/projects', 'routes/projects.tsx'),
  route(':locale/projects/:slug', 'routes/project.tsx'),
  route(':locale/resume', 'routes/resume.tsx'),
  route(':locale/start-a-project', 'routes/start-project.tsx'),
  route(':locale/privacy', 'routes/privacy.tsx'),
  route(':locale/preview/:destination', 'routes/preview.tsx'),
  route('published-media/:id', 'routes/published-media.ts'),
  route('sitemap.xml', 'routes/sitemap.ts'),
] satisfies RouteConfig;
