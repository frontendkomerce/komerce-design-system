import React from 'react';
import { Chart, ChartBar, ChartLegend, ChartLegendItem } from '@komerce-design/react';

const DATA = [
  { label: 'Sen', value: 120 },
  { label: 'Sel', value: 90 },
  { label: 'Rab', value: 165 },
  { label: 'Kam', value: 110 },
  { label: 'Jum', value: 150 },
];

export default function ReactChartBasicScenario() {
  return (
    <Chart title="Ringkasan Pengiriman" description="Jumlah paket harian minggu ini">
      <ChartBar yTicks={[200, 150, 100, 50, 0]} maxValue={200} data={DATA} />
      <ChartLegend>
        <ChartLegendItem colorClass="kd:bg-chart-series-1">Paket Terkirim</ChartLegendItem>
      </ChartLegend>
    </Chart>
  );
}
