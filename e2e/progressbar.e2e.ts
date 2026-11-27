import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Progressbar docs (${FRAMEWORK})`, () => {
  test('Progressbar: memperbarui aria-valuenow dan persentase saat tombol diklik', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'progressbar');
    await docs.goto();
    await docs.assertScenariosAndMeta(['progressbar/basic']);
    const box = docs.demoBox('progressbar/basic');
    const bar = box.locator('[role="progressbar"]').first();
    await expect(bar).toHaveAttribute('aria-valuenow', '40');
    await box.locator('button').filter({ hasText: '+20%' }).click();
    await expect(bar).toHaveAttribute('aria-valuenow', '60');
    expect(errors).toEqual([]);
  });
});
