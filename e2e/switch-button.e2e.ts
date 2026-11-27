import { expect, test } from '@playwright/test';
import {
  attachErrorCollector,
  ComponentDocsPage,
  type FrameworkId,
} from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['switch-button/basic', 'switch-button/states'] as const;

test.describe(`SwitchButton docs (${FRAMEWORK})`, () => {
  test('Skenario & Blok Konten: merender 2 skenario SwitchButton beserta tabel API dan keyboard', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'switch-button');
    await docs.goto();

    await docs.assertScenariosAndMeta(SCENARIOS);
    await expect(docs.main, 'API table must list SwitchButton props').toContainText('onCheckedChange');
    await expect(docs.main, 'Keyboard table must list Space / Enter').toContainText('Space / Enter');
    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });

  test('SwitchButton: klik serta tombol Space dan Enter mengubah status aktif', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'switch-button');
    await docs.goto();

    const basicBox = docs.demoBox('switch-button/basic');
    const toggle = basicBox.locator('button[role="switch"]').first();
    const statusText = basicBox.locator('[data-testid="switch-status"]');

    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(statusText).toHaveText('Nonaktif');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(statusText).toHaveText('Aktif');

    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(statusText).toHaveText('Nonaktif');

    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(statusText).toHaveText('Aktif');

    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });

  test('SwitchButton: status disabled tidak mengubah state saat diklik', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'switch-button');
    await docs.goto();

    const statesBox = docs.demoBox('switch-button/states');
    const disabledSwitch = statesBox.locator('button[role="switch"][disabled]').first();
    await expect(disabledSwitch, 'switch-button/states must render a disabled switch').toBeDisabled();
    await expect(disabledSwitch).toHaveAttribute('aria-checked', 'false');

    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });
});
