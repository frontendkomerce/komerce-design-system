import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DocsPageData } from '../generated/docs-content';
import { SCENARIO_MAP, ScenarioMeta } from './router';

@Component({
  selector: 'app-component-page',
  templateUrl: './component-page.component.html',
})
export class ComponentPageComponent {
  @Input() page!: DocsPageData;
  @Output() navigate = new EventEmitter<{ href: string; event: MouseEvent }>();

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

  onNavigate(href: string, event: MouseEvent) {
    this.navigate.emit({ href, event });
  }
}
