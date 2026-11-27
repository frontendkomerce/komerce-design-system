import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Badge docs (${FRAMEWORK})`, () => {
  test('Badge: merender 7 varian semantik dengan teks label', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'badge');
    await docs.goto();
    await docs.assertScenariosAndMeta(['badge/basic']);
    const box = docs.demoBox('badge/basic');
    await expect(box).toContainText('Selesai');
    await expect(box).toContainText('Dibatalkan');
    expect(errors).toEqual([]);
  });
});
