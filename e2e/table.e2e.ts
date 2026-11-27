import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;

test.describe(`Table docs (${FRAMEWORK})`, () => {
  test('Table: merender baris data, seleksi checkbox, dan pengurutan kolom', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'table');
    await docs.goto();
    await expect(page).toHaveTitle(/Table — Komerce Design System/);
    await docs.assertScenariosAndMeta(['table/basic']);

    const box = docs.demoBox('table/basic');
    await expect(box).toContainText('Budi Santoso');
    await expect(box).toContainText('Sari Wulandari');
    await expect(box.locator('[data-testid="table-sort-state"]')).toContainText('none');
    await expect(box.locator('tbody tr').first()).toContainText('Budi Santoso');

    const sortBtn = box.locator('th button').filter({ hasText: 'Pelanggan' });
    await expect(sortBtn.locator('svg')).toHaveCount(0);

    await sortBtn.click();
    await expect(box.locator('[data-testid="table-sort-state"]')).toContainText('asc');
    await expect(sortBtn.locator('svg')).toHaveCount(1);
    await expect(box.locator('tbody tr').first()).toContainText('Budi Santoso');

    await sortBtn.click();
    await expect(box.locator('[data-testid="table-sort-state"]')).toContainText('desc');
    await expect(sortBtn.locator('svg')).toHaveCount(1);
    await expect(box.locator('tbody tr').first()).toContainText('Sari Wulandari');

    await sortBtn.click();
    await expect(box.locator('[data-testid="table-sort-state"]')).toContainText('none');
    await expect(sortBtn.locator('svg')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('Table: mendukung createTableController, collapsible row, merge cell (colSpan/rowSpan), serta virtual dan infinite scroll', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'table');
    await docs.goto();
    await docs.assertScenariosAndMeta([
      'table/basic',
      'table/headless',
      'table/collapsible',
      'table/tree',
      'table/span',
      'table/virtual',
    ]);

    // 1. Headless controller (search + pagination + sort)
    const headlessBox = docs.demoBox('table/headless');
    await expect(headlessBox.locator('[data-testid="table-headless-summary"]')).toContainText('Halaman 1/2 (5 data)');
    await expect(headlessBox.locator('tbody tr')).toHaveCount(3);

    // 2. Collapsible rows (BND-01 default expanded, BND-02 collapsed -> click to expand)
    const colBox = docs.demoBox('table/collapsible');
    await expect(colBox).toContainText('Rincian BND-01');
    await expect(colBox).not.toContainText('Rincian BND-02');
    await colBox.locator('tbody tr').nth(2).locator('button').click();
    await expect(colBox).toContainText('Rincian BND-02');

    // 3. Merge cell / row (colSpan & rowSpan)
    const spanBox = docs.demoBox('table/span');
    await expect(spanBox.locator('th[rowspan="2"]')).toHaveCount(2);
    await expect(spanBox.locator('th[colspan="2"]')).toHaveCount(1);
    await expect(spanBox.locator('tbody td[rowspan="2"]')).toHaveCount(1);
    await expect(spanBox.locator('tfoot td[colspan="3"]')).toHaveCount(1);

    // 4. Virtual scroll & infinite scroll (appendRows + repeated scroll stability without height collapse)
    const virtBox = docs.demoBox('table/virtual');
    await expect(virtBox.locator('[data-testid="table-virtual-total"]')).toContainText('Dataset: 60 baris');
    const renderedCount = await virtBox.locator('tbody tr').count();
    expect(renderedCount).toBeLessThan(20);

    const scrollContainer = virtBox.locator('table').locator('..');
    const initialClientHeight = await scrollContainer.evaluate((el) => el.clientHeight);
    for (let step = 1; step <= 15; step++) {
      await scrollContainer.evaluate((el, st) => {
        el.scrollTop = st;
        el.dispatchEvent(new Event('scroll', { bubbles: true }));
      }, step * 40);
    }
    const afterScroll = await scrollContainer.evaluate((el) => ({
      clientHeight: el.clientHeight,
      scrollTop: el.scrollTop,
    }));
    expect(afterScroll.clientHeight).toBe(initialClientHeight);
    expect(afterScroll.scrollTop).toBe(600);
    await expect(virtBox.locator('[data-testid="table-virtual-total"]')).toContainText('Window #17');

    await virtBox.locator('button').filter({ hasText: 'Muat 30 Baris Lagi' }).click();
    await expect(virtBox.locator('[data-testid="table-virtual-total"]')).toContainText('Dataset: 90 baris');

    expect(errors).toEqual([]);
  });

  test('Table: mendukung tree getSubRows, sticky left/right, TableLoading/TableEmpty, dan bulk action clearSelection', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'table');
    await docs.goto();
    await docs.assertScenariosAndMeta(['table/headless', 'table/tree']);

    // 1. Bulk action clearSelection, TableLoading, and TableEmpty in table/headless
    const headlessBox = docs.demoBox('table/headless');
    await expect(headlessBox.locator('[data-testid="table-headless-summary"]')).toContainText('Terpilih: 1');
    await headlessBox.locator('button').filter({ hasText: 'Reset Pilihan' }).click();
    await expect(headlessBox.locator('[data-testid="table-headless-summary"]')).toContainText('Terpilih: 0');
    await expect(headlessBox.locator('button').filter({ hasText: 'Reset Pilihan' })).toHaveCount(0);

    // TableLoading toggle
    await headlessBox.locator('button').filter({ hasText: 'Simulasi Loading' }).click();
    await expect(headlessBox.locator('[role="status"][aria-label="Memuat data pesanan..."]')).toBeVisible();
    await headlessBox.locator('button').filter({ hasText: 'Selesai Loading' }).click();
    await expect(headlessBox.locator('[role="status"][aria-label="Memuat data pesanan..."]')).toHaveCount(0);

    // TableEmpty state & CTA reset
    await headlessBox.locator('button').filter({ hasText: 'Simulasi Kosong' }).click();
    await expect(headlessBox).toContainText('Pesanan tidak ditemukan');
    await headlessBox.locator('button').filter({ hasText: 'Reset Pencarian' }).click();
    await expect(headlessBox.locator('[data-testid="table-headless-summary"]')).toContainText('Terpilih: 1 · Halaman 1/2 (5 data)');

    // 2. Tree getSubRows (defaultExpandAll, collapseAll, expandAll) & sticky left/right columns in table/tree
    const treeBox = docs.demoBox('table/tree');
    await expect(treeBox.locator('[data-testid="table-tree-summary"]')).toContainText('Baris Tampil: 6 · Terbuka: 2');
    await expect(treeBox).toContainText('Hub Bandung Raya');
    await expect(treeBox).toContainText('Hub Surabaya Kota');

    // Verify sticky left & sticky right cells exist on header and body
    await expect(treeBox.locator('th.kd\\:sticky.kd\\:left-0')).toHaveCount(1);
    await expect(treeBox.locator('th.kd\\:sticky.kd\\:right-0')).toHaveCount(1);
    await expect(treeBox.locator('td.kd\\:sticky.kd\\:left-0')).toHaveCount(6);
    await expect(treeBox.locator('td.kd\\:sticky.kd\\:right-0')).toHaveCount(6);

    // Collapse all -> only 2 root regions visible
    await treeBox.locator('button').filter({ hasText: 'Tutup Semua' }).click();
    await expect(treeBox.locator('[data-testid="table-tree-summary"]')).toContainText('Baris Tampil: 2 · Terbuka: 0');
    await expect(treeBox).not.toContainText('Hub Bandung Raya');

    // Expand all -> 6 rows visible again
    await treeBox.locator('button').filter({ hasText: 'Buka Semua' }).click();
    await expect(treeBox.locator('[data-testid="table-tree-summary"]')).toContainText('Baris Tampil: 6 · Terbuka: 2');
    await expect(treeBox).toContainText('Hub Bandung Raya');

    // Verify headless API reference tables, new structured sections, collapsed-by-default code, TOC, and keyboard table
    await expect(docs.main).toContainText('Pilih Pendekatan');
    await expect(docs.main).toContainText('Mulai Cepat');
    await expect(docs.main).toContainText('Pola Umum');
    await expect(docs.main).toContainText('TableControllerOptions');
    await expect(docs.main).toContainText('TableSnapshot');
    await expect(docs.main).toContainText('bindExpandTrigger');
    await expect(docs.main).toContainText('Enter / Space (Chevron TableExpandCell)');

    // Code blocks in scenarios are collapsed by default and expand on click
    await expect(page.locator('[data-testid="code-block-table/basic"]')).toHaveCount(0);
    await page.locator('[data-testid="code-toggle-table/basic"]').click();
    await expect(page.locator('[data-testid="code-block-table/basic"]')).toBeVisible();

    // Verify "Di Halaman Ini" TOC includes the new structure and subsections
    const toc = page.locator('[aria-label="Di Halaman Ini"]');
    await expect(toc).toContainText('Pilih Pendekatan');
    await expect(toc).toContainText('Mulai Cepat');
    await expect(toc).toContainText('Pola Umum');
    await expect(toc).toContainText('Referensi API Controller');
    await expect(toc).toContainText('Referensi API Komponen');
    await expect(toc).toContainText('Aksesibilitas & Keyboard');

    // Verify keyboard table has no "Pengujian" column and Status Verifikasi E2E is removed
    await expect(page.locator('[data-testid="keyboard-table"] th')).toHaveCount(2);
    await expect(page.locator('#status-table')).toHaveCount(0);

    // Verify legacy anchors remain intact
    await expect(page.locator('#scenario-table-basic')).toHaveCount(1);
    await expect(page.locator('#api-table')).toHaveCount(1);
    await expect(page.locator('#api-tableheadercell')).toHaveCount(1);
    await expect(page.locator('#keyboard-table')).toHaveCount(1);

    expect(errors).toEqual([]);
  });
});
