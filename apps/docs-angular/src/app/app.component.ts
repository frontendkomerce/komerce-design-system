import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  DOCS_INDEX,
  DOCS_PAGES,
  DocsIndexEntry,
  DocsPageData,
} from '../generated/docs-content';
import {
  FRAMEWORKS,
  ParsedRoute,
  SCENARIO_MAP,
  ScenarioMeta,
  parseRoute,
  slugifyId,
} from './router';

interface SidebarGroup {
  family: string;
  familySlug: string;
  entries: DocsIndexEntry[];
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  fw = 'angular';
  frameworks = FRAMEWORKS;
  currentFrameworkLabel = FRAMEWORKS.find((item) => item.id === this.fw)?.label || this.fw;
  docsIndex: DocsIndexEntry[] = DOCS_INDEX;
  docsPages: Record<string, DocsPageData> = DOCS_PAGES;
  route: ParsedRoute = parseRoute(window.location.pathname);
  groupedSidebar: SidebarGroup[] = this.buildSidebarGroups();
  private popStateHandler = () => {
    this.route = parseRoute(window.location.pathname);
  };

  ngOnInit() {
    window.addEventListener('popstate', this.popStateHandler);
  }

  ngOnDestroy() {
    window.removeEventListener('popstate', this.popStateHandler);
  }

  get activePage(): DocsPageData | null {
    if (this.route.mode !== 'component' || !this.route.slug) return null;
    return this.docsPages[this.route.slug] || null;
  }

  slugify(id: string): string {
    return slugifyId(id);
  }

  getScenario(id: string): ScenarioMeta | null {
    return SCENARIO_MAP[id] || null;
  }

  hasStatusEntries(statusObj?: Record<string, string> | null): boolean {
    return Boolean(statusObj && typeof statusObj === 'object' && Object.keys(statusObj).length > 0);
  }

  statusEntries(statusObj?: Record<string, string> | null): Array<{ title: string; result: string }> {
    if (!statusObj || typeof statusObj !== 'object') return [];
    return Object.entries(statusObj).map(([title, result]) => ({ title, result }));
  }

  handleFrameworkChange(targetFw: string) {
    if (!targetFw || targetFw === this.fw) return;
    const targetHref = this.route.subpath ? `/${targetFw}/${this.route.subpath}` : `/${targetFw}/`;
    window.location.assign(targetHref);
  }

  handleNavigate(href: string, event: MouseEvent) {
    if (
      !event ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (href.startsWith('/angular/') || href === '/angular') {
      event.preventDefault();
      window.history.pushState({}, '', href);
      this.route = parseRoute(window.location.pathname);
      window.scrollTo(0, 0);
    }
  }

  private buildSidebarGroups(): SidebarGroup[] {
    const sorted = [...this.docsIndex].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const groups: SidebarGroup[] = [];
    const byFamily = new Map<string, DocsIndexEntry[]>();
    for (const entry of sorted) {
      const family = entry.family || 'Komponen';
      let list = byFamily.get(family);
      if (!list) {
        list = [];
        byFamily.set(family, list);
        groups.push({ family, familySlug: slugifyId(family), entries: list });
      }
      list.push(entry);
    }
    return groups;
  }
}
