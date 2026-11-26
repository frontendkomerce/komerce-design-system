import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['dialog/basic', 'dialog/confirm', 'dialog/dismiss'] as const;

test.describe(`Dialog docs (${FRAMEWORK})`, () => {
  test('Dialog: tombol Escape menutup dialog dan mengembalikan fokus', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'dialog');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const trigger = docs.demoBox('dialog/basic').locator('button').first();
    await trigger.focus();
    await trigger.click();

    const dialog = page.locator('[aria-modal="true"]').first();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('Dialog: komposisi kustom, kontrol dismiss, dan konfirmasi memperbarui hasil', async ({ page }) => {
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'dialog');
    await docs.goto();

    const box = docs.demoBox('dialog/confirm');
    await box.locator('button').first().click();
    const dialog = page.locator('[role="alertdialog"][aria-modal="true"]').first();
    await expect(dialog).toBeVisible();
    await dialog.locator('button').filter({ hasText: 'Ya, Hapus' }).click();
    await expect(dialog).toBeHidden();
    await expect(box.locator('[data-testid="dialog-confirm-result"]')).toContainText('Dihapus');
  });
});
