import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  DocsRoute,
  FRAMEWORKS,
  SidebarGroup,
  applyDocsTheme,
  getFrameworkHref,
  getFrameworkLabel,
  getInitialTheme,
  getTopNavLinks,
  groupSidebarItems,
  isFrameworkHref,
  isSpaNavigationEvent,
  parseDocsRoute,
  withDocsBase,
} from '@km-design-system/docs-content/shell';
import {
  DOCS_INDEX,
  DOCS_PAGES,
  DocsIndexEntry,
  DocsPageData,
} from '../generated/docs-content';
import {
  SCENARIO_MAP,
  ScenarioMeta,
} from './router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  fw = 'angular';
  frameworks = FRAMEWORKS;
  topNavLinks = getTopNavLinks();
  currentFrameworkLabel = getFrameworkLabel(this.fw);
  docsIndex: DocsIndexEntry[] = DOCS_INDEX;
  docsPages: Record<string, DocsPageData> = DOCS_PAGES;
  route: DocsRoute = parseDocsRoute(this.fw, window.location.pathname);
  theme: 'light' | 'dark' = getInitialTheme();
  groupedSidebar: SidebarGroup[] = groupSidebarItems(this.docsIndex);
  private popStateHandler = () => {
    this.route = parseDocsRoute(this.fw, window.location.pathname);
  };

  ngOnInit() {
    applyDocsTheme(this.theme);
    window.addEventListener('popstate', this.popStateHandler);
  }

  toggleTheme() {
    this.theme = applyDocsTheme(this.theme === 'dark' ? 'light' : 'dark');
  }

  ngOnDestroy() {
    window.removeEventListener('popstate', this.popStateHandler);
  }

  get activePage(): DocsPageData | null {
    if (this.route.mode !== 'component' || !this.route.slug) return null;
    return this.docsPages[this.route.slug] || null;
  }

  getScenario(id: string): ScenarioMeta | null {
    return SCENARIO_MAP[id] || null;
  }

  handleFrameworkChange(targetFw: string) {
    if (!targetFw || targetFw === this.fw) return;
    window.location.assign(getFrameworkHref(targetFw, this.route.subpath));
  }

  withBase(href: string): string {
    return withDocsBase(href);
  }

  handleNavigate(href: string, event: MouseEvent) {
    if (!isSpaNavigationEvent(event)) return;
    if (isFrameworkHref(this.fw, href)) {
      event.preventDefault();
      window.history.pushState({}, '', href);
      this.route = parseDocsRoute(this.fw, window.location.pathname);
      window.scrollTo(0, 0);
    }
  }
}
