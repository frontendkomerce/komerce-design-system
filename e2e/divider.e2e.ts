import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Divider docs (${FRAMEWORK})`, () => {
  test('Divider: merender pemisah horizontal dan vertikal', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'divider');
    await docs.goto();
    await docs.assertScenariosAndMeta(['divider/basic']);
    const seps = docs.demoBox('divider/basic').locator('[role="separator"]');
    await expect(seps).toHaveCount(3);
    expect(errors).toEqual([]);
  });
});
