import React, { useState } from 'react';
import { Badge } from '@komerce-design/react';
import { toAnchorId } from '@komerce-design/docs-content/shell';
import type { ScenarioEntry } from '../lib/router';

export interface ScenarioBlockProps {
  scenario: ScenarioEntry;
  customTitle?: string;
  descriptionHtml?: string;
  codeHtml?: string;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function ScenarioBlock({ scenario, customTitle, descriptionHtml, codeHtml, onNavigate }: ScenarioBlockProps) {
  const ScenarioComp = scenario.component;
  const fsHref = `/react/scenarios/${scenario.id}`;
  const isTableScenario = scenario.id.startsWith('table/');
  const [codeExpanded, setCodeExpanded] = useState(() => !isTableScenario);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(scenario.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <section
      id={toAnchorId('scenario', scenario.id)}
      data-testid={`scenario-card-${scenario.id}`}
      className="docs-scenario-card"
    >
      <div className="docs-scenario-header">
        <div className="docs-scenario-title-group">
          <h3 className="docs-scenario-title">{customTitle || scenario.title}</h3>
          {!isTableScenario ? (
            <Badge variant="secondary">
              <span
                data-testid={`scenario-meta-${scenario.id}`}
                data-lines={scenario.lineCount}
                data-props={scenario.propCount}
              >
                {scenario.lineCount} baris · {scenario.propCount} props
              </span>
            </Badge>
          ) : null}
        </div>

        <a
          href={fsHref}
          data-testid={`fullscreen-link-${scenario.id}`}
          onClick={(e) => onNavigate?.(fsHref, e)}
          className="docs-fullscreen-link"
        >
          Buka layar penuh
        </a>
      </div>

      {descriptionHtml ? (
        <div
          className="docs-prose docs-scenario-desc"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />
      ) : null}

      <div data-testid={`demo-box-${scenario.id}`} className="docs-demo-box">
        <ScenarioComp />
      </div>

      <div className="docs-code-wrap">
        <div className="docs-code-toolbar">
          <div className="docs-code-source">
            Sumber: <code className="docs-inline-code">{scenario.relPath}</code>
          </div>
          <div className="docs-code-actions">
            <button
              type="button"
              onClick={handleCopy}
              className="docs-code-toggle-btn"
            >
              {copied ? 'Tersalin!' : 'Salin'}
            </button>
            <button
              type="button"
              aria-expanded={codeExpanded}
              data-testid={`code-toggle-${scenario.id}`}
              onClick={() => setCodeExpanded((prev) => !prev)}
              className="docs-code-toggle-btn"
            >
              {codeExpanded ? 'Sembunyikan Kode' : 'Tampilkan Kode'}
            </button>
          </div>
        </div>
        {codeExpanded ? (
          codeHtml ? (
            <div
              data-testid={`code-block-${scenario.id}`}
              className="docs-code-card"
              dangerouslySetInnerHTML={{ __html: codeHtml }}
            />
          ) : (
            <pre data-testid={`code-block-${scenario.id}`} className="docs-code-block">
              <code>{scenario.code}</code>
            </pre>
          )
        ) : null}
      </div>
    </section>
  );
}
