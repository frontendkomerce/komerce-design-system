import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['toggle-group/basic', 'toggle-group/sizes'] as const;

test.describe(`ToggleGroup docs (${FRAMEWORK})`, () => {
  test('ToggleGroup: klik memilih item lain dan memperbarui nilai aktif', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'toggle-group');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const box = docs.demoBox('toggle-group/basic');
    const valueEl = box.locator('[data-testid="toggle-group-value"]');
    await expect(valueEl).toContainText('Harian');

    const buttons = box.locator('button[aria-pressed]');
    await buttons.nth(1).click();
    await expect(valueEl).toContainText('Mingguan');
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  test('ToggleGroup: ArrowRight dan ArrowLeft memindahkan fokus di dalam grup', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'toggle-group');
    await docs.goto();

    const box = docs.demoBox('toggle-group/basic');
    const buttons = box.locator('button[aria-pressed]');
    await buttons.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(buttons.nth(1)).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(buttons.nth(0)).toBeFocused();
  });
});
