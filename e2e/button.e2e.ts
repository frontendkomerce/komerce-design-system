import { expect, test } from '@playwright/test';
import { ALL_FRAMEWORKS, BUTTON_SCENARIOS, ButtonDocsPage } from './pages/button.page.js';

const FRAMEWORK = (process.env.FRAMEWORK || 'vue2').trim();

test.describe(`Button docs (${FRAMEWORK})`, () => {
  test('Layout & Rute: menampilkan header, toggle 5 framework, sidebar, dan main tanpa iframe', async ({
    page,
  }) => {
    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoHome();
    await expect(docs.header, 'Missing header[data-testid="docs-header"] on home route').toBeVisible();
    await expect(docs.sidebar, 'Missing nav[data-testid="docs-sidebar"] on home route').toBeVisible();

    await docs.gotoButtonPage();
    await expect(page.locator('iframe'), 'Docs page must not use any iframe').toHaveCount(0);
    await expect(docs.header, 'Missing header[data-testid="docs-header"]').toBeVisible();
    await expect(docs.fwToggle, 'Missing framework toggle [data-testid="fw-toggle"]').toBeVisible();
    await expect(docs.sidebar, 'Missing sidebar nav[data-testid="docs-sidebar"]').toBeVisible();
    await expect(docs.main, 'Missing main container main[data-testid="docs-main"]').toBeVisible();

    for (const targetFw of ALL_FRAMEWORKS) {
      const link = docs.fwToggleLink(targetFw);
      await expect(
        link,
        `Missing framework toggle link for "${targetFw}" inside [data-testid="fw-toggle"]`
      ).toHaveAttribute('href', `/${targetFw}/components/button`);
    }

    await expect(docs.sidebar).toContainText('Tindakan');
    await expect(docs.sidebar.locator(`a[href*="/${FRAMEWORK}/components/button"]`)).toBeVisible();

    const headerZ = await docs.header.evaluate((el) => {
      const raw = window.getComputedStyle(el).zIndex;
      return raw === 'auto' ? 0 : Number(raw);
    });
    expect(headerZ, 'Chrome header z-index must stay below library overlays (< 50)').toBeLessThan(50);
  });

  test('Skenario & Blok Konten: merender 5 skenario dengan metadata, aturan CSS demo-box, serta blok API, keyboard, dan status', async ({
    page,
  }) => {
    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoButtonPage();

    for (const id of BUTTON_SCENARIOS) {
      const box = docs.demoBox(id);
      await expect(box, `Missing demo container for scenario "${id}" ([data-testid="demo-box-${id}"])`).toBeVisible();
      const styles = await box.evaluate((el) => {
        const cs = window.getComputedStyle(el);
        return {
          transform: cs.transform,
          filter: cs.filter,
          overflow: cs.overflow,
          overflowX: cs.overflowX,
          overflowY: cs.overflowY,
          contain: cs.contain,
        };
      });
      expect(styles.transform, `demo-box for ${id} must not apply transform`).toBe('none');
      expect(styles.filter, `demo-box for ${id} must not apply filter`).toBe('none');
      expect(styles.overflow, `demo-box for ${id} must not clip overflow`).not.toBe('hidden');
      expect(styles.overflowX, `demo-box for ${id} must not clip overflow-x`).not.toBe('hidden');
      expect(styles.overflowY, `demo-box for ${id} must not clip overflow-y`).not.toBe('hidden');
      expect(styles.contain, `demo-box for ${id} must not apply CSS contain`).toBe('none');

      const meta = docs.scenarioMeta(id);
      await expect(
        meta,
        `Missing scenario metadata element [data-testid="scenario-meta-${id}"]`
      ).toBeVisible();
    }

    const disabledBtn = docs.demoBox('button/disabled').locator('button[disabled]').first();
    await expect(disabledBtn, 'button/disabled scenario must render a disabled button').toBeDisabled();

    await expect(docs.main, 'API table must list Button props').toContainText('roundness');
    await expect(docs.main, 'Keyboard table must list Enter / Space').toContainText('Enter / Space');
  });

  test('Button: klik serta tombol Enter dan Space memicu event handler', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.location().url.includes('fonts.gstatic.com')) {
        errors.push(msg.text());
      }
    });

    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoButtonPage();

    const basicBox = docs.demoBox('button/basic');
    await expect(basicBox, 'Missing demo-box for button/basic').toBeVisible();
    const button = basicBox.locator('button').first();
    await expect(button).toBeVisible();

    const beforeText = (await basicBox.innerText()).trim();
    await button.click();
    await expect(basicBox).not.toHaveText(beforeText);

    const afterClickText = (await basicBox.innerText()).trim();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(basicBox).not.toHaveText(afterClickText);

    const afterEnterText = (await basicBox.innerText()).trim();
    await page.keyboard.press('Space');
    await expect(basicBox).not.toHaveText(afterEnterText);

    expect(errors, `Unexpected console/page errors: ${errors.join('; ')}`).toEqual([]);
  });

  test('Toast: muncul di sudut kanan atas viewport di luar kotak demo', async ({ page }) => {
    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoButtonPage();

    const toastBox = docs.demoBox('toast/basic');
    await expect(toastBox, 'Missing demo-box for toast/basic').toBeVisible();
    const trigger = toastBox.locator('button').first();
    await trigger.click();

    const toastEl = page.locator('[role="status"], [role="alert"]').filter({ hasText: /Perubahan Disimpan|Simpan|Toast/i }).first();
    await expect(toastEl, 'Toast notification did not appear after clicking trigger').toBeVisible();

    const pos = await toastEl.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return {
        top: r.top,
        right: r.right,
        vw: window.innerWidth,
        vh: window.innerHeight,
      };
    });
    expect(pos.top, 'Toast should be positioned near the top of the viewport').toBeLessThan(160);
    expect(pos.right, 'Toast should be positioned near the right edge of the viewport').toBeGreaterThan(pos.vw - 160);
  });

  test('AlertDialog: menutupi viewport, mengunci scroll, dan menjebak fokus Tab', async ({ page }) => {
    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoButtonPage();

    const dialogBox = docs.demoBox('alert-dialog/basic');
    await expect(dialogBox, 'Missing demo-box for alert-dialog/basic').toBeVisible();
    const trigger = dialogBox.locator('button').first();
    await trigger.click();

    const dialog = page.locator('[role="alertdialog"]').first();
    await expect(dialog, 'AlertDialog [role="alertdialog"] should be visible').toBeVisible();

    const lockAndCover = await dialog.evaluate((el) => {
      const layer = el.closest('[data-modal-layer]') || el.parentElement!;
      const rect = layer.getBoundingClientRect();
      return {
        bodyOverflow: document.body.style.overflow || window.getComputedStyle(document.body).overflow,
        width: rect.width,
        height: rect.height,
        vw: window.innerWidth,
        vh: window.innerHeight,
      };
    });
    expect(lockAndCover.bodyOverflow, 'Body scroll must be locked while AlertDialog is open').toBe('hidden');
    expect(lockAndCover.width).toBeGreaterThanOrEqual(lockAndCover.vw - 2);
    expect(lockAndCover.height).toBeGreaterThanOrEqual(lockAndCover.vh - 2);

    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside, `Focus escaped AlertDialog on Tab press #${i + 1}`).toBe(true);
    }
  });

  test('AlertDialog: tombol Escape menutup dialog dan mengembalikan fokus ke pemicu', async ({ page }) => {
    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoButtonPage();

    const dialogBox = docs.demoBox('alert-dialog/basic');
    await expect(dialogBox, 'Missing demo-box for alert-dialog/basic').toBeVisible();
    const trigger = dialogBox.locator('button').first();
    await trigger.focus();
    await trigger.click();

    const dialog = page.locator('[role="alertdialog"]').first();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog, 'AlertDialog should close on Escape').toBeHidden();

    const focusAndScroll = await trigger.evaluate((btn) => ({
      activeIsTrigger: document.activeElement === btn || btn.contains(document.activeElement),
      bodyOverflow: document.body.style.overflow,
    }));
    expect(focusAndScroll.activeIsTrigger, 'Focus must return to the trigger button after Escape').toBe(true);
    expect(focusAndScroll.bodyOverflow, 'Scroll lock must be released after closing AlertDialog').not.toBe('hidden');
  });

  test('Rute layar penuh: merender skenario tanpa chrome dokumentasi dan bebas error konsol', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.location().url.includes('fonts.gstatic.com')) {
        errors.push(msg.text());
      }
    });

    const docs = new ButtonDocsPage(page, FRAMEWORK);
    await docs.gotoFullscreenScenario('button/basic');

    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(page.locator('header[data-testid="docs-header"], header[data-testid="docs-chrome-header"]')).toHaveCount(0);
    await expect(page.locator('nav[data-testid="docs-sidebar"]')).toHaveCount(0);

    const button = page.locator('button').first();
    await expect(button).toBeVisible();
    await button.click();

    expect(errors, `Unexpected console/page errors on fullscreen route: ${errors.join('; ')}`).toEqual([]);
  });
});
