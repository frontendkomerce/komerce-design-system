import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Chart docs (${FRAMEWORK})`, () => {
  test('Chart: merender judul, grafik batang, dan legenda seri data', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'chart');
    await docs.goto();
    await docs.assertScenariosAndMeta(['chart/basic']);

    const box = docs.demoBox('chart/basic');
    await expect(box).toContainText('Ringkasan Pengiriman');
    await expect(box).toContainText('Paket Terkirim');
    await expect(box).toContainText('Rab');
    expect(errors).toEqual([]);
  });
});
