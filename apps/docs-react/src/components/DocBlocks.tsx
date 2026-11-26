import React, { useEffect, useMemo, useState } from 'react';
import { Badge } from '@komerce-design/react';
import {
  bindTocScrollSpy,
  buildComponentToc,
  toAnchorId,
} from '@komerce-design/docs-content/shell';
import type { DocsBlock, DocsPageData } from 'virtual:docs-content';
import { SCENARIO_MAP } from '../lib/router';
import { ScenarioBlock } from './ScenarioBlock';

export interface DocBlocksProps {
  page: DocsPageData;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

function ApiSection({ block, slug }: { block: DocsBlock; slug: string }) {
  const compName = block.component || slug;
  const rows = block.rows || [];
  const isTablePage = slug === 'table';

  return (
    <section
      id={toAnchorId('api', compName)}
      data-testid={`api-block-${compName}`}
      className="docs-section"
    >
      {isTablePage ? (
        <h4 className="docs-section-title">
          <code className="docs-inline-code">{compName}</code>
        </h4>
      ) : (
        <h2 className="docs-section-title">
          Referensi API — <code className="docs-inline-code">{compName}</code>
        </h2>
      )}
      <div className="docs-table-wrap">
        <div className="docs-table-scroll">
          <table data-testid="api-table" className="docs-table">
            <thead>
              <tr>
                <th>Prop</th>
                <th>Tipe</th>
                <th>Default</th>
                <th>Deskripsi</th>
              </tr>
            </thead>
            <tbody data-testid={`api-table-${compName}`}>
              {rows.map((row) => (
                <tr key={row.name} data-testid={`api-row-${row.name}`}>
                  <td><code>{row.name}</code></td>
                  <td><code>{row.type}</code></td>
                  <td><code>{row.default}</code></td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function KeyboardSection({ block, slug }: { block: DocsBlock; slug: string }) {
  const compName = block.component || slug;
  const rows = block.rows || [];
  const isTablePage = slug === 'table';

  return (
    <section
      id={toAnchorId('keyboard', compName)}
      data-testid={`keyboard-block-${compName}`}
      className="docs-section"
    >
      {!isTablePage ? <h2 className="docs-section-title">Interaksi Keyboard</h2> : null}
      <div className="docs-table-wrap">
        <div className="docs-table-scroll">
          <table data-testid="keyboard-table" className="docs-table">
            <thead>
              <tr>
                <th>Tombol</th>
                <th>Perilaku</th>
                {!isTablePage ? <th>Pengujian</th> : null}
              </tr>
            </thead>
            <tbody data-testid={`keyboard-table-${compName}`}>
              {rows.map((row, idx) => (
                <tr key={`${row.keys}-${idx}`} data-testid={`keyboard-row-${idx}`}>
                  <td><code>{row.keys}</code></td>
                  <td>{row.description}</td>
                  {!isTablePage ? <td><code>{row.test}</code></td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function StatusSection({ block, slug }: { block: DocsBlock; slug: string }) {
  const compName = block.component || slug;
  const entries = block.status ? Object.entries(block.status) : [];

  return (
    <section
      id={toAnchorId('status', compName)}
      data-testid={`status-block-${compName}`}
      className="docs-section"
    >
      <h2 className="docs-section-title">Status Verifikasi E2E (React 19)</h2>
      <div className="docs-status-card">
        <div data-testid="status-block">
          {entries.length > 0 ? (
            <div className="docs-table-wrap">
              <div className="docs-table-scroll">
                <table data-testid="status-table" className="docs-table">
                  <thead>
                    <tr>
                      <th>Kasus Uji</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map(([testTitle, result]) => (
                      <tr key={testTitle}>
                        <td>{testTitle}</td>
                        <td>
                          <Badge variant={result === 'passed' ? 'success' : 'destructive'}>
                            {result}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="docs-status-empty">
              <Badge variant="outline">
                <span data-testid="status-untested">belum diuji</span>
              </Badge>
              <span>
                Laporan E2E Playwright untuk komponen ini belum tersedia di{' '}
                <code className="docs-inline-code">dist/status/react.json</code>.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function DocBlocks({ page, onNavigate }: DocBlocksProps) {
  const tocItems = useMemo(() => buildComponentToc(page, SCENARIO_MAP), [page]);
  const [activeTocId, setActiveTocId] = useState(() => tocItems[0]?.id || '');

  useEffect(() => {
    setActiveTocId(tocItems[0]?.id || '');
    return bindTocScrollSpy(tocItems, setActiveTocId);
  }, [tocItems]);

  return (
    <div className="docs-guide-shell">
      <article data-testid={`component-page-${page.slug}`} className="docs-page">
        <div className="docs-meta-row">
          <Badge variant="secondary">{page.family}</Badge>
          {page.apg ? (
            <a
              href={page.apg}
              target="_blank"
              rel="noreferrer"
              data-testid="apg-link"
              className="docs-apg-link"
            >
              Spesifikasi WAI-ARIA APG
            </a>
          ) : null}
        </div>

        {page.blocks.map((block, idx) => {
          if (block.type === 'prose' && block.html) {
            return (
              <div
                key={`prose-${idx}`}
                data-testid="prose-block"
                className="docs-prose"
                dangerouslySetInnerHTML={{ __html: block.html }}
              />
            );
          }
          if (block.type === 'scenario' && block.id && SCENARIO_MAP[block.id]) {
            return (
              <ScenarioBlock
                key={`scenario-${block.id}`}
                scenario={SCENARIO_MAP[block.id]}
                customTitle={block.title}
                descriptionHtml={block.descriptionHtml}
                codeHtml={block.codeHtml}
                onNavigate={onNavigate}
              />
            );
          }
          if (block.type === 'api') {
            return <ApiSection key={`api-${idx}`} block={block} slug={page.slug} />;
          }
          if (block.type === 'keyboard') {
            return <KeyboardSection key={`keyboard-${idx}`} block={block} slug={page.slug} />;
          }
          if (block.type === 'status') {
            return <StatusSection key={`status-${idx}`} block={block} slug={page.slug} />;
          }
          return null;
        })}
      </article>

      {tocItems.length > 0 ? (
        <aside className="docs-guide-toc" aria-label="Di Halaman Ini">
          <div className="docs-guide-toc-title">Di Halaman Ini</div>
          <nav className="docs-guide-toc-list">
            {tocItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveTocId(item.id)}
                className={
                  activeTocId === item.id
                    ? 'docs-guide-toc-link is-active'
                    : 'docs-guide-toc-link'
                }
              >
                {item.text}
              </a>
            ))}
          </nav>
        </aside>
      ) : null}
    </div>
  );
}
