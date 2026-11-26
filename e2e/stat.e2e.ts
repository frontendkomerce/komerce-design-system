import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Stat docs (${FRAMEWORK})`, () => {
  test('Stat: merender label dan nilai metrik pada seluruh variasi', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'stat');
    await docs.goto();
    await docs.assertScenariosAndMeta(['stat/basic']);
    const box = docs.demoBox('stat/basic');
    await expect(box).toContainText('1.248');
    await expect(box).toContainText('98,4%');
    expect(errors).toEqual([]);
  });
});
