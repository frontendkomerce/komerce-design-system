import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const repoRoot = path.resolve(__dirname, '..');

function resolveChromiumExecutable(): string | undefined {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }
  const cacheDir = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const candidates = [
    path.join(cacheDir, 'chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell'),
    path.join(
      cacheDir,
      'chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
    ),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

const executablePath = resolveChromiumExecutable();

const VALID_FRAMEWORKS = new Set(['react', 'vue3', 'vue2', 'svelte', 'angular']);
const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim();
if (!VALID_FRAMEWORKS.has(FRAMEWORK)) {
  throw new Error(`Invalid FRAMEWORK="${FRAMEWORK}". Expected one of: ${[...VALID_FRAMEWORKS].join(', ')}`);
}

const PORT = Number(process.env.DOCS_SERVE_PORT || 4326);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: __dirname,
  outputDir: path.join(__dirname, '.test-results'),
  testMatch: '*.e2e.ts',
  timeout: 15_000,
  expect: {
    timeout: 4_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['./status-json-reporter.ts', { framework: FRAMEWORK, statusDir: path.join(repoRoot, 'packages/docs-content/dist/status') }],
  ],
  use: {
    baseURL: BASE_URL,
    headless: true,
    viewport: { width: 1280, height: 800 },
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  webServer: {
    command: `node apps/docs-serve/server.mjs --host 127.0.0.1 --port ${PORT}`,
    cwd: repoRoot,
    url: `${BASE_URL}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
