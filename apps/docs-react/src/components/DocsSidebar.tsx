import React, { useMemo } from 'react';
import { Divider } from '@km-design-system/react';
import { groupSidebarItems, withDocsBase } from '@km-design-system/docs-content/shell';
import type { DocsIndexEntry } from 'virtual:docs-content';

export interface DocsSidebarProps {
  items: DocsIndexEntry[];
  activeSlug: string | null;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsSidebar({ items, activeSlug, onNavigate }: DocsSidebarProps) {
  const grouped = useMemo(() => groupSidebarItems(items), [items]);

  return (
    <nav
      data-testid="docs-sidebar"
      aria-label="Navigasi Komponen"
      className="docs-sidebar"
    >
      <div className="docs-sidebar-home">
        <a
          href={withDocsBase('/react/')}
          data-testid="sidebar-home-link"
          onClick={(e) => onNavigate?.(withDocsBase('/react/'), e)}
          className={
            activeSlug === null
              ? 'docs-nav-link docs-nav-link--home-active'
              : 'docs-nav-link docs-nav-link--muted'
          }
        >
          Beranda
        </a>
      </div>

      <Divider orientation="horizontal" />

      {grouped.map((group) => (
        <div
          key={group.family}
          data-testid={`sidebar-family-${group.familySlug}`}
          className="docs-sidebar-family"
        >
          <div className="docs-sidebar-family-title">{group.family}</div>
          <div className="docs-sidebar-list">
            {group.entries.map((item) => {
              const isActive = activeSlug === item.slug;
              const href = withDocsBase(`/react/components/${item.slug}`);
              return (
                <a
                  key={item.slug}
                  href={href}
                  data-testid={`sidebar-link-${item.slug}`}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => onNavigate?.(href, e)}
                  className={isActive ? 'docs-nav-link docs-nav-link--active' : 'docs-nav-link'}
                >
                  {item.title}
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
