import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = process.cwd();
const databaseUrl = process.env.DATABASE_URL;
const mediaRoot = process.env.API_TEST_MEDIA_ROOT;
const buildDirectory = process.env.WEB_BUILD_DIRECTORY;
assert(/\/moaz_phase5_final_test$/.test(databaseUrl ?? '') && mediaRoot?.includes('phase-5-'), 'Use the exact isolated Phase 5 test target.');
assert(buildDirectory && existsSync(join(buildDirectory, 'server', 'index.js')), 'Set WEB_BUILD_DIRECTORY to an isolated build.');
const baseEnv = { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'test' };
const children = [];
function run(args, cwd, env) {
  const child = spawn(process.execPath, args, { cwd, env: { ...baseEnv, ...env }, stdio: 'ignore', windowsHide: true });
  children.push(child);
  return child;
}
async function ready(url) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch { /* waiting for isolated server */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error(`Local test server did not start: ${url}`);
}
try {
  run([resolve('node_modules/tsx/dist/cli.mjs'), 'apps/api/src/main.ts'], root, {
    HOST: '127.0.0.1', PORT: '5180', PRIVATE_MEDIA_ROOT: join(mediaRoot, 'private'), PUBLIC_MEDIA_ROOT: join(mediaRoot, 'public'),
    ADMIN_ORIGIN: 'http://127.0.0.1:5174', PUBLIC_ORIGIN: 'http://127.0.0.1:5173',
  });
  run(['server.mjs'], join(root, 'apps', 'web'), { PORT: '5173', PUBLIC_API_URL: 'http://127.0.0.1:5180', WEB_BUILD_DIRECTORY: buildDirectory });
  await ready('http://127.0.0.1:5180/health/ready');
  await ready('http://127.0.0.1:5173/en');
  await import(process.argv[2] === 'performance' ? './performance.mjs' : './browser.mjs');
} finally {
  for (const child of children) child.kill();
}
