import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Card docs (${FRAMEWORK})`, () => {
  test('Card: merender header, isi konten, dan tombol di footer', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'card');
    await docs.goto();
    await docs.assertScenariosAndMeta(['card/basic']);
    const box = docs.demoBox('card/basic');
    await expect(box).toContainText('Ringkasan Gudang');
    await expect(box.locator('button')).toContainText('Lihat Detail');
    expect(errors).toEqual([]);
  });
});
