import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Slider docs (${FRAMEWORK})`, () => {
  test('Slider: merender nilai awal dan merespons perubahan input range', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'slider');
    await docs.goto();
    await docs.assertScenariosAndMeta(['slider/basic']);

    const box = docs.demoBox('slider/basic');
    const range = box.locator('input[type="range"]').first();
    await expect(box.locator('[data-testid="slider-value"]')).toContainText('50 kg');
    await range.fill('75');
    await expect(box.locator('[data-testid="slider-value"]')).toContainText('75 kg');
    expect(errors).toEqual([]);
  });
});
