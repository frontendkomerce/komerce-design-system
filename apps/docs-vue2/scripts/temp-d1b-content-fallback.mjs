import fs from 'node:fs';
import path from 'node:path';

/**
 * TEMPORARY D1b Layout Reader (delete at D3/D4 integration once packages/docs-content
 * produces dist/index.json, dist/components/<slug>.json, dist/api/<fw>/<Name>.json,
 * and content/behaviors/<slug>.json on this branch).
 */

const TEMP_D1B_BUTTON_API = [
  { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: "Jenis atribut HTML tombol ('button', 'submit', atau 'reset')." },
  { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'", default: "'primary'", description: "Varian hierarki visual tombol ('primary', 'secondary', 'outline', 'ghost', 'destructive', atau 'link')." },
  { name: 'size', type: "'large' | 'regular' | 'small' | 'mini'", default: "'regular'", description: "Ukuran dimensi tinggi dan jarak dalam tombol ('large', 'regular', 'small', atau 'mini')." },
  { name: 'roundness', type: "'default' | 'round'", default: "'default'", description: "Bentuk lengkungan sudut tombol ('default' atau 'round' berbentuk pil penuh)." },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Menonaktifkan interaksi klik dan fokus keyboard pada tombol.' },
  { name: 'showLeftIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon tambah bawaan di sisi kiri label saat prop atau slot leftIcon tidak diisi.' },
  { name: 'showRightIcon', type: 'boolean', default: 'false', description: 'Menampilkan ikon panah kanan bawaan di sisi kanan label saat prop atau slot rightIcon tidak diisi.' },
  { name: 'leftIcon', type: 'any', default: '-', description: 'Komponen atau elemen ikon kustom di sisi kiri label tombol.' },
  { name: 'rightIcon', type: 'any', default: '-', description: 'Komponen atau elemen ikon kustom di sisi kanan label tombol.' },
  { name: 'ariaLabel', type: 'string', default: "''", description: 'Label aksesibilitas (aria-label) untuk pembaca layar, wajib diisi bila tombol hanya berisi ikon.' },
  { name: 'className', type: 'string', default: "''", description: 'Kelas utilitas CSS tambahan dengan prefix kd: pada elemen tombol.' },
  { name: 'onClick', type: '() => void', default: '-', description: 'Handler callback yang dipanggil saat tombol yang aktif diklik atau dipicu melalui keyboard.' },
];

const TEMP_D1B_BUTTON_KEYBOARD = [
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

export function readTempD1bContentFallback(pkgDir, fw) {
  const distDir = path.join(pkgDir, 'dist');
  if (process.env.DOCS_STRICT_API === '1') {
    throw new Error(
      `[docs-${fw}] File API wajib tidak ditemukan: packages/docs-content/dist/api/${fw}/Button.json`
    );
  }
  const legacyBtnPath = path.join(distDir, 'button.json');
  const rawBlocks = fs.existsSync(legacyBtnPath)
    ? JSON.parse(fs.readFileSync(legacyBtnPath, 'utf-8'))
    : [];

  const blocks = [];
  for (const b of rawBlocks) {
    blocks.push(b);
    if (b.type === 'scenario' && b.id === 'button/basic') {
      blocks.push(
        {
          type: 'prose',
          html: '<h2>2. Varian Visual (<code>button/variants</code>)</h2><p>Gunakan prop <code>variant</code> sesuai hierarki tindakan pada halaman.</p>',
        },
        { type: 'scenario', id: 'button/variants', title: 'Varian Visual' },
        {
          type: 'prose',
          html: '<h2>3. Status Nonaktif (<code>button/disabled</code>)</h2><p>Saat <code>disabled</code> bernilai <code>true</code>, tombol tidak dapat menerima fokus klik maupun memicu <em>event handler</em>.</p>',
        },
        { type: 'scenario', id: 'button/disabled', title: 'Status Nonaktif (Disabled)' }
      );
    }
  }
  blocks.push(
    { type: 'api', component: 'Button', rows: TEMP_D1B_BUTTON_API },
    { type: 'keyboard', component: 'button', rows: TEMP_D1B_BUTTON_KEYBOARD },
    { type: 'status', component: 'button', status: null }
  );

  const buttonPage = {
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
        slug: buttonPage.slug,
        title: buttonPage.title,
        family: buttonPage.family,
        apg: buttonPage.apg,
        order: buttonPage.order,
      },
    ],
    pages: { button: buttonPage },
  };
}
