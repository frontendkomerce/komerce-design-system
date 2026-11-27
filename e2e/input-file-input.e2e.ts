import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputFileInput docs (${FRAMEWORK})`, () => {
  test('InputFileInput: merender kolom unggah dan menerima berkas melalui input file', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-file-input');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-file-input/basic']);

    const box = docs.demoBox('input-file-input/basic');
    await expect(box).toContainText('Dokumen Invoice');
    const fileInput = box.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'invoice-001.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4'),
    });
    await expect(box).toContainText('invoice-001.pdf');
    expect(errors).toEqual([]);
  });
});
