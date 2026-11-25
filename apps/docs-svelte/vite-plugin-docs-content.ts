import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

export interface ApiPropRow {
  name: string;
  type: string;
  default: string;
  description: string;
}

export interface KeyboardRow {
  keys: string;
  description: string;
  test: string;
}

const VIRTUAL_ID = 'virtual:docs-content';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

const FALLBACK_BUTTON_API: ApiPropRow[] = [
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

const FALLBACK_BUTTON_KEYBOARD: KeyboardRow[] = [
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

function readJsonFile(filePath: string): any {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function loadApiRows(distDir: string, componentName: string): ApiPropRow[] {
  const apiPath = path.join(distDir, 'api', 'svelte', `${componentName}.json`);
  if (!fs.existsSync(apiPath)) {
    throw new Error(
      `[docs-svelte] File API tidak ditemukan: packages/docs-content/dist/api/svelte/${componentName}.json`
    );
  }
  const raw = readJsonFile(apiPath);
  const list = Array.isArray(raw) ? raw : raw.props || raw.rows || [];
  return list.map((item: any) => ({
    name: String(item.name || ''),
    type: String(item.type || ''),
    default: String(item.default ?? item.defaultValue ?? '-'),
    description: String(item.description || ''),
  }));
}

function loadKeyboardRows(pkgDir: string, distDir: string, slug: string): KeyboardRow[] {
  const candidates = [
    path.join(pkgDir, 'content', 'behaviors', `${slug}.json`),
    path.join(pkgDir, 'content', 'behaviors', `${slug.toLowerCase()}.json`),
    path.join(distDir, 'behaviors', `${slug}.json`),
    path.join(distDir, 'behaviors', `${slug.toLowerCase()}.json`),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    return slug.toLowerCase() === 'button' ? FALLBACK_BUTTON_KEYBOARD : [];
  }
  const raw = readJsonFile(found);
  const list = Array.isArray(raw) ? raw : raw.rows || raw.behaviors || [];
  return list.map((row: any) => ({
    keys: Array.isArray(row.keys) ? row.keys.join(' / ') : String(row.keys || row.key || ''),
    description: String(row.description || ''),
    test: String(row.test || ''),
  }));
}

function loadStatusMap(distDir: string): Record<string, Record<string, string>> {
  const statusPath = path.join(distDir, 'status', 'svelte.json');
  if (!fs.existsSync(statusPath)) return {};
  const raw = readJsonFile(statusPath);
  return raw && typeof raw === 'object' ? raw : {};
}

function enrichBlocks(
  blocks: any[],
  pkgDir: string,
  distDir: string,
  statusMap: Record<string, Record<string, string>>,
  strictApi: boolean
) {
  return blocks.map((block: any) => {
    if (block.type === 'api') {
      const comp = String(block.component || 'Button');
      const apiPath = path.join(distDir, 'api', 'svelte', `${comp}.json`);
      const rows =
        strictApi || fs.existsSync(apiPath)
          ? loadApiRows(distDir, comp)
          : FALLBACK_BUTTON_API;
      return { ...block, rows };
    }
    if (block.type === 'keyboard') {
      const comp = String(block.component || 'button');
      return { ...block, rows: loadKeyboardRows(pkgDir, distDir, comp) };
    }
    if (block.type === 'status') {
      const comp = String(block.component || 'button').toLowerCase();
      return { ...block, status: statusMap[comp] || null };
    }
    return block;
  });
}

function buildLegacyButtonBlocks(rawBlocks: any[]): any[] {
  const hasVariants = rawBlocks.some((b) => b.type === 'scenario' && b.id === 'button/variants');
  if (hasVariants) return rawBlocks;
  const out: any[] = [];
  for (const b of rawBlocks) {
    out.push(b);
    if (b.type === 'scenario' && b.id === 'button/basic') {
      out.push(
        { type: 'prose', html: '<h2>Varian Visual (<code>button/variants</code>)</h2><p>Gunakan prop <code>variant</code> sesuai hierarki tindakan pada halaman.</p>' },
        { type: 'scenario', id: 'button/variants', title: 'Varian Visual' },
        { type: 'prose', html: '<h2>Status Nonaktif (<code>button/disabled</code>)</h2><p>Saat <code>disabled</code> bernilai <code>true</code>, tombol tidak dapat memicu <em>event handler</em>.</p>' },
        { type: 'scenario', id: 'button/disabled', title: 'Status Nonaktif (Disabled)' }
      );
    }
  }
  out.push(
    { type: 'api', component: 'Button' },
    { type: 'keyboard', component: 'button' },
    { type: 'status', component: 'button' }
  );
  return out;
}

export function docsContentPlugin(docsContentPkgDir: string): Plugin {
  return {
    name: 'docs-svelte-content',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const distDir = path.join(docsContentPkgDir, 'dist');
      const compDir = path.join(distDir, 'components');
      const indexFile = path.join(distDir, 'index.json');
      const statusMap = loadStatusMap(distDir);
      const pages: Record<string, any> = {};
      let indexList: any[] = [];

      if (fs.existsSync(compDir)) {
        const files = fs.readdirSync(compDir).filter((f) => f.endsWith('.json'));
        for (const file of files) {
          const page = readJsonFile(path.join(compDir, file));
          const slug = page.slug || path.basename(file, '.md').replace(/\.json$/, '');
          pages[slug] = {
            slug,
            title: page.title || slug,
            family: page.family || 'Komponen',
            apg: page.apg || '',
            order: page.order ?? 99,
            blocks: enrichBlocks(page.blocks || [], docsContentPkgDir, distDir, statusMap, true),
          };
        }
      } else {
        const legacyBtn = path.join(distDir, 'button.json');
        const raw = fs.existsSync(legacyBtn) ? readJsonFile(legacyBtn) : [];
        const rawBlocks = Array.isArray(raw) ? raw : raw.blocks || [];
        const hasExplicitApi = rawBlocks.some((b: any) => b.type === 'api');
        const fullBlocks = buildLegacyButtonBlocks(rawBlocks);
        pages.button = {
          slug: 'button',
          title: 'Button',
          family: 'Tindakan',
          apg: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/',
          order: 1,
          blocks: enrichBlocks(fullBlocks, docsContentPkgDir, distDir, statusMap, hasExplicitApi),
        };
      }

      if (fs.existsSync(indexFile)) {
        const rawIdx = readJsonFile(indexFile);
        indexList = Array.isArray(rawIdx) ? rawIdx : rawIdx.components || [];
      } else {
        indexList = Object.values(pages).map((p: any) => ({
          slug: p.slug,
          title: p.title,
          family: p.family,
          apg: p.apg,
          order: p.order,
        }));
      }

      return `export const DOCS_INDEX = ${JSON.stringify(indexList)};\nexport const DOCS_PAGES = ${JSON.stringify(pages)};\n`;
    },
  };
}
