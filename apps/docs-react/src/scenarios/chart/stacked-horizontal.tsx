import React, { useMemo } from 'react';
import { Chart, ChartBar, ChartHorizontalBar, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/react';

const STACKED_DATA = [
  { label: 'Sen', values: [60, 45, 30] },
  { label: 'Sel', values: [45, 35, 25] },
  { label: 'Rab', values: [80, 50, 40] },
  { label: 'Kam', values: [55, 40, 30] },
];

const HORIZONTAL_DATA = [
  { label: 'Komship', value: 85 },
  { label: 'Kompack', value: 65 },
  { label: 'Komtim', value: 50 },
  { label: 'Komcards', value: 35 },
];

export default function ReactChartStackedHorizontalScenario() {
  const tip = useMemo(() => createTooltipController({ position: 'top' }), []);

  return (
    <div className="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <Chart title="Komposisi Kanal (Stacked Bar)" description="Distribusi pesanan per kanal">
        <ChartBar
          yTicks={[200, 150, 100, 50, 0]}
          maxValue={200}
          stacked
          seriesNames={['Reguler', 'Express', 'Kargo']}
          data={STACKED_DATA}
          {...tip.bindChart()}
        />
        <ChartLegend>
          <ChartLegendItem colorClass="kd:bg-chart-series-1">Reguler</ChartLegendItem>
          <ChartLegendItem colorClass="kd:bg-chart-series-2">Express</ChartLegendItem>
          <ChartLegendItem colorClass="kd:bg-chart-series-3">Kargo</ChartLegendItem>
        </ChartLegend>
      </Chart>
      <Chart title="Peringkat Layanan (Horizontal Bar)" description="Porsi pemakaian fitur (%)">
        <ChartHorizontalBar maxValue={100} valueSuffix="%" data={HORIZONTAL_DATA} {...tip.bindChart()} />
      </Chart>
      <Tooltip {...tip.bindTooltip()} />
    </div>
  );
}
