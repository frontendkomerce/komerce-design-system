import { Component, OnDestroy } from '@angular/core';
import {
  ChartBarModule,
  ChartHorizontalBarModule,
  ChartLegendItemModule,
  ChartLegendModule,
  ChartModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-stacked-horizontal',
  standalone: true,
  imports: [ChartModule, ChartBarModule, ChartHorizontalBarModule, ChartLegendModule, ChartLegendItemModule, TooltipModule],
  template: `
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <kd-chart title="Komposisi Kanal (Stacked Bar)" description="Distribusi pesanan per kanal">
        <kd-chart-bar
          [yTicks]="[200, 150, 100, 50, 0]"
          [maxValue]="200"
          [stacked]="true"
          [seriesNames]="['Reguler', 'Express', 'Kargo']"
          [data]="stackedData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-bar>
        <kd-chart-legend>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-1">Reguler</kd-chart-legend-item>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-2">Express</kd-chart-legend-item>
          <kd-chart-legend-item colorClass="kd:bg-chart-series-3">Kargo</kd-chart-legend-item>
        </kd-chart-legend>
      </kd-chart>
      <kd-chart title="Peringkat Layanan (Horizontal Bar)" description="Porsi pemakaian fitur (%)">
        <kd-chart-horizontal-bar
          [maxValue]="100"
          valueSuffix="%"
          [data]="horizontalData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-horizontal-bar>
      </kd-chart>
      <kd-tooltip
        [open]="snap.open"
        [anchor]="snap.anchor"
        [text]="snap.text"
        [position]="snap.position"
        (onOpenChange)="!$event && tip.hide()"
      ></kd-tooltip>
    </div>
  `,
})
export class ChartStackedHorizontalScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  stackedData = [
    { label: 'Sen', values: [60, 45, 30] },
    { label: 'Sel', values: [45, 35, 25] },
    { label: 'Rab', values: [80, 50, 40] },
    { label: 'Kam', values: [55, 40, 30] },
  ];

  horizontalData = [
    { label: 'Komship', value: 85 },
    { label: 'Kompack', value: 65 },
    { label: 'Komtim', value: 50 },
    { label: 'Komcards', value: 35 },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartStackedHorizontalScenarioComponent;
