import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputDropdown docs (${FRAMEWORK})`, () => {
  test('InputDropdown: klik membuka opsi dan memilih item memperbarui nilai', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-dropdown');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-dropdown/basic', 'input-dropdown/search-affix']);

    const box = docs.demoBox('input-dropdown/basic');
    const trigger = box.locator('button[role="combobox"]').first();
    await expect(box.locator('[data-testid="dropdown-value"]')).toContainText('jne');

    await trigger.click();
    const opt = box.locator('[role="option"]').filter({ hasText: 'SiCepat Express' }).first();
    await expect(opt).toBeVisible();
    await opt.click();
    await expect(box.locator('[data-testid="dropdown-value"]')).toContainText('sicepat');

    const searchBox = docs.demoBox('input-dropdown/search-affix');
    await expect(searchBox).toContainText('Gudang:');
    await expect(searchBox).toContainText('Kurir wajib dipilih.');
    expect(errors).toEqual([]);
  });
});
