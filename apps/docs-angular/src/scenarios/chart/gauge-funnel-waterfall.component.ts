import { Component, OnDestroy } from '@angular/core';
import {
  ChartFunnelModule,
  ChartGaugeModule,
  ChartModule,
  ChartWaterfallModule,
  TooltipModule,
  createTooltipController,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-chart-gauge-funnel-waterfall',
  standalone: true,
  imports: [ChartModule, ChartGaugeModule, ChartFunnelModule, ChartWaterfallModule, TooltipModule],
  template: `
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-3">
      <kd-chart title="Pencapaian SLA (Gauge)" description="Target pengiriman tepat waktu">
        <kd-chart-gauge
          [value]="84"
          [min]="0"
          [max]="100"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-gauge>
      </kd-chart>
      <kd-chart title="Konversi Pesanan (Funnel)" description="Tahapan dari kunjungan hingga lunas">
        <kd-chart-funnel [data]="funnelData" (onPointHover)="tip.handlePointHover($event)"></kd-chart-funnel>
      </kd-chart>
      <kd-chart title="Jembatan Laba Bersih (Waterfall)" description="Perubahan kumulatif pendapatan">
        <kd-chart-waterfall
          [zoomable]="true"
          [yTicks]="[200, 150, 100, 50, 0]"
          [maxValue]="200"
          [showDataLabels]="true"
          [data]="waterfallData"
          (onPointHover)="tip.handlePointHover($event)"
        ></kd-chart-waterfall>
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
export class ChartGaugeFunnelWaterfallScenarioComponent implements OnDestroy {
  tip = createTooltipController({ position: 'top' });
  snap = this.tip.getSnapshot();
  private unsub = this.tip.subscribeChanges((next) => {
    this.snap = next;
  });

  funnelData = [
    { label: 'Kunjungan', value: 12500 },
    { label: 'Keranjang', value: 6400 },
    { label: 'Checkout', value: 3200 },
    { label: 'Lunas', value: 2100 },
  ];

  waterfallData = [
    { label: 'Awal', value: 120 },
    { label: '+Jual', value: 55 },
    { label: '-Retur', value: -25 },
    { label: '-Biaya', value: -20 },
    { label: 'Akhir', value: 130, isTotal: true },
  ];

  ngOnDestroy(): void {
    this.unsub();
  }
}
export default ChartGaugeFunnelWaterfallScenarioComponent;
