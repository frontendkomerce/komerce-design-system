/// <reference types="vite/client" />

declare module 'virtual:docs-content' {
  export interface DocsIndexEntry {
    slug: string;
    title: string;
    family: string;
    apg?: string;
    order?: number;
  }

  export interface DocsBlock {
    type: 'prose' | 'scenario' | 'api' | 'keyboard' | 'status';
    html?: string;
    descriptionHtml?: string;
    codeHtml?: string;
    id?: string;
    title?: string;
    component?: string;
    rows?: Array<Record<string, string>>;
    status?: Record<string, string> | null;
  }

  export interface DocsPageData {
    slug: string;
    title: string;
    family: string;
    apg?: string;
    order?: number;
    blocks: DocsBlock[];
  }

  export const DOCS_INDEX: DocsIndexEntry[];
  export const DOCS_PAGES: Record<string, DocsPageData>;
}
