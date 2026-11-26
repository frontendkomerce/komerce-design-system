import { expect, test } from '@playwright/test';

const FRAMEWORK = (process.env.FRAMEWORK || 'react').trim();

test.describe(`Form docs (${FRAMEWORK})`, () => {
  test('Form: validasi dasar, cross-field password, punish-late/reward-early, dan reset', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(`/${FRAMEWORK}/components/form`);
    const box = page.locator('[data-testid="scenario-form-basic"]');
    await expect(box).toBeVisible();
    await expect(page.locator('[data-testid="scenario-form-async"]')).toBeVisible();
    await expect(page.locator('[data-testid="scenario-form-all-fields"]')).toBeVisible();
    await expect(page.locator('[data-testid="scenario-form-isolation"]')).toBeVisible();

    const inputs = box.locator('input');

    // Submit empty -> triggers all 4 required errors
    await box.getByRole('button', { name: 'Daftar Akun' }).click();
    await expect(box.locator('[data-testid="form-basic-status"]')).toContainText('Validasi gagal (4 field)');
    await expect(box).toContainText('Nama lengkap wajib diisi.');

    // Fill valid fields with mismatched password -> cross-field error
    await inputs.nth(0).fill('Budi Santoso');
    await inputs.nth(1).fill('budi@komerce.id');
    await inputs.nth(2).fill('rahasia123');
    await inputs.nth(3).fill('berbeda123');
    await inputs.nth(3).blur();
    await expect(box).toContainText('Konfirmasi kata sandi tidak cocok.');

    // Reward early: fix confirmPassword -> error disappears and submit succeeds
    await inputs.nth(3).fill('rahasia123');
    await box.getByRole('button', { name: 'Daftar Akun' }).click();
    await expect(box.locator('[data-testid="form-basic-status"]')).toContainText('Terkirim: Budi Santoso (budi@komerce.id)');

    // Reset clears inputs & status
    await box.getByRole('button', { name: 'Reset' }).click();
    await expect(box.locator('[data-testid="form-basic-status"]')).toContainText('Form direset');
    await expect(inputs.nth(0)).toHaveValue('');
    expect(errors).toEqual([]);
  });

  test('Form: validasi async dengan debounce, AbortSignal, setFieldError, dan clearFieldErrors', async ({ page }) => {
    await page.goto(`/${FRAMEWORK}/components/form`);
    const box = page.locator('[data-testid="scenario-form-async"]');
    const usernameInput = box.locator('input').nth(0);

    // Trigger taken username 'admin' via submit (bypasses debounce)
    await usernameInput.fill('admin');
    await box.getByRole('button', { name: 'Simpan' }).click();
    await expect(box).toContainText('Username "admin" sudah digunakan.');
    await expect(box.locator('[data-testid="form-async-status"]')).toContainText('Gagal:');

    // Change to available username -> passes
    await usernameInput.fill('budi_shop');
    await box.getByRole('button', { name: 'Simpan' }).click();
    await expect(box.locator('[data-testid="form-async-status"]')).toContainText('Username "budi_shop" valid & tersimpan');

    // Server error via setFieldError & clearFieldErrors
    await box.getByRole('button', { name: 'Simulasi Server Error' }).click();
    await expect(box).toContainText('Kode kupon sudah kedaluwarsa di server.');
    await box.getByRole('button', { name: 'Bersihkan Error' }).click();
    await expect(box).not.toContainText('Kode kupon sudah kedaluwarsa di server.');
  });

  test('Form: matriks komponen all-fields dengan bindCheckboxField dan bindRadioField', async ({ page }) => {
    await page.goto(`/${FRAMEWORK}/components/form`);
    const box = page.locator('[data-testid="scenario-form-all-fields"]');

    // Submit without agreeing terms -> fails agreeTerms
    await box.getByRole('button', { name: 'Simpan Konfigurasi' }).click();
    await expect(box.locator('[data-testid="form-all-status"]')).toContainText('agreeTerms');

    // Select Pro Business radio & check agreeTerms checkbox
    await box.getByText('Pro Business').click();
    await box.getByText('Saya menyetujui syarat').click();
    await box.getByRole('button', { name: 'Simpan Konfigurasi' }).click();
    await expect(box.locator('[data-testid="form-all-status"]')).toContainText('Valid: Komerce Flagship · jne · paket pro · 25kg');
  });

  test('Form: isolasi update per-field hanya memperbarui field yang berubah', async ({ page }) => {
    await page.goto(`/${FRAMEWORK}/components/form`);
    const box = page.locator('[data-testid="scenario-form-isolation"]');
    const shopInput = box.locator('input').nth(0);

    await expect(box.locator('[data-testid="isolation-shop-count"]')).toHaveText('updates: 0');
    await expect(box.locator('[data-testid="isolation-city-count"]')).toHaveText('updates: 0');

    await shopInput.fill('Toko Maju');
    await expect(box.locator('[data-testid="isolation-shop-count"]')).not.toHaveText('updates: 0');
    await expect(box.locator('[data-testid="isolation-city-count"]')).toHaveText('updates: 0');
  });
});
