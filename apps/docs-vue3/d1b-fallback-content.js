import fs from 'node:fs';
import path from 'node:path';

/**
 * TEMPORARY D1b layout reader for branch `feat/docs-vue3` before `packages/docs-content`
 * is merged with the D2/D3/D4 spec layout (`dist/index.json`, `dist/components/<slug>.json`,
 * `dist/api/vue3/<Name>.json`, `content/behaviors/<slug>.json`, `dist/status/vue3.json`).
 *
 * Delete this file (`apps/docs-vue3/d1b-fallback-content.js`) at integration once
 * `packages/docs-content` emits `dist/index.json` and `dist/components/*.json`.
 */
export function loadD1bFallbackContent(docsContentRoot) {
  const legacyButtonPath = path.join(docsContentRoot, 'dist', 'button.json');
  const legacyBlocks = fs.existsSync(legacyButtonPath)
    ? JSON.parse(fs.readFileSync(legacyButtonPath, 'utf-8'))
    : [];

  const introProse = legacyBlocks.find((b) => b.type === 'prose')?.html ||
    '<h1>Button (Tombol Tindakan)</h1><p>Komponen <code>Button</code> digunakan untuk memicu tindakan utama maupun sekunder di dalam antarmuka Komerce Design System.</p>';

  const buttonDoc = {
    slug: 'button',
    title: 'Button',
    family: 'Tindakan',
    apg: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    order: 1,
    blocks: [
      { type: 'prose', html: introProse },
      { type: 'scenario', id: 'button/basic', title: 'Pemakaian Dasar' },
      {
        type: 'prose',
        html: '<h2>2. Varian Tombol (<code>button/variants</code>)</h2><p>Gunakan prop <code>variant</code> untuk menyesuaikan hierarki visual tindakan: <code>primary</code>, <code>secondary</code>, <code>outline</code>, <code>ghost</code>, <code>destructive</code>, dan <code>link</code>.</p>',
      },
      { type: 'scenario', id: 'button/variants', title: 'Varian Tombol' },
      {
        type: 'prose',
        html: '<h2>3. Status Nonaktif (<code>button/disabled</code>)</h2><p>Saat prop <code>disabled</code> bernilai <code>true</code>, tombol menampilkan status nonaktif dan menahan pemanggilan <code>onClick</code>.</p>',
      },
      { type: 'scenario', id: 'button/disabled', title: 'Tombol Nonaktif (Disabled)' },
      {
        type: 'prose',
        html: '<h2>4. Pemicu Notifikasi (<code>toast/basic</code>)</h2><p>Tombol memicu umpan balik melalui <code>createOverlayController</code> dan <code>ToastViewport</code> di sudut kanan atas viewport.</p>',
      },
      { type: 'scenario', id: 'toast/basic', title: 'Pemicu Toast (Top-Right Viewport)' },
      {
        type: 'prose',
        html: '<h2>5. Pemicu Konfirmasi (<code>alert-dialog/basic</code>)</h2><p>Untuk tindakan destruktif, tombol membuka <code>AlertDialog</code> dengan focus trap, kunci scroll, dan penutupan via <code>Escape</code>.</p>',
      },
      { type: 'scenario', id: 'alert-dialog/basic', title: 'Pemicu AlertDialog (Focus Trap & Escape)' },
      { type: 'api', component: 'Button' },
      { type: 'keyboard', component: 'button' },
      { type: 'status', component: 'button' },
    ],
  };

  return {
    indexList: [
      {
        slug: buttonDoc.slug,
        title: buttonDoc.title,
        family: buttonDoc.family,
        apg: buttonDoc.apg,
        order: buttonDoc.order,
      },
    ],
    components: { button: buttonDoc },
    apiTables: {
      Button: [
        { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'Tipe elemen HTML button bawaan.' },
        { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'", default: "'primary'", description: 'Hierarki tampilan visual tombol.' },
        { name: 'size', type: "'large' | 'regular' | 'small' | 'mini'", default: "'regular'", description: 'Ukuran tinggi dan jarak dalam tombol.' },
        { name: 'roundness', type: "'default' | 'round'", default: "'default'", description: 'Bentuk lengkungan sudut tombol.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Menonaktifkan interaksi klik dan fokus aksi tombol.' },
        { name: 'showLeftIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon bawaan di sisi kiri label.' },
        { name: 'showRightIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon bawaan di sisi kanan label.' },
        { name: 'leftIcon', type: 'any', default: 'undefined', description: 'Komponen atau slot ikon kustom di sisi kiri.' },
        { name: 'rightIcon', type: 'any', default: 'undefined', description: 'Komponen atau slot ikon kustom di sisi kanan.' },
        { name: 'ariaLabel', type: 'string', default: "''", description: 'Label aksesibilitas untuk tombol tanpa teks terlihat.' },
        { name: 'className', type: 'string', default: "''", description: 'Kelas utilitas tambahan dengan prefix kd:.' },
        { name: 'onClick', type: '() => void', default: 'undefined', description: 'Handler yang dipanggil saat tombol aktif diklik.' },
      ],
    },
    keyboardTables: {
      button: [
        { keys: 'Enter / Space', description: 'Mengaktifkan tombol saat fokus berada pada elemen tombol aktif.', test: 'button basic click increments counter' },
        { keys: 'Tab', description: 'Memindahkan fokus keyboard ke atau dari tombol aktif; di dalam AlertDialog fokus terjebak di dalam dialog.', test: 'alert-dialog traps focus and closes on Escape' },
        { keys: 'Escape', description: 'Menutup AlertDialog atau Toast aktif dan mengembalikan fokus ke tombol pemicu.', test: 'alert-dialog traps focus and closes on Escape' },
      ],
    },
    statusMap: {},
  };
}
