import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['fab/basic', 'fab/variants', 'fab/disabled'] as const;

test.describe(`FAB docs (${FRAMEWORK})`, () => {
  test('Skenario & Blok Konten: merender 3 skenario FAB beserta API dan keyboard', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'fab');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);
    await expect(docs.main).toContainText('placement');
    await expect(docs.main).toContainText('Enter / Space');
  });

  test('FAB: klik serta tombol Enter dan Space memicu event handler', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'fab');
    await docs.goto();

    const box = docs.demoBox('fab/basic');
    const button = box.locator('button').first();
    const counter = box.locator('[data-testid="fab-click-count"]');
    await expect(counter).toContainText('0');

    await button.click();
    await expect(counter).toContainText('1');

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(counter).toContainText('2');

    await page.keyboard.press('Space');
    await expect(counter).toContainText('3');
    expect(errors).toEqual([]);
  });

  test('FAB: status disabled menonaktifkan klik dan tombol', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'fab');
    await docs.goto();
    const disabledBtn = docs.demoBox('fab/disabled').locator('button[disabled]').first();
    await expect(disabledBtn).toBeDisabled();
  });
});
