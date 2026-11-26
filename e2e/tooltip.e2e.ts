import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['tooltip/basic', 'tooltip/positions'] as const;

test.describe(`Tooltip docs (${FRAMEWORK})`, () => {
  test('Tooltip: fokus pada pemicu menampilkan teks tooltip dan Escape menutupnya', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'tooltip');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const box = docs.demoBox('tooltip/basic');
    const trigger = box.locator('button').first();
    const tip = box.locator('[role="tooltip"]').first();
    await expect(tip).toContainText('Salin nomor resi');

    await trigger.focus();
    await expect(tip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    expect(errors).toEqual([]);
  });
});
