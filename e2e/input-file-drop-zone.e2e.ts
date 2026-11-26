import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputFileDropZone docs (${FRAMEWORK})`, () => {
  test('InputFileDropZone: merender zona tarik-lepas beserta input berkas', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-file-drop-zone');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-file-drop-zone/basic']);

    const box = docs.demoBox('input-file-drop-zone/basic');
    await expect(box).toContainText('Unggah Manifest Pengiriman');
    await expect(box.locator('input[type="file"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});
