import React from 'react';
import { InputDropdown, InputDropdownItem } from '@komerce-design/react';
import { FRAMEWORKS } from '../lib/router';

export interface DocsHeaderProps {
  subpath?: string;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsHeader({ subpath = '', onNavigate }: DocsHeaderProps) {
  const fw = 'react';
  const currentLabel = FRAMEWORKS.find((item) => item.id === fw)?.label ?? fw;

  const attachTestId = (node: HTMLDivElement | null) => {
    const root = node?.querySelector('[data-kd]');
    if (root) root.setAttribute('data-testid', 'fw-select');
  };

  const handleFrameworkChange = (targetFw: string) => {
    if (!targetFw || targetFw === fw) return;
    const targetHref = subpath ? `/${targetFw}/${subpath}` : `/${targetFw}/`;
    window.location.assign(targetHref);
  };

  return (
    <header
      data-testid="docs-header"
      className="kd:sticky kd:top-0 kd:z-10 kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-3"
    >
      <div className="kd:mx-auto kd:flex kd:max-w-6xl kd:items-center kd:justify-between kd:gap-4">
        <div className="kd:flex kd:items-center kd:gap-3">
          <a
            href="/react/"
            onClick={(e) => onNavigate?.('/react/', e)}
            className="kd:text-base kd:font-bold kd:text-foreground-default kd:no-underline"
          >
            Komerce Design System
          </a>
          <div ref={attachTestId} className="kd:w-40">
            <InputDropdown
              id="fw-select"
              {...({ 'data-testid': 'fw-select' } as Record<string, string>)}
              value={fw}
              displayValue={currentLabel}
              label="Pilih Framework"
              showLabel={false}
              showSearch={false}
              className="kd:w-40"
              onValueChange={handleFrameworkChange}
            >
              {FRAMEWORKS.map((item) => (
                <InputDropdownItem
                  key={item.id}
                  value={item.id}
                  selected={item.id === fw}
                >
                  {item.label}
                </InputDropdownItem>
              ))}
            </InputDropdown>
          </div>
        </div>
      </div>
    </header>
  );
}
