import { expect, test, type Locator } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = [
  'date-picker/basic',
  'date-picker/range',
  'date-picker/month-year',
  'date-picker/natural-language',
  'date-picker/custom-format-time',
  'date-picker/min-max-disabled',
] as const;

test.describe(`DatePicker docs (${FRAMEWORK})`, () => {
  test('DatePicker: membuka kalender, memilih tanggal, dan menutup popup', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'date-picker');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const box = docs.demoBox('date-picker/basic');
    const trigger = box.locator('button').first();
    await trigger.click();

    const dialog = box.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    // The controller's floating effect positions the popover against its anchor (fixed, inline style).
    await expect(dialog).toHaveCSS('position', 'fixed');
    await dialog.locator('button').filter({ hasText: /^\s*15\s*$/ }).first().click();
    await expect(dialog).toHaveCount(0);
    await expect(box.locator('[data-testid="datepicker-value"]')).not.toContainText('(belum dipilih)');
    expect(errors).toEqual([]);
  });

  test('DatePicker: mendukung mode range, month/year, natural-language ID/EN, dan custom format + showTime', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'date-picker');
    await docs.goto();

    // 1. Mode range (interactive calendar start + end click AND preset buttons)
    const rangeBox = docs.demoBox('date-picker/range');
    await expect(rangeBox.locator('[data-testid="datepicker-range-value"]')).toContainText('2026-08-10 – 2026-08-17');
    await rangeBox.locator('[data-floating-anchor]').first().click();
    const rangeDialog = rangeBox.locator('[role="dialog"]').first();
    await expect(rangeDialog).toBeVisible();
    await rangeDialog.locator('[role="grid"]').first().locator('button[data-day="5"]').click();
    await rangeDialog.locator('[role="grid"]').nth(1).locator('button[data-day="18"]').click();
    await expect(rangeBox.locator('[data-testid="datepicker-range-value"]')).toContainText('2026-08-05 – 2026-09-18');
    // Middle range cell (e.g. day 11, Tuesday) must form a continuous flat ribbon (0px border-radius on button)
    const midRadii = await rangeDialog
      .locator('[role="grid"]')
      .first()
      .locator('button[data-day="11"]')
      .evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomLeftRadius, cs.borderBottomRightRadius];
      });
    expect(midRadii).toEqual(['0px', '0px', '0px', '0px']);
    await rangeBox.locator('button').filter({ hasText: '10–20 Agu 2026' }).click();
    await expect(rangeBox.locator('[data-testid="datepicker-range-value"]')).toContainText('2026-08-10 – 2026-08-20');

    // 2. Mode month & year
    const myBox = docs.demoBox('date-picker/month-year');
    await expect(myBox.locator('[data-testid="datepicker-month-value"]')).toContainText('2026-08');
    await expect(myBox.locator('[data-testid="datepicker-year-value"]')).toContainText('2026');
    const monthTrigger = myBox.locator('[data-floating-anchor]').first();
    await monthTrigger.click();
    const monthDialog = myBox.locator('[role="dialog"]').first();
    await expect(monthDialog).toBeVisible();
    await monthDialog.locator('button').filter({ hasText: 'Oct' }).first().click();
    await expect(myBox.locator('[data-testid="datepicker-month-value"]')).toContainText('2026-10');

    // 3. Natural language ID/EN editable input
    const nlBox = docs.demoBox('date-picker/natural-language');
    const nlInput = nlBox.locator('input[type="text"]').first();
    await nlInput.fill('besok');
    await expect(nlBox.locator('[data-testid="datepicker-nl-value"]')).toContainText('2026-08-18');
    await nlBox.locator('button').filter({ hasText: '3 hari lagi' }).click();
    await expect(nlBox.locator('[data-testid="datepicker-nl-value"]')).toContainText('2026-08-20');

    // 4. Custom format (displayValue & hint callback)
    const fmtBox = docs.demoBox('date-picker/custom-format-time');
    await expect(fmtBox).toContainText('17/08/2026');
    await expect(fmtBox.locator('[data-testid="datepicker-format-value"]')).toContainText('2026-08-17 (lengkap)');
    const switchBtn = fmtBox.locator('[role="switch"]').first();
    await switchBtn.click();
    await expect(fmtBox.locator('[data-testid="datepicker-format-value"]')).toContainText('2026-08-17 (ringkas)');

    // 5. minDate="today" (future-only), maxDate="today" + disabledDate (past weekdays), minTime/maxTime
    const mmBox = docs.demoBox('date-picker/min-max-disabled');
    const futureTrigger = mmBox.locator('[data-floating-anchor]').nth(0);
    await futureTrigger.click();
    // Each picker renders its dialog inside its own root only while open.
    const dialogOf = (trigger: Locator) => trigger.locator('xpath=ancestor::*[@data-kd][1]').locator('[role="dialog"]');
    const futureGrid = dialogOf(futureTrigger).locator('[role="grid"]').first();
    await expect(futureGrid.locator('button[data-day="16"]')).toBeDisabled();
    await expect(futureGrid.locator('button[data-day="17"]')).toBeEnabled();
    await futureGrid.locator('button[data-day="21"]').click();
    await expect(mmBox.locator('[data-testid="datepicker-minmax-value"]')).toContainText('Jadwal Maju: 2026-08-21');
    await expect(dialogOf(futureTrigger)).toHaveCount(0);

    const pastTrigger = mmBox.locator('[data-floating-anchor]').nth(1);
    await pastTrigger.click();
    const pastGrid = dialogOf(pastTrigger).locator('[role="grid"]').first();
    await expect(pastGrid.locator('button[data-day="18"]')).toBeDisabled();
    await expect(pastGrid.locator('button[data-day="16"]')).toBeDisabled(); // Sunday skipped
    await pastGrid.locator('button[data-day="13"]').click();
    await expect(mmBox.locator('[data-testid="datepicker-minmax-value"]')).toContainText('Riwayat Mundur: 2026-08-13');

    // Range mode with minDate="today" (Aug 2026 + Sep 2026)
    const futureRangeTrigger = mmBox.locator('[data-floating-anchor]').nth(2);
    await futureRangeTrigger.click();
    const futureRangeDialog = dialogOf(futureRangeTrigger);
    await expect(futureRangeDialog.locator('[role="grid"]').first().locator('button[data-day="16"]')).toBeDisabled();
    await expect(futureRangeDialog.locator('[role="grid"]').nth(1).locator('button[data-day="26"]')).toBeDisabled();
    await futureRangeDialog.locator('[role="grid"]').first().locator('button[data-day="20"]').click();
    await futureRangeDialog.locator('[role="grid"]').nth(1).locator('button[data-day="10"]').click();
    await expect(mmBox.locator('[data-testid="datepicker-minmax-value"]')).toContainText(
      'Rentang Maju: 2026-08-20 – 2026-09-10',
    );

    // Range mode with maxDate="today" (Jul 2026 + Aug 2026)
    const pastRangeTrigger = mmBox.locator('[data-floating-anchor]').nth(3);
    await pastRangeTrigger.click();
    const pastRangeDialog = dialogOf(pastRangeTrigger);
    await expect(pastRangeDialog.locator('[role="grid"]').first().locator('button[data-day="9"]')).toBeDisabled();
    await expect(pastRangeDialog.locator('[role="grid"]').nth(1).locator('button[data-day="18"]')).toBeDisabled();
    await pastRangeDialog.locator('[role="grid"]').first().locator('button[data-day="15"]').click();
    await pastRangeDialog.locator('[role="grid"]').nth(1).locator('button[data-day="12"]').click();
    await expect(mmBox.locator('[data-testid="datepicker-minmax-value"]')).toContainText(
      'Rentang Mundur: 2026-07-15 – 2026-08-12',
    );

    expect(errors).toEqual([]);
  });
});
