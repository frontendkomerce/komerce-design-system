import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Sidebar docs (${FRAMEWORK})`, () => {
  test('Sidebar: tombol toggle mengubah data-expanded antara true dan false', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'sidebar');
    await docs.goto();
    await docs.assertScenariosAndMeta(['sidebar/basic']);

    const box = docs.demoBox('sidebar/basic');
    const aside = box.locator('aside[data-expanded]').first();
    await expect(aside).toHaveAttribute('data-expanded', 'true');
    await box.locator('button').filter({ hasText: 'Ciutkan Sidebar' }).click();
    await expect(aside).toHaveAttribute('data-expanded', 'false');
    expect(errors).toEqual([]);
  });
});
