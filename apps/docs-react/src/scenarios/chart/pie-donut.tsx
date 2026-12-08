import React, { useMemo } from 'react';
import { Chart, ChartPie, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/react';

const PIE_DATA = [
  { label: 'Express', value: 45 },
  { label: 'Reguler', value: 30 },
  { label: 'Kargo', value: 15 },
  { label: 'Instan', value: 10 },
];

export default function ReactChartPieDonutScenario() {
  const tip = useMemo(() => createTooltipController({ position: 'top' }), []);

  return (
    <div className="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <Chart title="Donut Chart" description="Proporsi layanan dengan label total di tengah">
        <ChartPie innerRadius={30} centerLabel="45.2K" data={PIE_DATA} {...tip.bindChart()} />
        <ChartLegend>
          <ChartLegendItem colorClass="kd:bg-chart-series-1">Express</ChartLegendItem>
          <ChartLegendItem colorClass="kd:bg-chart-series-2">Reguler</ChartLegendItem>
          <ChartLegendItem colorClass="kd:bg-chart-series-3">Kargo</ChartLegendItem>
          <ChartLegendItem colorClass="kd:bg-chart-series-4">Instan</ChartLegendItem>
        </ChartLegend>
      </Chart>
      <Chart title="Pie Chart" description="Lingkaran penuh (innerRadius = 0)">
        <ChartPie innerRadius={0} data={PIE_DATA} {...tip.bindChart()} />
      </Chart>
      <Tooltip {...tip.bindTooltip()} />
    </div>
  );
}
