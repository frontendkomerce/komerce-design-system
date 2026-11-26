import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = ['spinner/basic', 'spinner/variants'] as const;

test.describe(`Spinner docs (${FRAMEWORK})`, () => {
  test('Spinner: merender role=status dan aria-live=polite pada seluruh varian', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'spinner');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const statusEl = docs.demoBox('spinner/basic').locator('[role="status"]').first();
    await expect(statusEl).toBeVisible();
    await expect(statusEl).toHaveAttribute('aria-live', 'polite');
    await expect(docs.demoBox('spinner/variants').locator('[role="status"]')).toHaveCount(4);
    expect(errors).toEqual([]);
  });
});
