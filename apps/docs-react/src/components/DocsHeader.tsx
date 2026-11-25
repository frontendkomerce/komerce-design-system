import React from 'react';
import { Badge } from '@komerce-design/react';
import { FRAMEWORKS } from '../lib/router';

export interface DocsHeaderProps {
  subpath?: string;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsHeader({ subpath = '', onNavigate }: DocsHeaderProps) {
  const fw = 'react';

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
          <Badge variant="secondary">
            <span data-testid="active-framework-badge">{fw}</span>
          </Badge>
        </div>

        <nav
          aria-label="Pilih Framework"
          data-testid="fw-toggle"
          className="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5"
        >
          {FRAMEWORKS.map((item) => {
            const isActive = item.id === fw;
            const targetHref = `/${item.id}/${subpath}`;
            return (
              <a
                key={item.id}
                href={targetHref}
                data-testid={`fw-link-${item.id}`}
                data-framework={item.id}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => isActive && onNavigate?.(targetHref, e)}
                className={
                  isActive
                    ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                    : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
                }
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
