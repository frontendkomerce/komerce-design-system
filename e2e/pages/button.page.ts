import type { Locator, Page } from '@playwright/test';

export const ALL_FRAMEWORKS = ['react', 'vue3', 'vue2', 'svelte', 'angular'] as const;
export type FrameworkId = (typeof ALL_FRAMEWORKS)[number];

export const FRAMEWORK_LABELS: Record<FrameworkId, string> = {
  react: 'React 19',
  vue3: 'Vue 3',
  vue2: 'Vue 2.7',
  svelte: 'Svelte 5',
  angular: 'Angular 14',
};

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
  readonly fwSelect: Locator;
  readonly sidebar: Locator;
  readonly main: Locator;

  constructor(page: Page, fw: string) {
    this.page = page;
    this.fw = fw;
    this.header = page.locator('header[data-testid="docs-header"]');
    this.fwSelect = page.locator('select[data-testid="fw-select"]');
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

  fwSelectOption(targetFw: string): Locator {
    return this.fwSelect.locator(`option[value="${targetFw}"]`);
  }

  async selectFramework(targetFw: FrameworkId): Promise<void> {
    await this.fwSelect.selectOption(targetFw);
  }
}
