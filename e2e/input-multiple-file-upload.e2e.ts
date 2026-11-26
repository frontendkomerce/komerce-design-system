import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`InputMultipleFileUpload docs (${FRAMEWORK})`, () => {
  test('InputMultipleFileUpload: merender area unggah dan daftar item berkas terlampir', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'input-multiple-file-upload');
    await docs.goto();
    await docs.assertScenariosAndMeta(['input-multiple-file-upload/basic']);

    const box = docs.demoBox('input-multiple-file-upload/basic');
    await expect(box).toContainText('foto-paket-1.jpg');
    await expect(box).toContainText('resi-retur.pdf');
    expect(errors).toEqual([]);
  });
});
