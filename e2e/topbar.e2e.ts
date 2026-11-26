import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Topbar docs (${FRAMEWORK})`, () => {
  test('Topbar: merender landmark header dan klik TopbarTrigger memicu handler', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'topbar');
    await docs.goto();
    await docs.assertScenariosAndMeta(['topbar/basic']);

    const box = docs.demoBox('topbar/basic');
    await expect(box.locator('header[aria-label="Header aplikasi"]')).toBeVisible();
    await box.locator('button[aria-label="Buka menu navigasi"]').click();
    await expect(box.locator('[data-testid="topbar-clicks"]')).toContainText('1');
    expect(errors).toEqual([]);
  });
});
