import React from 'react';
import {
  Badge,
  Card,
  Table,
  TableBodyCell,
  TableBodyRow,
  TableHeaderCell,
  TableHeaderRow,
} from '@komerce-design/react';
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

  return (
    <section data-testid={`api-block-${compName}`} className="kd:my-6">
      <h2 className="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
        Referensi API — <code>{compName}</code>
      </h2>
      <div data-testid="api-table">
        <Table caption={`Referensi API ${compName}`}>
          <thead>
            <TableHeaderRow>
              <TableHeaderCell>Prop</TableHeaderCell>
              <TableHeaderCell>Tipe</TableHeaderCell>
              <TableHeaderCell>Default</TableHeaderCell>
              <TableHeaderCell>Deskripsi</TableHeaderCell>
            </TableHeaderRow>
          </thead>
          <tbody data-testid={`api-table-${compName}`}>
            {rows.map((row) => (
              <TableBodyRow key={row.name}>
                <TableBodyCell>
                  <code data-testid={`api-row-${row.name}`}>{row.name}</code>
                </TableBodyCell>
                <TableBodyCell>
                  <code>{row.type}</code>
                </TableBodyCell>
                <TableBodyCell>
                  <code>{row.default}</code>
                </TableBodyCell>
                <TableBodyCell>{row.description}</TableBodyCell>
              </TableBodyRow>
            ))}
          </tbody>
        </Table>
      </div>
    </section>
  );
}

function KeyboardSection({ block, slug }: { block: DocsBlock; slug: string }) {
  const compName = block.component || slug;
  const rows = block.rows || [];

  return (
    <section data-testid={`keyboard-block-${compName}`} className="kd:my-6">
      <h2 className="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
        Interaksi Keyboard
      </h2>
      <div data-testid="keyboard-table">
        <Table caption={`Interaksi Keyboard ${compName}`}>
          <thead>
            <TableHeaderRow>
              <TableHeaderCell>Tombol</TableHeaderCell>
              <TableHeaderCell>Perilaku</TableHeaderCell>
              <TableHeaderCell>Pengujian</TableHeaderCell>
            </TableHeaderRow>
          </thead>
          <tbody data-testid={`keyboard-table-${compName}`}>
            {rows.map((row, idx) => (
              <TableBodyRow key={`${row.keys}-${idx}`}>
                <TableBodyCell>
                  <code data-testid={`keyboard-row-${idx}`}>{row.keys}</code>
                </TableBodyCell>
                <TableBodyCell>{row.description}</TableBodyCell>
                <TableBodyCell>
                  <code>{row.test}</code>
                </TableBodyCell>
              </TableBodyRow>
            ))}
          </tbody>
        </Table>
      </div>
    </section>
  );
}

function StatusSection({ block, slug }: { block: DocsBlock; slug: string }) {
  const compName = block.component || slug;
  const entries = block.status ? Object.entries(block.status) : [];

  return (
    <section data-testid={`status-block-${compName}`} className="kd:my-6">
      <h2 className="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
        Status Verifikasi E2E (React 19)
      </h2>
      <Card className="kd:p-4">
        <div data-testid="status-block">
          {entries.length > 0 ? (
            <div data-testid="status-table">
              <Table caption={`Status E2E ${compName}`}>
                <thead>
                  <TableHeaderRow>
                    <TableHeaderCell>Kasus Uji</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                  </TableHeaderRow>
                </thead>
                <tbody>
                  {entries.map(([testTitle, result]) => (
                    <TableBodyRow key={testTitle}>
                      <TableBodyCell>{testTitle}</TableBodyCell>
                      <TableBodyCell>
                        <Badge variant={result === 'passed' ? 'success' : 'destructive'}>
                          {result}
                        </Badge>
                      </TableBodyCell>
                    </TableBodyRow>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="kd:flex kd:items-center kd:gap-2">
              <Badge variant="outline">
                <span data-testid="status-untested">belum diuji</span>
              </Badge>
              <span className="kd:text-xs kd:text-foreground-muted">
                Laporan E2E Playwright untuk komponen ini belum tersedia di{' '}
                <code>dist/status/react.json</code>.
              </span>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}

export function DocBlocks({ page, onNavigate }: DocBlocksProps) {
  return (
    <article data-testid={`component-page-${page.slug}`} className="kd:space-y-6">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <Badge variant="secondary">{page.family}</Badge>
        {page.apg ? (
          <a
            href={page.apg}
            target="_blank"
            rel="noreferrer"
            data-testid="apg-link"
            className="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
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
              className="docs-prose kd:my-4"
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
  );
}
