import React from 'react';
import { Badge } from '@km-design-system/react';
import { withDocsBase } from '@km-design-system/docs-content/shell';
import type { DocsIndexEntry } from 'virtual:docs-content';

export interface DocsHomeProps {
  items: DocsIndexEntry[];
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsHome({ items, onNavigate }: DocsHomeProps) {
  const firstHref = withDocsBase(items[0] ? `/react/components/${items[0].slug}` : '/react/components/button');

  return (
    <div data-testid="docs-home" className="docs-page">
      <section className="docs-hero">
        <div className="docs-meta-row">
          <Badge variant="primary">React 19</Badge>
          <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
        </div>
        <h1 className="docs-home-title">
          Komerce Design System untuk React 19
        </h1>
        <p className="docs-home-lead">
          Dokumentasi interaktif yang dijalankan langsung di runtime React 19 tanpa{' '}
          <code className="docs-inline-code">iframe</code>. Setiap contoh kode dibaca langsung dari
          skenario asli dan diuji dengan paket hasil build{' '}
          <code className="docs-inline-code">@km-design-system/react</code>.
        </p>
        <div className="docs-hero-actions">
          <a
            href={firstHref}
            onClick={(e) => onNavigate?.(firstHref, e)}
            className="docs-home-cta"
          >
            Mulai dari {items[0]?.title || 'Button'} →
          </a>
          <code className="docs-install-pill">pnpm add @km-design-system/react</code>
          <a href={withDocsBase('/guides/getting-started')} className="docs-fullscreen-link">
            Panduan Instalasi →
          </a>
        </div>
      </section>

      <section className="docs-pillars-grid" aria-label="Keunggulan Komerce Design System">
        <div className="docs-pillar-card">
          <div className="docs-pillar-title">Satu Sumber, 5 Framework</div>
          <div className="docs-pillar-desc">
            Paket idiomatik untuk React, Vue 3, Vue 2.7, Svelte 5, dan Angular 14 dengan perilaku serta API yang konsisten.
          </div>
        </div>
        <div className="docs-pillar-card">
          <div className="docs-pillar-title">CSS Terisolasi & Zero-Setup</div>
          <div className="docs-pillar-desc">
            Cukup satu impor <code className="docs-inline-code">styles.css</code> berprefiks <code className="docs-inline-code">kd:</code> — aman di aplikasi Bootstrap maupun Tailwind lama.
          </div>
        </div>
        <div className="docs-pillar-card">
          <div className="docs-pillar-title">Aksesibilitas & Headless Core</div>
          <div className="docs-pillar-desc">
            Patuh WAI-ARIA APG untuk fokus & keyboard, dilengkapi controller headless untuk Form, Table, Chart, dan Date.
          </div>
        </div>
      </section>

      <section aria-label="Daftar Komponen" className="docs-section">
        <h2 className="docs-section-title">Daftar Komponen Terverifikasi</h2>
        <div className="docs-home-grid">
          {items.map((item) => {
            const href = withDocsBase(`/react/components/${item.slug}`);
            return (
              <div key={item.slug} className="docs-home-card">
                <div>
                  <div className="docs-home-card-title">{item.title}</div>
                  <div className="docs-home-card-family">{item.family}</div>
                </div>
                <a
                  href={href}
                  data-testid={`home-component-link-${item.slug}`}
                  onClick={(e) => onNavigate?.(href, e)}
                  className="docs-home-cta"
                >
                  Lihat Dokumentasi →
                </a>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
