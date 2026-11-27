import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputText docs (${FRAMEWORK})`, () => {
  test('InputText: mengetik teks memperbarui nilai terkontrol', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-text');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-text/basic', 'input-text/affix', 'input-text/states']);

    const box = docs.demoBox('input-text/basic');
    const input = box.locator('input[type="text"]').first();
    await input.fill('Komerce Mart');
    await expect(box.locator('[data-testid="input-text-value"]')).toContainText('Komerce Mart');

    const affixBox = docs.demoBox('input-text/affix');
    await expect(affixBox).toContainText('Rp');
    await expect(affixBox).toContainText('+62');
    await expect(affixBox).toContainText('https://');
    await expect(affixBox).toContainText('.komerce.id');

    const statesBox = docs.demoBox('input-text/states');
    await expect(statesBox).toContainText('Email sudah terdaftar.');
    expect(errors).toEqual([]);
  });
});
