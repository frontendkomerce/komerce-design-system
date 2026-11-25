import { Component } from '@angular/core';
import buttonBlocks from '@komerce-design/docs-content/button.json';
import buttonBasicCode from '!!raw-loader!../scenarios/button/basic.component.ts';
import toastBasicCode from '!!raw-loader!../scenarios/toast/basic.component.ts';
import alertDialogBasicCode from '!!raw-loader!../scenarios/alert-dialog/basic.component.ts';

interface ContentBlock {
  type: 'prose' | 'scenario';
  html?: string;
  id?: string;
}

interface ScenarioMeta {
  title: string;
  relPath: string;
  code: string;
}

const SCENARIO_MAP: Record<string, ScenarioMeta> = {
  'button/basic': {
    title: 'Tombol Dasar & Event Handler',
    relPath: 'src/scenarios/button/basic.component.ts',
    code: buttonBasicCode.trim(),
  },
  'toast/basic': {
    title: 'Pemicu Toast (Top-Right Viewport)',
    relPath: 'src/scenarios/toast/basic.component.ts',
    code: toastBasicCode.trim(),
  },
  'alert-dialog/basic': {
    title: 'Pemicu AlertDialog (Focus Trap & Escape)',
    relPath: 'src/scenarios/alert-dialog/basic.component.ts',
    code: alertDialogBasicCode.trim(),
  },
};

function parseRoute(pathname: string) {
  const clean = pathname.replace(/\/+$/, '') || '/angular/components/button';
  const fsMatch = clean.match(/^\/angular\/scenarios\/([^/]+\/[^/]+)$/);
  if (fsMatch) {
    return {
      mode: 'fullscreen' as const,
      scenarioId: fsMatch[1],
      subpath: `scenarios/${fsMatch[1]}`,
    };
  }
  const compMatch = clean.match(/^\/angular\/(components\/.+)$/);
  return {
    mode: 'doc' as const,
    scenarioId: null,
    subpath: compMatch ? compMatch[1] : 'components/button',
  };
}

@Component({
  selector: 'app-root',
  template: `
    <div
      *ngIf="route.mode === 'fullscreen'; else docView"
      data-testid="fullscreen-scenario-root"
      class="p-8"
    >
      <ng-container [ngSwitch]="route.scenarioId">
        <scenario-button-basic *ngSwitchCase="'button/basic'"></scenario-button-basic>
        <scenario-toast-basic *ngSwitchCase="'toast/basic'"></scenario-toast-basic>
        <scenario-alert-dialog-basic *ngSwitchCase="'alert-dialog/basic'"></scenario-alert-dialog-basic>
      </ng-container>
    </div>

    <ng-template #docView>
      <header
        data-testid="docs-chrome-header"
        class="sticky top-0 z-10 border-b border-border-default bg-background-default px-6 py-3"
      >
        <div class="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span class="text-base font-bold text-foreground-default">Komerce Design System</span>
            <span
              data-testid="active-framework-badge"
              class="rounded-kd-md bg-secondary-default px-2 py-0.5 text-xs font-medium text-kd-secondary-foreground"
            >{{ fw }}</span>
          </div>
          <nav aria-label="Pilih Framework" data-testid="framework-toggle" class="flex items-center gap-1.5">
            <a
              *ngFor="let item of frameworks"
              [href]="'/' + item.id + '/' + route.subpath"
              [attr.data-testid]="'fw-link-' + item.id"
              [attr.data-active]="item.id === fw ? 'true' : 'false'"
              [class]="
                item.id === fw
                  ? 'rounded-kd-md bg-primary-default px-3 py-1.5 text-xs font-semibold text-kd-primary-foreground no-underline'
                  : 'rounded-kd-md border border-border-default bg-background-default px-3 py-1.5 text-xs font-medium text-foreground-default no-underline hover:bg-background-muted'
              "
            >{{ item.label }}</a>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-5xl px-6 py-8">
        <ng-container *ngFor="let block of blocks">
          <div
            *ngIf="block.type === 'prose'"
            data-testid="prose-block"
            class="my-4 space-y-3"
            [innerHTML]="block.html"
          ></div>

          <section
            *ngIf="block.type === 'scenario' && block.id && getScenario(block.id) as meta"
            [attr.data-testid]="'scenario-card-' + slugify(block.id)"
            class="my-6 rounded-kd-xl border border-border-default bg-background-default p-5"
          >
            <div class="mb-4 flex items-center justify-between gap-2">
              <h3 class="m-0 text-base font-semibold text-foreground-default">
                {{ meta.title }}
              </h3>
              <a
                [href]="'/angular/scenarios/' + block.id"
                [attr.data-testid]="'fullscreen-link-' + slugify(block.id)"
                class="text-xs font-medium text-primary-default underline"
              >Buka layar penuh</a>
            </div>

            <div
              [attr.data-testid]="'demo-box-' + slugify(block.id)"
              class="rounded-kd-lg border border-border-default bg-background-default p-6"
            >
              <ng-container [ngSwitch]="block.id">
                <scenario-button-basic *ngSwitchCase="'button/basic'"></scenario-button-basic>
                <scenario-toast-basic *ngSwitchCase="'toast/basic'"></scenario-toast-basic>
                <scenario-alert-dialog-basic *ngSwitchCase="'alert-dialog/basic'"></scenario-alert-dialog-basic>
              </ng-container>
            </div>

            <div class="mt-4">
              <div class="mb-1 text-xs font-medium text-foreground-muted">
                Sumber: <code>{{ meta.relPath }}</code>
              </div>
              <pre
                [attr.data-testid]="'code-block-' + slugify(block.id)"
                class="rounded-kd-lg border border-border-default bg-background-muted p-4 text-xs text-foreground-default"
              ><code>{{ meta.code }}</code></pre>
            </div>
          </section>
        </ng-container>
      </main>
    </ng-template>
  `,
})
export class AppComponent {
  fw = 'angular';
  frameworks = [
    { id: 'vue2', label: 'Vue 2.7' },
    { id: 'angular', label: 'Angular 14' },
  ];
  blocks: ContentBlock[] = buttonBlocks as ContentBlock[];
  route = parseRoute(window.location.pathname);

  slugify(id: string): string {
    return id.replace(/\//g, '-');
  }

  getScenario(id: string): ScenarioMeta | null {
    return SCENARIO_MAP[id] || null;
  }
}
