import { Component } from '@angular/core';
import { ChartBarModule, ChartLegendItemModule, ChartLegendModule, ChartModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-chart-basic',
  standalone: true,
  imports: [ChartModule, ChartBarModule, ChartLegendModule, ChartLegendItemModule],
  template: `
    <kd-chart title="Ringkasan Pengiriman" description="Jumlah paket harian minggu ini">
      <kd-chart-bar [yTicks]="[200, 150, 100, 50, 0]" [maxValue]="200" [data]="data"></kd-chart-bar>
      <kd-chart-legend>
        <kd-chart-legend-item colorClass="kd:bg-chart-series-1">Paket Terkirim</kd-chart-legend-item>
      </kd-chart-legend>
    </kd-chart>
  `,
})
export class ChartBasicScenarioComponent {
  data = [
    { label: 'Sen', value: 120 },
    { label: 'Sel', value: 90 },
    { label: 'Rab', value: 165 },
    { label: 'Kam', value: 110 },
    { label: 'Jum', value: 150 },
  ];
}
export default ChartBasicScenarioComponent;
