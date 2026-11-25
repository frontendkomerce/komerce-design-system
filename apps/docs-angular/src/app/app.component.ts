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
      class="kd:p-8"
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
        class="kd:sticky kd:top-0 kd:z-10 kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-3"
      >
        <div class="kd:mx-auto kd:flex kd:max-w-5xl kd:items-center kd:justify-between kd:gap-4">
          <div class="kd:flex kd:items-center kd:gap-3">
            <span class="kd:text-base kd:font-bold kd:text-foreground-default">Komerce Design System</span>
            <span
              data-testid="active-framework-badge"
              class="kd:rounded-kd-md kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:text-kd-secondary-foreground"
            >{{ fw }}</span>
          </div>
          <nav aria-label="Pilih Framework" data-testid="framework-toggle" class="kd:flex kd:items-center kd:gap-1.5">
            <a
              *ngFor="let item of frameworks"
              [href]="'/' + item.id + '/' + route.subpath"
              [attr.data-testid]="'fw-link-' + item.id"
              [attr.data-active]="item.id === fw ? 'true' : 'false'"
              [class]="
                item.id === fw
                  ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
                  : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'
              "
            >{{ item.label }}</a>
          </nav>
        </div>
      </header>

      <main class="kd:mx-auto kd:max-w-5xl kd:px-6 kd:py-8">
        <ng-container *ngFor="let block of blocks">
          <div
            *ngIf="block.type === 'prose'"
            data-testid="prose-block"
            class="kd:my-4 kd:space-y-3"
            [innerHTML]="block.html"
          ></div>

          <section
            *ngIf="block.type === 'scenario' && block.id && getScenario(block.id) as meta"
            [attr.data-testid]="'scenario-card-' + slugify(block.id)"
            class="kd:my-6 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-5"
          >
            <div class="kd:mb-4 kd:flex kd:items-center kd:justify-between kd:gap-2">
              <h3 class="kd:m-0 kd:text-base kd:font-semibold kd:text-foreground-default">
                {{ meta.title }}
              </h3>
              <a
                [href]="'/angular/scenarios/' + block.id"
                [attr.data-testid]="'fullscreen-link-' + slugify(block.id)"
                class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
              >Buka layar penuh</a>
            </div>

            <div
              [attr.data-testid]="'demo-box-' + slugify(block.id)"
              class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-6"
            >
              <ng-container [ngSwitch]="block.id">
                <scenario-button-basic *ngSwitchCase="'button/basic'"></scenario-button-basic>
                <scenario-toast-basic *ngSwitchCase="'toast/basic'"></scenario-toast-basic>
                <scenario-alert-dialog-basic *ngSwitchCase="'alert-dialog/basic'"></scenario-alert-dialog-basic>
              </ng-container>
            </div>

            <div class="kd:mt-4">
              <div class="kd:mb-1 kd:text-xs kd:font-medium kd:text-foreground-muted">
                Sumber: <code>{{ meta.relPath }}</code>
              </div>
              <pre
                [attr.data-testid]="'code-block-' + slugify(block.id)"
                class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-muted kd:p-4 kd:text-xs kd:text-foreground-default"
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
