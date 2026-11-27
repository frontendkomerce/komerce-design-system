import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['toast/basic', 'toast/variants'] as const;

test.describe(`Toast docs (${FRAMEWORK})`, () => {
  test('Toast: muncul di sudut kanan atas viewport dan dapat ditutup', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'toast');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    await docs.demoBox('toast/basic').locator('button').first().click();
    const toastEl = page.locator('[role="status"], [role="alert"]').filter({ hasText: /Perubahan Disimpan/i }).first();
    await expect(toastEl).toBeVisible();

    const closeBtn = toastEl.locator('button').last();
    await closeBtn.click();
    await expect(toastEl).toBeHidden();
    expect(errors).toEqual([]);
  });
});
