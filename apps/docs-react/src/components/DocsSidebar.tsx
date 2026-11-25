import React, { useMemo } from 'react';
import { Divider } from '@komerce-design/react';
import type { DocsIndexEntry } from 'virtual:docs-content';
import { slugifyId } from '../lib/router';

export interface DocsSidebarProps {
  items: DocsIndexEntry[];
  activeSlug: string | null;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function DocsSidebar({ items, activeSlug, onNavigate }: DocsSidebarProps) {
  const grouped = useMemo(() => {
    const sorted = [...items].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const map = new Map<string, DocsIndexEntry[]>();
    for (const entry of sorted) {
      const fam = entry.family || 'Komponen';
      const list = map.get(fam) || [];
      list.push(entry);
      map.set(fam, list);
    }
    return Array.from(map.entries()).map(([family, entries]) => ({ family, entries }));
  }, [items]);

  return (
    <nav
      data-testid="docs-sidebar"
      aria-label="Navigasi Komponen"
      className="kd:border-r kd:border-border-default kd:bg-background-default kd:p-4"
    >
      <div className="kd:mb-3">
        <a
          href="/react/"
          data-testid="sidebar-home-link"
          onClick={(e) => onNavigate?.('/react/', e)}
          className={
            activeSlug === null
              ? 'kd:block kd:rounded-kd-md kd:bg-secondary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-foreground-default kd:no-underline'
              : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-muted kd:no-underline kd:hover:bg-background-muted'
          }
        >
          Beranda
        </a>
      </div>

      <Divider orientation="horizontal" />

      {grouped.map((group) => (
        <div
          key={group.family}
          data-testid={`sidebar-family-${slugifyId(group.family)}`}
          className="kd:mt-4"
        >
          <div className="kd:mb-1.5 kd:px-3 kd:text-xs kd:font-semibold kd:text-foreground-muted">
            {group.family}
          </div>
          <div className="kd:flex kd:flex-col kd:gap-1">
            {group.entries.map((item) => {
              const isActive = activeSlug === item.slug;
              const href = `/react/components/${item.slug}`;
              return (
                <a
                  key={item.slug}
                  href={href}
                  data-testid={`sidebar-link-${item.slug}`}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => onNavigate?.(href, e)}
                  className={
                    isActive
                      ? 'kd:block kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                      : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
                  }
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
