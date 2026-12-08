import React, { useMemo } from 'react';
import { Chart, ChartBar, ChartLine, Tooltip, createTooltipController } from '@km-design-system/react';

const ZOOM_DATA = [
  { label: 'D1', value: 85 },
  { label: 'D2', value: 110 },
  { label: 'D3', value: 95 },
  { label: 'D4', value: 150 },
  { label: 'D5', value: 175 },
  { label: 'D6', value: 130 },
  { label: 'D7', value: 190 },
  { label: 'D8', value: 160 },
];

export default function ReactChartZoomSelectScenario() {
  const tip = useMemo(() => createTooltipController({ position: 'top' }), []);

  return (
    <div className="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <Chart title="Line Chart Drag-to-Zoom" description="Drag kursor secara horizontal pada area grafik untuk zoom">
        <ChartLine zoomable area smooth data={ZOOM_DATA} {...tip.bindChart()} />
      </Chart>
      <Chart title="Bar Chart Drag-to-Zoom" description="Drag kursor pada area batang untuk memperbesar rentang hari">
        <ChartBar zoomable yTicks={[200, 150, 100, 50, 0]} maxValue={200} data={ZOOM_DATA} {...tip.bindChart()} />
      </Chart>
      <Tooltip {...tip.bindTooltip()} />
    </div>
  );
}
