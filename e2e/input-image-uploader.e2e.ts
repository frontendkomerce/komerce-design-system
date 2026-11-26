import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputImageUploader docs (${FRAMEWORK})`, () => {
  test('InputImageUploader: merender area unggah gambar beserta input berkas', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-image-uploader');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-image-uploader/basic']);

    const box = docs.demoBox('input-image-uploader/basic');
    await expect(box).toContainText('Foto Produk Utama');
    await expect(box.locator('input[type="file"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});
