import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';

const root = process.cwd();
assert(/\/moaz_phase5_final_test$/.test(process.env.DATABASE_URL ?? ''), 'Use the isolated test database.');
assert(process.env.WEB_BUILD_DIRECTORY, 'Use an isolated web build.');
const apiPort = 5187;
const webPort = 5186;
const origin = `http://127.0.0.1:${webPort}`;
const site = 'https://portfolio.example.test';
const children = [];
function launch(args, cwd, env) {
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, stdio: 'ignore', windowsHide: true });
  children.push(child);
  return child;
}
async function ready(url) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch { /* waiting for loopback server */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error(`Test server did not start: ${url}`);
}
async function web(indexable) {
  return launch(['server.mjs'], join(root, 'apps/web'), {
    PORT: String(webPort), PUBLIC_API_URL: `http://127.0.0.1:${apiPort}`,
    PUBLIC_INDEXABLE: indexable ? 'true' : 'false', PUBLIC_SITE_URL: site,
  });
}
try {
  launch([resolve('node_modules/tsx/dist/cli.mjs'), 'apps/api/src/main.ts'], root, {
    NODE_ENV: 'test', HOST: '127.0.0.1', PORT: String(apiPort),
    PRIVATE_MEDIA_ROOT: join(root, 'evidence/phase-5-recheck-media-2026-12-02/private'),
    PUBLIC_MEDIA_ROOT: join(root, 'evidence/phase-5-recheck-media-2026-12-02/public'),
    ADMIN_ORIGIN: 'http://127.0.0.1:5174', PUBLIC_ORIGIN: origin,
  });
  await ready(`http://127.0.0.1:${apiPort}/health/ready`);
  const local = await web(false);
  await ready(`${origin}/en`);
  let response = await fetch(`${origin}/en`);
  let html = await response.text();
  assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  const compressed = await fetch(`${origin}/en`, { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(compressed.headers.get('content-encoding'), 'gzip');
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(await (await fetch(`${origin}/robots.txt`)).text(), /Disallow: \/\n/);
  assert.equal((await fetch(`${origin}/sitemap.xml`)).status, 404);
  local.kill();
  await new Promise(resolve => local.once('exit', resolve));
  await web(true);
  await ready(`${origin}/en`);
  response = await fetch(`${origin}/en`);
  html = await response.text();
  assert.equal(response.headers.get('x-robots-tag'), null);
  assert.match(html, /rel="canonical" href="https:\/\/portfolio\.example\.test\/en"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /identity\/social-card\.png/);
  const robot = await (await fetch(`${origin}/robots.txt`)).text();
  assert.match(robot, /Sitemap: https:\/\/portfolio\.example\.test\/sitemap\.xml/);
  const map = await (await fetch(`${origin}/sitemap.xml`)).text();
  assert.match(map, /https:\/\/portfolio\.example\.test\/en/);
  assert.match(map, /https:\/\/portfolio\.example\.test\/ar/);
  const apiProjects = await Promise.all(['en', 'ar'].map(locale => fetch(`http://127.0.0.1:${apiPort}/v1/public/${locale}/projects`).then(r => r.json())));
  for (const [index, locale] of ['en', 'ar'].entries()) {
    for (const project of apiProjects[index].projects) {
      assert(map.includes(`${site}/${locale}/projects/${project.slug}`));
    }
  }
  const translated = apiProjects[0].projects.map(project => [project, apiProjects[1].projects.find(item => item.id === project.id)]).find(([en, ar]) => ar && en.slug !== ar.slug);
  if (translated) {
    const [en, ar] = translated;
    const detail = await (await fetch(`${origin}/en/projects/${en.slug}`)).text();
    assert(detail.includes(`href="${site}/ar/projects/${ar.slug}"`));
    assert(!detail.includes(`href="${site}/ar/projects/${en.slug}"`));
  }
  console.log(JSON.stringify({ passed: true, publishedProjects: apiProjects.map(item => item.projects.length), translatedSlugChecked: Boolean(translated) }));
} finally {
  for (const child of children) child.kill();
}
