import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = [
  'time-picker/basic',
  'time-picker/range',
  'time-picker/min-max-disabled',
] as const;

test.describe(`TimePicker docs (${FRAMEWORK})`, () => {
  test('TimePicker: mendukung mode single, mode range (Start & End), dan batas waktu minTime/maxTime/disabledTime', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'time-picker');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    // 1. Mode single basic
    const basicBox = docs.demoBox('time-picker/basic');
    await basicBox.locator('[data-floating-anchor]').first().click();
    const basicDialog = basicBox.locator('[role="dialog"]').first();
    await expect(basicDialog).toBeVisible();
    await basicDialog.locator('button').filter({ hasText: /^\s*14\s*$/ }).first().click();
    await basicDialog.locator('button').filter({ hasText: /^\s*30\s*$/ }).last().click();
    await expect(basicBox.locator('[data-testid="timepicker-value"]')).toContainText('14:30');

    // 2. Mode range (2 panels: Start & End)
    const rangeBox = docs.demoBox('time-picker/range');
    await expect(rangeBox.locator('[data-testid="timepicker-range-value"]')).toContainText('09:00 – 17:00');
    await rangeBox.locator('[data-floating-anchor]').first().click();
    const rangeDialog = rangeBox.locator('[role="dialog"]').first();
    await expect(rangeDialog).toBeVisible();
    const startPanel = rangeDialog.locator('[data-range-panel="start"]');
    const endPanel = rangeDialog.locator('[data-range-panel="end"]');
    await startPanel.locator('button').filter({ hasText: /^\s*10\s*$/ }).first().click();
    // In endPanel, hour 08 (< start hour 10) must be disabled automatically
    await expect(endPanel.locator('button').filter({ hasText: /^\s*08\s*$/ }).first()).toBeDisabled();
    await endPanel.locator('button').filter({ hasText: /^\s*18\s*$/ }).first().click();
    await endPanel.locator('button').filter({ hasText: /^\s*30\s*$/ }).last().click();
    await expect(rangeBox.locator('[data-testid="timepicker-range-value"]')).toContainText('10:00 – 18:30');

    // 3. minTime / maxTime / disabledTime on single and range
    const mmBox = docs.demoBox('time-picker/min-max-disabled');
    await mmBox.locator('[data-floating-anchor]').first().click();
    const singleMmDialog = mmBox.locator('[role="dialog"]').first();
    await expect(singleMmDialog.locator('button').filter({ hasText: /^\s*08\s*$/ }).first()).toBeDisabled();
    await expect(singleMmDialog.locator('button').filter({ hasText: /^\s*12\s*$/ }).first()).toBeDisabled(); // Lunch hour disabled
    await expect(singleMmDialog.locator('button').filter({ hasText: /^\s*18\s*$/ }).first()).toBeDisabled();
    await singleMmDialog.locator('button').filter({ hasText: /^\s*11\s*$/ }).first().click();
    await singleMmDialog.locator('button').filter({ hasText: /^\s*15\s*$/ }).last().click();
    await expect(mmBox.locator('[data-testid="timepicker-minmax-value"]')).toContainText('Jam Kurir: 11:15');

    expect(errors).toEqual([]);
  });
});
