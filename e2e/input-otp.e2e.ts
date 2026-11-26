import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputOTP docs (${FRAMEWORK})`, () => {
  test('InputOTP: mengetik digit mengisi kotak OTP dan memperbarui nilai', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-otp');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-otp/basic']);

    const box = docs.demoBox('input-otp/basic');
    const firstInput = box.locator('input[inputmode="numeric"], input[type="text"]').first();
    await firstInput.focus();
    await page.keyboard.type('123');
    await expect(box.locator('[data-testid="otp-value"]')).toContainText('123');
    expect(errors).toEqual([]);
  });
});
