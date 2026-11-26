import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import {
  TocItem,
  bindTocScrollSpy,
  buildComponentToc,
  getStatusEntries,
  toAnchorId,
} from '@komerce-design/docs-content/shell';
import { DocsPageData } from '../generated/docs-content';
import { SCENARIO_MAP, ScenarioMeta } from './router';

@Component({
  selector: 'app-component-page',
  templateUrl: './component-page.component.html',
})
export class ComponentPageComponent implements OnChanges, OnDestroy {
  @Input() page!: DocsPageData;
  @Output() navigate = new EventEmitter<{ href: string; event: MouseEvent }>();

  tocItems: TocItem[] = [];
  activeTocId = '';
  collapsedCode: Record<string, boolean> = {};
  copiedId = '';
  private stopTocSpy: (() => void) | null = null;
  private safeHtmlCache = new Map<string, SafeHtml>();

  constructor(private sanitizer: DomSanitizer) {}

  trustHtml(html?: string): SafeHtml {
    const raw = html || '';
    let cached = this.safeHtmlCache.get(raw);
    if (!cached) {
      cached = this.sanitizer.bypassSecurityTrustHtml(raw);
      this.safeHtmlCache.set(raw, cached);
    }
    return cached;
  }

  ngOnChanges() {
    this.tocItems = buildComponentToc(this.page, SCENARIO_MAP);
    this.activeTocId = this.tocItems[0]?.id || '';
    setTimeout(() => this.resetTocSpy(), 0);
  }

  ngOnDestroy() {
    if (this.stopTocSpy) this.stopTocSpy();
  }

  private resetTocSpy() {
    if (this.stopTocSpy) this.stopTocSpy();
    this.stopTocSpy = bindTocScrollSpy(this.tocItems, (id) => {
      this.activeTocId = id;
    });
  }

  anchorId(prefix: string, val: string): string {
    return toAnchorId(prefix, val);
  }

  isCodeExpanded(id: string): boolean {
    if (String(id || '').startsWith('table/')) {
      return Boolean(this.collapsedCode[id]);
    }
    return !this.collapsedCode[id];
  }

  toggleCode(id: string) {
    this.collapsedCode[id] = !this.collapsedCode[id];
  }

  copyCode(id: string, code: string) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      this.copiedId = id;
      setTimeout(() => {
        if (this.copiedId === id) this.copiedId = '';
      }, 1400);
    }
  }

  getScenario(id: string): ScenarioMeta | null {
    return SCENARIO_MAP[id] || null;
  }

  statusEntries(statusObj?: Record<string, string> | null): Array<{ title: string; status: string }> {
    return getStatusEntries(statusObj);
  }

  onNavigate(href: string, event: MouseEvent) {
    this.navigate.emit({ href, event });
  }
}
