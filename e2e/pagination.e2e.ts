import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Pagination docs (${FRAMEWORK})`, () => {
  test('Pagination: klik tombol Berikutnya dan nomor halaman memperbarui halaman aktif', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'pagination');
    await docs.goto();
    await docs.assertScenariosAndMeta(['pagination/basic']);

    const box = docs.demoBox('pagination/basic');
    const current = box.locator('[data-testid="pagination-current"]');
    await expect(current).toContainText('1');

    await box.locator('button[aria-label="Berikutnya"]').click();
    await expect(current).toContainText('2');

    await box.locator('button[aria-label="Page 3"]').click();
    await expect(current).toContainText('3');
    expect(errors).toEqual([]);
  });
});
