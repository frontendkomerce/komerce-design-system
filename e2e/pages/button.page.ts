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
  readonly fwSelectTrigger: Locator;
  readonly fwSelectListbox: Locator;
  readonly sidebar: Locator;
  readonly main: Locator;

  constructor(page: Page, fw: string) {
    this.page = page;
    this.fw = fw;
    this.header = page.locator('header[data-testid="docs-header"]');
    this.fwSelect = page.locator('[data-testid="fw-select"]');
    this.fwSelectTrigger = this.fwSelect
      .locator('button[data-floating-anchor], button[aria-haspopup="listbox"]')
      .first();
    this.fwSelectListbox = this.fwSelect.locator('[role="listbox"]');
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
    return this.fwSelect.locator(`[role="option"][data-value="${targetFw}"]`);
  }

  async selectFrameworkByPointer(targetFw: string): Promise<void> {
    await this.fwSelectTrigger.click();
    await this.fwSelectListbox.waitFor({ state: 'visible' });
    await this.fwSelectOption(targetFw).click();
  }

  async selectFrameworkByKeyboard(
    targetFw: FrameworkId,
    openKey: 'Enter' | 'Space' = 'Enter'
  ): Promise<void> {
    const targetIdx = ALL_FRAMEWORKS.indexOf(targetFw);
    if (targetIdx < 0) {
      throw new Error(`Unknown target framework: ${targetFw}`);
    }
    await this.fwSelectTrigger.focus();
    await this.page.keyboard.press(openKey);
    await this.fwSelectListbox.waitFor({ state: 'visible' });

    for (let i = 0; i <= targetIdx + 1; i++) {
      await this.page.keyboard.press('ArrowDown');
    }
    await this.page.keyboard.press('ArrowUp');
    await this.page.keyboard.press('Enter');
  }
}
