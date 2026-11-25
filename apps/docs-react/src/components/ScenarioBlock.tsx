import React from 'react';
import { Badge } from '@komerce-design/react';
import type { ScenarioEntry } from '../lib/router';

export interface ScenarioBlockProps {
  scenario: ScenarioEntry;
  customTitle?: string;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function ScenarioBlock({ scenario, customTitle, onNavigate }: ScenarioBlockProps) {
  const ScenarioComp = scenario.component;
  const fsHref = `/react/scenarios/${scenario.id}`;

  return (
    <section
      data-testid={`scenario-card-${scenario.id}`}
      className="kd:my-6 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-5"
    >
      <div className="kd:mb-4 kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <div className="kd:flex kd:items-center kd:gap-2">
          <h3 className="kd:m-0 kd:text-base kd:font-semibold kd:text-foreground-default">
            {customTitle || scenario.title}
          </h3>
          <Badge variant="secondary">
            <span
              data-testid={`scenario-meta-${scenario.id}`}
              data-lines={scenario.lineCount}
              data-props={scenario.propCount}
            >
              {scenario.lineCount} baris · {scenario.propCount} props
            </span>
          </Badge>
        </div>

        <a
          href={fsHref}
          data-testid={`fullscreen-link-${scenario.id}`}
          onClick={(e) => onNavigate?.(fsHref, e)}
          className="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
        >
          Buka layar penuh
        </a>
      </div>

      <div
        data-testid={`demo-box-${scenario.id}`}
        className="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-6"
      >
        <ScenarioComp />
      </div>

      <div className="kd:mt-4">
        <div className="kd:mb-1 kd:text-xs kd:font-medium kd:text-foreground-muted">
          Sumber: <code>{scenario.relPath}</code>
        </div>
        <pre
          data-testid={`code-block-${scenario.id}`}
          className="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-muted kd:p-4 kd:text-xs kd:text-foreground-default"
        >
          <code>{scenario.code}</code>
        </pre>
      </div>
    </section>
  );
}
