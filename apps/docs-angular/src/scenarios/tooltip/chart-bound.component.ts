import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ChartLineModule, TooltipModule, createTooltipController } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tooltip-chart-bound',
  standalone: true,
  imports: [CommonModule, ChartLineModule, TooltipModule],
  template: `
    <div class="kd:w-full kd:py-4">
      <kd-chart-line
        [data]="data"
        [seriesNames]="seriesNames"
        [seriesColors]="seriesColors"
        [area]="true"
        [smooth]="true"
        chartClassName="kd:h-48"
        (onPointHover)="tip.handlePointHover($event)"
      ></kd-chart-line>
      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [position]="snap.position"
        [showDot]="false"
        contentClassName="kd:bg-background-default kd:text-foreground-default kd:border kd:border-border-default kd:p-2.5 kd:text-left kd:max-w-none"
        (onOpenChange)="!$event && tip.hide()"
      >
        <div slot="content" *ngIf="snap.data" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
          <span class="kd:font-semibold">{{ snap.data.label }}</span>
          <div *ngFor="let item of snap.data.items" class="kd:flex kd:items-center kd:justify-between kd:gap-4">
            <span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted">
              <span class="kd:h-2 kd:w-2 kd:rounded-full" [style.backgroundColor]="item.colorStyle"></span>
              {{ item.name }}
            </span>
            <span class="kd:font-medium">{{ item.displayValue }}</span>
          </div>
        </div>
      </kd-tooltip>
    </div>
  `,
})
export class TooltipChartBoundScenarioComponent implements OnDestroy {
  data = [
    { label: 'Jan', values: [2400000, 1800000] },
    { label: 'Feb', values: [3100000, 2200000] },
    { label: 'Mar', values: [2800000, 2600000] },
    { label: 'Apr', values: [3900000, 3000000] },
  ];
  seriesNames = ['Invoice Lunas', 'Pending'];
  seriesColors = ['#08A0F7', '#F59E0B'];
  tip = createTooltipController<any>({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default TooltipChartBoundScenarioComponent;
