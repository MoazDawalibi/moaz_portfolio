import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const run = new Date().toISOString().replace(/[:.]/g, '-');
const directory = `evidence/performance-${run}`;
const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:5173';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { browser: browser.version(), build: 'production, loopback Express, no HTTP compression', conditions: '390×844, DPR 1, mobile/touch emulation, 4× CPU slowdown, 150 ms latency, 1.6 Mbps download / 750 Kbps upload, cold contexts with cache disabled', runs: [] };
try {
  for (const locale of ['en', 'ar']) {
    for (let index = 0; index < 3; index++) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
      await context.addInitScript(() => {
        window.__measurements = { lcp: 0, cls: 0, longTasks: [], interactions: [] };
        new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__measurements.lcp = entry.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__measurements.cls += entry.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__measurements.longTasks.push(entry.duration); }).observe({ type: 'longtask', buffered: true });
        new PerformanceObserver(list => { for (const entry of list.getEntries()) if (entry.interactionId) window.__measurements.interactions.push(entry.duration); }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
      });
      const page = await context.newPage();
      const session = await context.newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled', { cacheDisabled: true });
      await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8 });
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.goto(`${base}/${locale}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      await page.locator('.menu-toggle').click(); await page.locator('.menu-toggle').click();
      await page.waitForTimeout(500);
      const metrics = await page.evaluate(async () => {
        const timings = [];
        await new Promise(resolve => {
          let last = 0;
          function tick(now) { if (last) timings.push(now - last); last = now; if (timings.length < 120) requestAnimationFrame(tick); else resolve(); }
          requestAnimationFrame(tick);
        });
        const navigation = performance.getEntriesByType('navigation')[0];
        const resources = performance.getEntriesByType('resource');
        const sorted = timings.sort((a, b) => a - b);
        return { ...window.__measurements, ttfb: navigation.responseStart, domContentLoaded: navigation.domContentLoadedEventEnd,
          transferredBytes: resources.reduce((n, e) => n + e.transferSize, navigation.transferSize),
          frameMedian: sorted[Math.floor(sorted.length / 2)], frameP95: sorted[Math.floor(sorted.length * .95)],
          particleCount: document.querySelector('[data-particle-count]')?.dataset.particleCount,
          quality: document.querySelector('[data-quality]')?.dataset.quality ?? 'initial',
        };
      });
      report.runs.push({ locale, run: index + 1, ...metrics });
      await context.close();
    }
  }
} finally {
  await browser.close();
  const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length / 2)];
  report.medians = ['en', 'ar'].map(locale => {
    const values = report.runs.filter(r => r.locale === locale);
    return { locale, lcp: median(values.map(r => r.lcp)), cls: median(values.map(r => r.cls)), ttfb: median(values.map(r => r.ttfb)), transferredBytes: median(values.map(r => r.transferredBytes)), frameMedian: median(values.map(r => r.frameMedian)), frameP95: median(values.map(r => r.frameP95)), maxMeasuredInteraction: Math.max(0, ...values.flatMap(r => r.interactions)) };
  });
  await writeFile(`${directory}/results.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ directory, conditions: report.conditions, medians: report.medians }, null, 2));
}
