import React, { useMemo } from 'react';
import { Chart, ChartScatter, ChartRadar, Tooltip, createTooltipController } from '@km-design-system/react';

const SCATTER_DATA = [
  { label: 'Gudang A', x: 20, y: 45, series: 0 },
  { label: 'Gudang B', x: 55, y: 72, series: 0 },
  { label: 'Gudang C', x: 82, y: 88, series: 1 },
  { label: 'Gudang D', x: 38, y: 30, series: 1 },
];

const RADAR_DATA = [
  { label: 'Kecepatan', values: [85, 70] },
  { label: 'Akurasi', values: [90, 75] },
  { label: 'Biaya', values: [70, 85] },
  { label: 'Jangkauan', values: [80, 65] },
  { label: 'SLA', values: [88, 78] },
];

export default function ReactChartScatterRadarScenario() {
  const tip = useMemo(() => createTooltipController({ position: 'top' }), []);

  return (
    <div className="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <Chart title="Korelasi Volume vs SLA (Scatter)" description="Sebaran koordinat performa gudang">
        <ChartScatter
          yTicks={[100, 75, 50, 25, 0]}
          xTicks={[0, 25, 50, 75, 100]}
          data={SCATTER_DATA}
          {...tip.bindChart()}
        />
      </Chart>
      <Chart title="Profil Performa Kurir (Radar)" description="Perbandingan multi-dimensi antar mitra">
        <ChartRadar
          seriesNames={['Mitra Utama', 'Rata-rata']}
          data={RADAR_DATA}
          {...tip.bindChart()}
        />
      </Chart>
      <Tooltip {...tip.bindTooltip()} />
    </div>
  );
}
