import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`ListItem docs (${FRAMEWORK})`, () => {
  test('ListItem: merender baris daftar dengan dotTone, marker kustom, dan children bebas', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'list-item');
    await docs.goto();
    await docs.assertScenariosAndMeta(['list-item/markers', 'list-item/custom', 'list-item/basic']);
    const box = docs.demoBox('list-item/basic');
    await expect(box).toContainText('JNE Reguler');
    await expect(box).toContainText('TOP');
    await expect(box).toContainText('540');
    expect(errors).toEqual([]);
  });

  test('ListItem: mendukung mode penanda 123 (decimal), alpha, roman, disc, check, dan custom marker', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'list-item');
    await docs.goto();

    const markersBox = docs.demoBox('list-item/markers');
    await expect(markersBox).toContainText('1.');
    await expect(markersBox).toContainText('2.');
    await expect(markersBox).toContainText('3.');

    await markersBox.getByRole('button', { name: 'Disc (•)' }).click();
    await expect(markersBox).toContainText('•');

    await markersBox.getByRole('button', { name: 'a, b, c (Alpha)' }).click();
    await expect(markersBox).toContainText('a.');
    await expect(markersBox).toContainText('b.');

    await markersBox.getByRole('button', { name: 'i, ii, iii (Roman)' }).click();
    await expect(markersBox).toContainText('i.');
    await expect(markersBox).toContainText('ii.');

    await markersBox.getByRole('button', { name: 'Check (✓)' }).click();
    await expect(markersBox).toContainText('✓');

    const customBox = docs.demoBox('list-item/custom');
    await expect(customBox).toContainText('🚀');
    await expect(customBox).toContainText('Instant Courier');
    await expect(customBox).toContainText('NEW');
    expect(errors).toEqual([]);
  });
});
