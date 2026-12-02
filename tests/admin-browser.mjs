import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const databaseUrl = process.env.DATABASE_URL;
const mediaRoot = process.env.API_TEST_MEDIA_ROOT;
const adminPort = Number(process.env.ADMIN_TEST_PORT ?? 5194);
assert(Number.isInteger(adminPort) && adminPort > 0 && adminPort <= 65535, "Set a valid ADMIN_TEST_PORT.");
const adminBase = `http://127.0.0.1:${adminPort}`;
assert.notEqual(adminPort, 5180, "Admin and API test ports must differ.");
async function assertPortFree(port) {
  const server = createServer();
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, "127.0.0.1", resolve);
    });
  } catch (error) {
    throw new Error(`Port ${port} is already in use; choose a free ADMIN_TEST_PORT and retry.`, { cause: error });
  } finally {
    if (server.listening) await new Promise((resolve) => server.close(resolve));
  }
}
assert(
  databaseUrl && mediaRoot,
  "Set isolated DATABASE_URL and API_TEST_MEDIA_ROOT.",
);
await assertPortFree(5180);
await assertPortFree(adminPort);
const output = resolve(
  `evidence/phase-4-admin-review-${new Date().toISOString().replace(/[:.]/g, "-")}`,
);
await mkdir(output, { recursive: true });
const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
const userEmail = `phase4-ui-${randomUUID()}@example.test`;
const password = randomBytes(28).toString("base64url");
await db.adminUser.create({
  data: {
    email: userEmail,
    passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
  },
});
const children = [];
function run(module, args, env = {}) {
  const child = spawn(process.execPath, [module, ...args], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    stdio: "ignore",
    windowsHide: true,
  });
  children.push(child);
  return child;
}
async function ready(url) {
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* waiting for process */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Local test server did not start: ${url}`);
}
const report = { layouts: [], checks: [], errors: [], browser: "", output };
let browser;
try {
  run(resolve("node_modules/tsx/dist/cli.mjs"), ["apps/api/src/main.ts"], {
    PORT: "5180",
    HOST: "127.0.0.1",
    NODE_ENV: "test",
    DATABASE_URL: databaseUrl,
    PRIVATE_MEDIA_ROOT: join(mediaRoot, "ui-private"),
    PUBLIC_MEDIA_ROOT: join(mediaRoot, "ui-public"),
    ADMIN_ORIGIN: adminBase,
    PUBLIC_ORIGIN: "http://127.0.0.1:5173",
  });
  run(
    resolve("node_modules/vite/bin/vite.js"),
    [
      "--host",
      "127.0.0.1",
      "--port",
      String(adminPort),
      "--strictPort",
      "--config",
      "apps/admin/vite.config.ts",
    ],
    { VITE_API_URL: "http://127.0.0.1:5180" },
  );
  await ready("http://127.0.0.1:5180/health/ready");
  await ready(`${adminBase}/en/overview`);
  assert.equal(
    (await fetch("http://127.0.0.1:5180/v1/admin/overview")).status,
    401,
  );
  report.checks.push("Anonymous overview denied");
  browser = await chromium.launch({ channel: "chrome", headless: true });
  report.browser = browser.version();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => report.errors.push(error.message));
  await page.goto(`${adminBase}/en/overview`);
  await expect(
    page.getByRole("heading", { name: "Shape the story." }),
  ).toBeVisible();
  await page.getByLabel("Email").fill(userEmail);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "A clear view of what is live." }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Traffic is shown only when verified analytics are configured.",
    ),
  ).toBeVisible();
  report.checks.push("Real administrator login and overview");
  await page.getByRole("link", { name: /02 Profile/ }).click();
  await expect(
    page.getByRole("heading", { name: "The person behind the work." }),
  ).toBeVisible();
  await page.getByLabel("Title", { exact: true }).fill("UI test profile");
  await page.getByLabel("Summary").fill("Private test editorial summary");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText("Content published.")).toBeVisible();
  report.checks.push("Profile draft and publication from UI");
  await page.getByRole("link", { name: /03 Homepage/ }).click();
  await expect(
    page.getByRole("combobox", { name: "Content item" }).locator("option"),
  ).toHaveCount(6);
  report.checks.push("Six fixed homepage sections");
  await page.getByRole("link", { name: /06 Journey/ }).click();
  await page.locator(".create-entry summary").click();
  await page.getByLabel("Stable key").fill(`ui-milestone-${randomUUID()}`);
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("Isolated milestone");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  report.checks.push("Journey milestone draft created from UI");
  await page.getByRole("link", { name: /07 Résumé/ }).click();
  await page
    .getByLabel("Title", { exact: true })
    .fill("Isolated professional summary");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  report.checks.push("Résumé summary draft created from UI");
  await page.getByRole("link", { name: /04 Projects/ }).click();
  await expect(
    page.getByRole("heading", { name: "Work with a reason to exist." }),
  ).toBeVisible();
  await page.getByLabel("Slug").fill(`ui-test-${randomUUID()}`);
  await page.getByLabel("Category").fill("Test");
  await page.getByLabel("Title", { exact: true }).fill("UI test project");
  await page.getByLabel("Summary").fill("A private test project summary.");
  await page
    .getByLabel("Overview")
    .fill(
      "A test overview with evidence limited to this isolated environment.",
    );
  await page.getByLabel("Value").fill("Demonstrates an end-to-end CMS save.");
  await page
    .getByLabel("Personal contribution")
    .fill("Created by the isolated test.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Project draft saved.")).toBeVisible();
  report.checks.push("Project draft created from UI");
  const screens = [
    "overview",
    "profile",
    "homepage",
    "projects",
    "initiatives",
    "journey",
    "resume",
    "inquiries",
    "media",
    "settings",
  ];
  for (const locale of ["en", "ar"]) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      for (const screen of screens) {
        await page.goto(`${adminBase}/${locale}/${screen}`);
        await expect(page.locator("main h1")).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        const axe = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        report.layouts.push({
          locale,
          width,
          screen,
          overflow,
          violations: axe.violations.map((item) => ({
            id: item.id,
            nodes: item.nodes.map((node) => node.target),
          })),
        });
        await page.screenshot({
          path: join(output, `${locale}-${width}-${screen}.png`),
          fullPage: true,
        });
      }
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${adminBase}/en/inquiries`);
  await page.locator(".inquiry-row").first().click();
  await expect(page.locator(".detail")).toBeVisible();
  await page.getByLabel("Internal note").fill("Browser workflow note");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText("Note saved.")).toBeVisible();
  await expect(
    page
      .locator(".history strong")
      .filter({ hasText: "Browser workflow note" })
      .first(),
  ).toBeVisible();
  report.checks.push("Inquiry detail and internal note from UI");
  await page.goto(`${adminBase}/en/media`);
  await page.locator(".media-tile").first().click();
  await expect(page.locator(".media-detail")).toContainText("Usage");
  report.checks.push("Protected media inspection from UI");
  await page.goto(`${adminBase}/ar/inquiries`);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("main h1")).toContainText("لكل محادثة سجل");
  report.checks.push("Arabic RTL admin navigation");
  await page.getByRole("button", { name: /تسجيل الخروج/ }).click();
  await expect(
    page.getByRole("heading", { name: "إدارة القصة." }),
  ).toBeVisible();
  report.checks.push("Session logout");
  await context.close();
  assert.equal(report.errors.length, 0, "Browser page errors");
  assert(
    report.layouts.every((item) => !item.overflow && !item.violations.length),
    "Responsive overflow or accessibility violations",
  );
} finally {
  await browser?.close();
  for (const child of children) child.kill();
  await db.$disconnect();
  await writeFile(join(output, "report.json"), JSON.stringify(report, null, 2));
}
console.log(
  JSON.stringify({
    output,
    checks: report.checks,
    layouts: report.layouts,
    errors: report.errors,
  }),
);
