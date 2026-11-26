import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`MainMenu docs (${FRAMEWORK})`, () => {
  test('MainMenu: klik mengganti menu aktif dan menjaga item disabled', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'main-menu');
    await docs.goto();
    await docs.assertScenariosAndMeta(['main-menu/basic']);

    const box = docs.demoBox('main-menu/basic');
    await expect(box.locator('[data-testid="main-menu-active"]')).toContainText('dashboard');
    await box.locator('button').filter({ hasText: 'Pesanan' }).click();
    await expect(box.locator('[data-testid="main-menu-active"]')).toContainText('orders');
    await expect(box.locator('button[disabled]').first()).toBeDisabled();
    expect(errors).toEqual([]);
  });
});
