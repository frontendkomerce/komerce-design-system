import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`MenuItem docs (${FRAMEWORK})`, () => {
  test('MenuItem: klik membuka submenu dan status disabled menonaktifkan item', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'menu-item');
    await docs.goto();
    await docs.assertScenariosAndMeta(['menu-item/basic']);

    const box = docs.demoBox('menu-item/basic');
    const submenuBtn = box.locator('button').filter({ hasText: 'Pengaturan Kurir' }).first();
    await expect(submenuBtn).toHaveAttribute('aria-expanded', 'false');
    await submenuBtn.click();
    await expect(submenuBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(box).toContainText('JNE & SiCepat');
    await expect(box.locator('button[disabled]').first()).toBeDisabled();
    expect(errors).toEqual([]);
  });
});
