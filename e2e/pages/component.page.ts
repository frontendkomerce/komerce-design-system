import { expect, type Locator, type Page } from '@playwright/test';

export const ALL_FRAMEWORKS = ['react', 'vue3', 'vue2', 'svelte', 'angular'] as const;
export type FrameworkId = (typeof ALL_FRAMEWORKS)[number];

export class ComponentDocsPage {
  readonly page: Page;
  readonly fw: FrameworkId;
  readonly slug: string;
  readonly main: Locator;

  constructor(page: Page, fw: FrameworkId, slug: string) {
    this.page = page;
    this.fw = fw;
    this.slug = slug;
    this.main = page.locator('main[data-testid="docs-main"]');
  }

  async goto(): Promise<void> {
    await this.page.goto(`/${this.fw}/components/${this.slug}`, { waitUntil: 'domcontentloaded' });
  }

  async gotoFullscreen(scenarioId: string): Promise<void> {
    await this.page.goto(`/${this.fw}/scenarios/${scenarioId}`, { waitUntil: 'domcontentloaded' });
  }

  demoBox(scenarioId: string): Locator {
    return this.page.locator(`[data-testid="demo-box-${scenarioId}"]`);
  }

  scenarioMeta(scenarioId: string): Locator {
    return this.page.locator(`[data-testid="scenario-meta-${scenarioId}"]`);
  }

  async assertScenariosAndMeta(scenarioIds: readonly string[]): Promise<void> {
    await expect(this.page.locator('iframe')).toHaveCount(0);
    for (const id of scenarioIds) {
      await expect(this.demoBox(id), `Missing demo-box-${id}`).toBeVisible();
      if (this.slug === 'table') {
        await expect(this.scenarioMeta(id), `scenario-meta-${id} should be hidden on table`).toHaveCount(0);
      } else {
        await expect(this.scenarioMeta(id), `Missing scenario-meta-${id}`).toBeVisible();
      }
    }
  }
}

export function attachErrorCollector(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !msg.location().url.includes('fonts.gstatic.com')) {
      errors.push(msg.text());
    }
  });
  return errors;
}
