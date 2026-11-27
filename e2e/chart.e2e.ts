import { expect, test } from '@playwright/test';
import { attachErrorCollector, ComponentDocsPage, type FrameworkId } from './pages/component.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim() as FrameworkId;
const SCENARIOS = [
  'chart/basic',
  'chart/stacked-horizontal',
  'chart/line-area',
  'chart/zoom-select',
  'chart/pie-donut',
  'chart/scatter-radar',
  'chart/gauge-funnel-waterfall',
] as const;

test.describe(`Chart docs (${FRAMEWORK})`, () => {
  test('Chart: merender judul, grafik batang dengan dimensi nyata (> 0px), dan tooltip terhubung', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'chart');
    await docs.goto();
    await docs.assertScenariosAndMeta(SCENARIOS);

    const box = docs.demoBox('chart/basic');
    await expect(box).toContainText('Ringkasan Pengiriman');
    await expect(box).toContainText('Paket Terkirim');
    await expect(box).toContainText('Rab');

    const bars = box.locator('[role="img"] [data-floating-anchor]');
    await expect(bars).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      const rect = await bars.nth(i).boundingBox();
      expect(rect, `Bar #${i} in chart/basic (${FRAMEWORK}) must have boundingBox`).not.toBeNull();
      expect(rect!.width, `Bar #${i} width in chart/basic (${FRAMEWORK}) must be > 0`).toBeGreaterThan(4);
      expect(rect!.height, `Bar #${i} height in chart/basic (${FRAMEWORK}) must be > 0`).toBeGreaterThan(20);
    }

    await bars.nth(2).hover();
    const tip = box.locator('[role="tooltip"]').first();
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('Rab');
    await expect(tip).toContainText('165');

    expect(errors).toEqual([]);
  });

  test('Chart: merender seluruh varian grafik (Stacked, Horizontal, Line/Area, Pie/Donut, Scatter, Radar, Gauge, Funnel, Waterfall) dengan dimensi > 0px', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'chart');
    await docs.goto();

    const stackedBox = docs.demoBox('chart/stacked-horizontal');
    const stackedAnchors = stackedBox.locator('[role="img"] [data-floating-anchor]');
    await expect(stackedAnchors).toHaveCount(12);
    const firstStackedRect = await stackedAnchors.first().boundingBox();
    expect(firstStackedRect?.width).toBeGreaterThan(4);
    expect(firstStackedRect?.height).toBeGreaterThan(10);
    const horizAnchors = stackedBox.locator('[role="figure"] [data-floating-anchor]');
    await expect(horizAnchors).toHaveCount(4);
    const lastHorizontalRect = await horizAnchors.last().boundingBox();
    expect(lastHorizontalRect?.width).toBeGreaterThan(20);
    expect(lastHorizontalRect?.height).toBeGreaterThan(4);

    const lineBox = docs.demoBox('chart/line-area');
    const lineSvgRect = await lineBox.locator('svg').first().boundingBox();
    expect(lineSvgRect?.width).toBeGreaterThan(50);
    expect(lineSvgRect?.height).toBeGreaterThan(50);
    const legendBtn = lineBox.locator('[role="button"][aria-pressed]').first();
    await expect(legendBtn).toHaveAttribute('aria-pressed', 'true');
    await legendBtn.click();
    await expect(legendBtn).toHaveAttribute('aria-pressed', 'false');
    await legendBtn.click();
    await expect(legendBtn).toHaveAttribute('aria-pressed', 'true');

    const pieBox = docs.demoBox('chart/pie-donut');
    await expect(pieBox).toContainText('45.2K');
    const pieSvgs = pieBox.locator('svg');
    await expect(pieSvgs).toHaveCount(2);
    const donutRect = await pieSvgs.first().boundingBox();
    expect(donutRect?.width).toBeGreaterThan(50);
    expect(donutRect?.height).toBeGreaterThan(50);

    const scatterRadarBox = docs.demoBox('chart/scatter-radar');
    const scatterAnchorRect = await scatterRadarBox.locator('[role="img"] [data-floating-anchor]').first().boundingBox();
    expect(scatterAnchorRect?.width).toBeGreaterThan(4);
    expect(scatterAnchorRect?.height).toBeGreaterThan(4);
    const radarSvgRect = await scatterRadarBox.locator('svg').first().boundingBox();
    expect(radarSvgRect?.width).toBeGreaterThan(50);
    expect(radarSvgRect?.height).toBeGreaterThan(50);

    const gfwBox = docs.demoBox('chart/gauge-funnel-waterfall');
    await expect(gfwBox).toContainText('84%');
    const gfwAnchors = gfwBox.locator('[role="img"] [data-floating-anchor], [role="figure"] [data-floating-anchor]');
    await expect(gfwAnchors).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      const r = await gfwAnchors.nth(i).boundingBox();
      expect(r?.width, `Anchor #${i} in gauge-funnel-waterfall (${FRAMEWORK}) width > 0`).toBeGreaterThan(4);
      expect(r?.height, `Anchor #${i} in gauge-funnel-waterfall (${FRAMEWORK}) height > 0`).toBeGreaterThan(4);
    }

    expect(errors).toEqual([]);
  });

  test('Chart: mendukung seleksi rentang drag-to-zoom (brush select) dan tombol Reset Zoom', async ({ page }) => {
    const errors = attachErrorCollector(page);
    const docs = new ComponentDocsPage(page, FRAMEWORK, 'chart');
    await docs.goto();

    const zoomBox = docs.demoBox('chart/zoom-select');
    await expect(zoomBox).toContainText('D1');
    await expect(zoomBox).toContainText('D8');

    const barPlot = zoomBox.locator('[role="img"]').nth(1);
    await barPlot.scrollIntoViewIfNeeded();
    const plotRect = await barPlot.boundingBox();
    expect(plotRect).not.toBeNull();

    const startX = plotRect!.x + plotRect!.width * 0.2;
    const endX = plotRect!.x + plotRect!.width * 0.65;
    const midY = plotRect!.y + plotRect!.height * 0.5;

    await page.mouse.move(startX, midY);
    await page.mouse.down();
    await page.mouse.move(endX, midY, { steps: 6 });
    await page.mouse.up();

    const resetBtn = zoomBox.getByRole('button', { name: 'Reset Zoom' });
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(resetBtn).toBeHidden();

    expect(errors).toEqual([]);
  });
});
