import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Stepper docs (${FRAMEWORK})`, () => {
  test('Stepper: klik langkah memperbarui tahap aktif', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'stepper');
    await docs.goto();
    await docs.assertScenariosAndMeta(['stepper/basic']);

    const box = docs.demoBox('stepper/basic');
    const active = box.locator('[data-testid="stepper-active"]');
    await expect(active).toContainText('Alamat Tujuan');

    await box.getByText('Konfirmasi').click();
    await expect(active).toContainText('Konfirmasi');
    expect(errors).toEqual([]);
  });
});
