import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

const statusDir = path.resolve(__dirname, '../packages/docs-content/dist/status');

interface StatusReporterOptions {
  framework?: string;
}

export default class StatusJsonReporter implements Reporter {
  private framework: string;
  private resultsBySlug: Record<string, Record<string, 'passed' | 'failed'>> = {};

  constructor(options: StatusReporterOptions = {}) {
    this.framework = (options.framework || process.env.FRAMEWORK || 'vue2').trim();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const file = test.location.file;
    const slug = path.basename(file).replace(/\.e2e\.ts$/, '');
    if (!this.resultsBySlug[slug]) {
      this.resultsBySlug[slug] = {};
    }
    this.resultsBySlug[slug][test.title] = result.status === 'passed' ? 'passed' : 'failed';
  }

  onEnd(): void {
    fs.mkdirSync(statusDir, { recursive: true });
    const outPath = path.join(statusDir, `${this.framework}.json`);
    let existing: Record<string, Record<string, 'passed' | 'failed'>> = {};
    if (fs.existsSync(outPath)) {
      try {
        existing = JSON.parse(fs.readFileSync(outPath, 'utf-8'));
      } catch {
        existing = {};
      }
    }
    for (const [slug, map] of Object.entries(this.resultsBySlug)) {
      existing[slug] = { ...(existing[slug] || {}), ...map };
    }
    fs.writeFileSync(outPath, JSON.stringify(existing, null, 2) + '\n', 'utf-8');
  }
}
