import React from 'react';
import { Badge, Card, CardHeader, Divider } from '@komerce-design/react';
import type { DocsIndexEntry } from 'virtual:docs-content';

export interface DocsHomeProps {
  items: DocsIndexEntry[];
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsHome({ items, onNavigate }: DocsHomeProps) {
  return (
    <div data-testid="docs-home" className="kd:space-y-6">
      <div>
        <div className="kd:mb-2 kd:flex kd:items-center kd:gap-2">
          <Badge variant="primary">React 19</Badge>
          <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
        </div>
        <h1 className="kd:m-0 kd:text-2xl kd:font-bold kd:text-foreground-default">
          Dokumentasi Komponen Komerce Design System (React 19)
        </h1>
        <p className="kd:mt-2 kd:text-sm kd:text-foreground-muted">
          Aplikasi dokumentasi native untuk paket <code>@komerce-design/react</code>. Seluruh skenario
          dirender langsung di runtime React 19 tanpa <code>iframe</code>, memakai kode sumber asli dari{' '}
          <code>src/scenarios/</code> dan paket hasil build <code>library/react</code>.
        </p>
      </div>

      <Divider orientation="horizontal" />

      <section aria-label="Daftar Komponen">
        <h2 className="kd:mb-4 kd:text-lg kd:font-semibold kd:text-foreground-default">
          Daftar Komponen Terverifikasi
        </h2>
        <div className="kd:grid kd:grid-cols-1 kd:gap-4">
          {items.map((item) => {
            const href = `/react/components/${item.slug}`;
            return (
              <Card key={item.slug} className="kd:p-4">
                <div className="kd:flex kd:items-center kd:justify-between kd:gap-4">
                  <div>
                    <CardHeader title={item.title} subtitle={item.family} />
                  </div>
                  <a
                    href={href}
                    data-testid={`home-component-link-${item.slug}`}
                    onClick={(e) => onNavigate?.(href, e)}
                    className="kd:rounded-kd-md kd:bg-primary-default kd:px-4 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline"
                  >
                    Lihat Dokumentasi
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
