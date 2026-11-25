import fs from 'node:fs';
import path from 'node:path';
import type { ApiPropRow, KeyboardRow } from './vite-plugin-docs-content';

/**
 * TEMPORARY D1b layout reader (delete at integration once packages/docs-content
 * produces dist/index.json, dist/components/<slug>.json, dist/api/react/<Name>.json,
 * and content/behaviors/<slug>.json on this branch).
 */

export const D1B_FALLBACK_BUTTON_API: ApiPropRow[] = [
  { name: 'type', type: '"button" | "submit" | "reset"', default: "'button'", description: "Jenis atribut HTML tombol ('button', 'submit', atau 'reset')." },
  { name: 'variant', type: '"primary" | "secondary" | "outline" | "ghost" | "destructive" | "link"', default: "'primary'", description: "Varian hierarki visual tombol ('primary', 'secondary', 'outline', 'ghost', 'destructive', atau 'link')." },
  { name: 'size', type: '"large" | "regular" | "small" | "mini"', default: "'regular'", description: "Ukuran dimensi tinggi dan jarak dalam tombol ('large', 'regular', 'small', atau 'mini')." },
  { name: 'roundness', type: '"default" | "round"', default: "'default'", description: "Bentuk lengkungan sudut tombol ('default' atau 'round' berbentuk pil penuh)." },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Menonaktifkan interaksi klik dan fokus keyboard pada tombol.' },
  { name: 'showLeftIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon tambah bawaan di sisi kiri label saat prop atau slot leftIcon tidak diisi.' },
  { name: 'showRightIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon panah kanan bawaan di sisi kanan label saat prop atau slot rightIcon tidak diisi.' },
  { name: 'leftIcon', type: 'React.ReactNode | React.ComponentType<any>', default: '-', description: 'Komponen atau elemen ikon kustom di sisi kiri label tombol.' },
  { name: 'rightIcon', type: 'React.ReactNode | React.ComponentType<any>', default: '-', description: 'Komponen atau elemen ikon kustom di sisi kanan label tombol.' },
  { name: 'ariaLabel', type: 'string', default: "''", description: 'Label aksesibilitas (aria-label) untuk pembaca layar, wajib diisi bila tombol hanya berisi ikon.' },
  { name: 'className', type: 'string', default: "''", description: 'Kelas utilitas CSS tambahan dengan prefix kd: pada elemen tombol.' },
  { name: 'children', type: 'React.ReactNode', default: '-', description: 'Konten atau teks label yang ditampilkan di dalam tombol.' },
  { name: 'onClick', type: '() => void', default: '-', description: 'Handler callback yang dipanggil saat tombol yang aktif diklik atau dipicu melalui keyboard.' },
];

export const D1B_FALLBACK_BUTTON_KEYBOARD: KeyboardRow[] = [
  {
    keys: 'Enter / Space',
    description: 'Mengaktifkan tombol saat fokus berada pada Button dan menjalankan event handler klik.',
    test: 'Button: klik serta tombol Enter dan Space memicu event handler',
  },
  {
    keys: 'Tab',
    description: 'Memindahkan fokus keyboard melewati tombol yang disabled dan menjebak fokus di dalam AlertDialog saat terbuka.',
    test: 'AlertDialog: menutupi viewport, mengunci scroll, dan menjebak fokus Tab',
  },
  {
    keys: 'Escape',
    description: 'Menutup AlertDialog yang sedang terbuka dan mengembalikan fokus ke tombol pemicu.',
    test: 'AlertDialog: tombol Escape menutup dialog dan mengembalikan fokus ke pemicu',
  },
];

export function readTemporaryD1bButtonContent(distDir: string) {
  const legacyBtnPath = path.join(distDir, 'button.json');
  const raw = fs.existsSync(legacyBtnPath)
    ? JSON.parse(fs.readFileSync(legacyBtnPath, 'utf-8'))
    : [];
  const rawBlocks: any[] = Array.isArray(raw) ? raw : raw.blocks || [];

  const blocks: any[] = [];
  for (const b of rawBlocks) {
    blocks.push(b);
    if (b.type === 'scenario' && b.id === 'button/basic') {
      blocks.push(
        {
          type: 'prose',
          html: '<h2>Varian Visual (<code>button/variants</code>)</h2><p>Gunakan prop <code>variant</code> sesuai hierarki tindakan pada halaman.</p>',
        },
        { type: 'scenario', id: 'button/variants', title: 'Varian Visual' },
        {
          type: 'prose',
          html: '<h2>Status Nonaktif (<code>button/disabled</code>)</h2><p>Saat <code>disabled</code> bernilai <code>true</code>, tombol tidak memicu event handler.</p>',
        },
        { type: 'scenario', id: 'button/disabled', title: 'Status Nonaktif (Disabled)' }
      );
    }
  }
  blocks.push(
    { type: 'api', component: 'Button', rows: D1B_FALLBACK_BUTTON_API },
    { type: 'keyboard', component: 'button', rows: D1B_FALLBACK_BUTTON_KEYBOARD },
    { type: 'status', component: 'button', status: null }
  );

  const page = {
    slug: 'button',
    title: 'Button',
    family: 'Tindakan',
    apg: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
    order: 1,
    blocks,
  };

  return {
    indexList: [
      {
        slug: page.slug,
        title: page.title,
        family: page.family,
        apg: page.apg,
        order: page.order,
      },
    ],
    pages: { button: page },
  };
}
