import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['tabs/basic', 'tabs/disabled', 'tabs/headless-state'] as const;

test.describe(`Tabs docs (${FRAMEWORK})`, () => {
  test('Tabs: klik mengganti panel aktif dan ArrowRight memindahkan fokus tab', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'tabs');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const box = docs.demoBox('tabs/basic');
    const tabs = box.locator('[role="tab"]');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(box).toContainText('48 pesanan');

    await tabs.nth(1).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('Tabs: melewati tab disabled saat navigasi panah dan mendukung controlled createTabsState', async ({
    page,
  }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'tabs');
    await docs.goto();

    // 1. Disabled tab skipped on ArrowRight
    const disBox = docs.demoBox('tabs/disabled');
    const disTabs = disBox.locator('[role="tab"]');
    await expect(disTabs.nth(2)).toBeDisabled();
    await disTabs.nth(1).click();
    await expect(disBox.locator('[data-testid="tabs-disabled-active"]')).toContainText('express');
    await disTabs.nth(1).focus();
    await page.keyboard.press('ArrowRight');
    await expect(disTabs.nth(3)).toBeFocused();
    await expect(disBox.locator('[data-testid="tabs-disabled-active"]')).toContainText('kargo');

    // 2. Controlled createTabsState
    const headlessBox = docs.demoBox('tabs/headless-state');
    const hTabs = headlessBox.locator('[role="tab"]');
    await expect(headlessBox.locator('[data-testid="tabs-headless-active"]')).toContainText('ringkasan');
    await headlessBox.locator('button').filter({ hasText: 'Tab Berikutnya' }).click();
    await expect(headlessBox.locator('[data-testid="tabs-headless-active"]')).toContainText('manifest');
    await expect(hTabs.nth(1)).toHaveAttribute('aria-selected', 'true');

    await hTabs.nth(1).focus();
    await page.keyboard.press('ArrowRight');
    await expect(headlessBox.locator('[data-testid="tabs-headless-active"]')).toContainText('klaim');

    expect(errors).toEqual([]);
  });
});
