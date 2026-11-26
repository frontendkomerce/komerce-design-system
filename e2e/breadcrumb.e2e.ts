import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Breadcrumb docs (${FRAMEWORK})`, () => {
  test('Breadcrumb: merender jejak navigasi dan aria-current=page pada item terakhir', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'breadcrumb');
    await docs.goto();
    await docs.assertScenariosAndMeta(['breadcrumb/basic']);
    const box = docs.demoBox('breadcrumb/basic');
    await expect(box.locator('nav[aria-label="Jejak navigasi produk"]')).toBeVisible();
    await expect(box.locator('[aria-current="page"]')).toContainText('Detail Pengiriman');
    expect(errors).toEqual([]);
  });
});
