import type { Locator, Page } from '@playwright/test';

export const ALL_FRAMEWORKS = ['react', 'vue3', 'vue2', 'svelte', 'angular'] as const;
export const BUTTON_SCENARIOS = [
  'button/basic',
  'button/variants',
  'button/disabled',
  'toast/basic',
  'alert-dialog/basic',
] as const;

export class ButtonDocsPage {
  readonly page: Page;
  readonly fw: string;
  readonly header: Locator;
  readonly fwToggle: Locator;
  readonly sidebar: Locator;
  readonly main: Locator;

  constructor(page: Page, fw: string) {
    this.page = page;
    this.fw = fw;
    this.header = page.locator('header[data-testid="docs-header"]');
    this.fwToggle = page.locator('[data-testid="fw-toggle"]');
    this.sidebar = page.locator('nav[data-testid="docs-sidebar"]');
    this.main = page.locator('main[data-testid="docs-main"]');
  }

  async gotoHome(): Promise<void> {
    await this.page.goto(`/${this.fw}/`);
  }

  async gotoButtonPage(): Promise<void> {
    await this.page.goto(`/${this.fw}/components/button`);
  }

  async gotoFullscreenScenario(scenarioId: string): Promise<void> {
    await this.page.goto(`/${this.fw}/scenarios/${scenarioId}`);
  }

  demoBox(scenarioId: string): Locator {
    return this.page.locator(`[data-testid="demo-box-${scenarioId}"]`);
  }

  scenarioMeta(scenarioId: string): Locator {
    return this.page.locator(`[data-testid="scenario-meta-${scenarioId}"]`);
  }

  fwToggleLink(targetFw: string): Locator {
    return this.fwToggle.locator(`a[href*="/${targetFw}/"]`);
  }
}
