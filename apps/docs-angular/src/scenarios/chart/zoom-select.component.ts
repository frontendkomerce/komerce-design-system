import { Component, OnDestroy } from '@angular/core';
import {
  ChartBarModule,
  ChartLineModule,
  ChartModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-zoom-select',
  standalone: true,
  imports: [ChartModule, ChartLineModule, ChartBarModule, TooltipModule],
  template: `
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <kd-chart title="Line Chart Drag-to-Zoom" description="Drag kursor secara horizontal pada area grafik untuk zoom">
        <kd-chart-line
          [zoomable]="true"
          [area]="true"
          [smooth]="true"
          [data]="zoomData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-line>
      </kd-chart>
      <kd-chart title="Bar Chart Drag-to-Zoom" description="Drag kursor pada area batang untuk memperbesar rentang hari">
        <kd-chart-bar
          [zoomable]="true"
          [yTicks]="[200, 150, 100, 50, 0]"
          [maxValue]="200"
          [data]="zoomData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-bar>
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
export class ChartZoomSelectScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  zoomData = [
    { label: 'D1', value: 85 },
    { label: 'D2', value: 110 },
    { label: 'D3', value: 95 },
    { label: 'D4', value: 150 },
    { label: 'D5', value: 175 },
    { label: 'D6', value: 130 },
    { label: 'D7', value: 190 },
    { label: 'D8', value: 160 },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartZoomSelectScenarioComponent;
