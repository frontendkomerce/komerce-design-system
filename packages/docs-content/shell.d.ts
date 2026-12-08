export interface FrameworkEntry {
  id: 'react' | 'vue3' | 'vue2' | 'svelte' | 'angular';
  label: string;
}

export interface SidebarIndexEntry {
  slug: string;
  title: string;
  family?: string;
  order?: number;
}

export interface SidebarGroup {
  family: string;
  familySlug: string;
  entries: SidebarIndexEntry[];
}

export interface DocsRoute {
  mode: 'home' | 'component' | 'fullscreen' | 'probe' | 'not-found';
  slug: string | null;
  scenarioId: string | null;
  probeMode: string | null;
  subpath: string;
}

export interface StatusEntry {
  title: string;
  status: string;
}

export interface TopNavLink {
  href: string;
  slug: string;
  label: string;
}

export declare const FRAMEWORKS: FrameworkEntry[];
export declare const TOP_NAV_LINKS: TopNavLink[];
export declare function normalizeBasePath(basePath?: string): string;
export declare function getDocsBasePath(pathname?: string): string;
export declare function withDocsBase(href: string, basePath?: string): string;
export declare function getTopNavLinks(basePath?: string): TopNavLink[];
export declare function isFrameworkHref(fw: string, href: string, basePath?: string): boolean;
export declare function getFrameworkLabel(fw: string): string;
export declare function getFrameworkHref(targetFw: string, subpath?: string, basePath?: string): string;
export declare function slugifyId(text: string): string;
export declare function groupSidebarItems(items: SidebarIndexEntry[]): SidebarGroup[];
export declare function parseDocsRoute(fw: string, pathname: string): DocsRoute;
export declare function isSpaNavigationEvent(event: MouseEvent | null | undefined): boolean;
export declare function formatKeyboardKeys(keys: string | string[] | null | undefined): string;
export declare function getStatusEntries(
  statusObj: Record<string, string> | StatusEntry[] | null | undefined
): StatusEntry[];
export interface TocItem {
  id: string;
  text: string;
}

export declare function getInitialTheme(): 'light' | 'dark';
export declare function applyDocsTheme(theme: 'light' | 'dark'): 'light' | 'dark';
export declare function toAnchorId(prefix: string, value: string): string;
export declare function buildComponentToc(
  page: { slug: string; blocks: Array<{ type: string; id?: string; title?: string; component?: string }> } | null | undefined,
  scenarioMap: Record<string, { title: string }>
): TocItem[];
export declare function bindTocScrollSpy(tocItems: TocItem[], onActive: (id: string) => void): () => void;
