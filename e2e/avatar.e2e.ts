import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Avatar docs (${FRAMEWORK})`, () => {
  test('Avatar: merender tipe inisial, ikon, status, dan 5 ukuran', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'avatar');
    await docs.goto();
    await docs.assertScenariosAndMeta(['avatar/basic', 'avatar/sizes']);
    await expect(docs.demoBox('avatar/basic').locator('[role="img"]')).toHaveCount(4);
    await expect(docs.demoBox('avatar/sizes').locator('[role="img"]')).toHaveCount(5);
    expect(errors).toEqual([]);
  });
});
