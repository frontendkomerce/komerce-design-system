import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['toggle/basic', 'toggle/sizes'] as const;

test.describe(`Toggle docs (${FRAMEWORK})`, () => {
  test('Toggle: merender 2 skenario, blok konten, dan status disabled', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'toggle');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);
    await expect(docs.main).toContainText('onPressedChange');
    const disabledBtn = docs.demoBox('toggle/sizes').locator('button[disabled]').first();
    await expect(disabledBtn).toBeDisabled();
  });

  test('Toggle: klik serta tombol Space dan Enter mengubah aria-pressed dan status', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'toggle');
    await docs.goto();

    const box = docs.demoBox('toggle/basic');
    const btn = box.locator('button[aria-pressed]').first();
    const status = box.locator('[data-testid="toggle-status"]');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');
    await expect(status).toContainText('Nonaktif');

    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(status).toContainText('Aktif');

    await btn.focus();
    await page.keyboard.press('Space');
    await expect(btn).toHaveAttribute('aria-pressed', 'false');

    await page.keyboard.press('Enter');
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });
});
