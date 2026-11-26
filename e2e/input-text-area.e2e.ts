import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputTextArea docs (${FRAMEWORK})`, () => {
  test('InputTextArea: mengetik teks memperbarui nilai dan panjang karakter', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-text-area');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-text-area/basic']);

    const box = docs.demoBox('input-text-area/basic');
    const textarea = box.locator('textarea').first();
    await textarea.fill('Titip satpam');
    await expect(box.locator('[data-testid="input-textarea-value"]')).toContainText('12 karakter');
    expect(errors).toEqual([]);
  });
});
