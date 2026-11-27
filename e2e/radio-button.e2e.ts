import { expect, test } from '@playwright/test';
import {
  attachErrorCollector,
  ComponentDocsPage,
  type FrameworkId,
} from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['radio-button/basic', 'radio-button/states'] as const;

test.describe(`RadioButton docs (${FRAMEWORK})`, () => {
  test('Skenario & Blok Konten: merender 2 skenario RadioButton beserta tabel API dan keyboard', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'radio-button');
    await docs.goto();

    await docs.assertScenariosAndMeta(SCENARIOS);
    await expect(docs.main, 'API table must list RadioButton props').toContainText('labelPosition');
    await expect(docs.main, 'Keyboard table must list ArrowDown').toContainText('ArrowDown');
    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });

  test('RadioButton: klik dan tombol panah keyboard mengubah opsi terpilih', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'radio-button');
    await docs.goto();

    const basicBox = docs.demoBox('radio-button/basic');
    const selectedText = basicBox.locator('[data-testid="radio-selected"]');
    const jneRadio = basicBox.locator('input[type="radio"][value="jne"]');
    const sicepatRadio = basicBox.locator('input[type="radio"][value="sicepat"]');
    const jntRadio = basicBox.locator('input[type="radio"][value="jnt"]');

    await expect(selectedText).toContainText('jne');
    await expect(jneRadio).toBeChecked();

    await basicBox.locator('label').filter({ hasText: 'SiCepat' }).click();
    await expect(selectedText).toContainText('sicepat');
    await expect(sicepatRadio).toBeChecked();

    await sicepatRadio.focus();
    await page.keyboard.press('ArrowDown');
    await expect(selectedText).toContainText('jnt');
    await expect(jntRadio).toBeChecked();

    await page.keyboard.press('ArrowUp');
    await expect(selectedText).toContainText('sicepat');
    await expect(sicepatRadio).toBeChecked();

    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });

  test('RadioButton: status disabled tidak dapat dipilih dan error menandai aria-invalid', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'radio-button');
    await docs.goto();

    const statesBox = docs.demoBox('radio-button/states');
    const disabledRadio = statesBox.locator('input[type="radio"][disabled]').first();
    await expect(disabledRadio, 'radio-button/states must render a disabled radio').toBeDisabled();

    const errorRadio = statesBox.locator('input[type="radio"][aria-invalid="true"]').first();
    await expect(errorRadio, 'radio-button/states must render an error radio with aria-invalid="true"').toHaveAttribute(
      'aria-invalid',
      'true'
    );

    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });
});
