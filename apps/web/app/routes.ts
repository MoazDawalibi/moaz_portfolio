import { index, route, type RouteConfig } from '@react-router/dev/routes';
export default [
  index('routes/index.ts'),
  route(':locale', 'routes/home.tsx'),
  route(':locale/preview/:destination', 'routes/preview.tsx'),
] satisfies RouteConfig;
