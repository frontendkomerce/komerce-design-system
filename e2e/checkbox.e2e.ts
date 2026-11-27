import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['checkbox/basic', 'checkbox/indeterminate', 'checkbox/states'] as const;

test.describe(`Checkbox docs (${FRAMEWORK})`, () => {
  test('Skenario & Blok Konten: merender 3 skenario Checkbox beserta API dan keyboard', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'checkbox');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);
    await expect(docs.main).toContainText('indeterminate');
    await expect(docs.main).toContainText('Space');
  });

  test('Checkbox: klik dan tombol Space mengubah status centang', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'checkbox');
    await docs.goto();

    const box = docs.demoBox('checkbox/basic');
    const checkbox = box.locator('[role="checkbox"]').first();
    const status = box.locator('[data-testid="checkbox-status"]');
    await expect(status).toContainText('Belum dicentang');

    await checkbox.click();
    await expect(status).toContainText('Tercentang');

    await checkbox.focus();
    await page.keyboard.press('Space');
    await expect(status).toContainText('Belum dicentang');
    expect(errors).toEqual([]);
  });

  test('Checkbox: status indeterminate menampilkan aria-checked=mixed dan memilih semua', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'checkbox');
    await docs.goto();

    const box = docs.demoBox('checkbox/indeterminate');
    const parent = box.locator('[role="checkbox"]').first();
    await expect(parent).toHaveAttribute('aria-checked', 'mixed');

    await parent.click();
    await expect(parent).toHaveAttribute('aria-checked', 'true');
  });
});
