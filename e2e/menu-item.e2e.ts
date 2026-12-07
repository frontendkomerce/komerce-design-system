import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`MenuItem docs (${FRAMEWORK})`, () => {
  test('MenuItem: submenu terbuka/tertutup, anak aktif menandai induk, dan item disabled tidak aktif', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'menu-item');
    await docs.goto();
    await docs.assertScenariosAndMeta(['menu-item/basic']);

    const box = docs.demoBox('menu-item/basic');
    const parent = box.locator('button').filter({ hasText: 'Produk' }).filter({ hasNotText: 'Daftar' }).first();
    await expect(parent).toHaveAttribute('aria-expanded', 'true');
    await parent.click();
    await expect(parent).toHaveAttribute('aria-expanded', 'false');
    await parent.click();
    await expect(parent).toHaveAttribute('aria-expanded', 'true');

    await expect(parent).not.toHaveAttribute('data-active-child', 'true');
    const child = box.getByText('Daftar Produk', { exact: true });
    await child.click();
    await expect(box.locator('[aria-current="page"]')).toContainText('Daftar Produk');
    await expect(parent).toHaveAttribute('data-active-child', 'true');
    await expect(parent).not.toHaveAttribute('aria-current', 'page');

    await expect(box.locator('button[disabled]').filter({ hasText: 'Laporan Terkunci' })).toBeDisabled();
    expect(errors).toEqual([]);
  });
});
