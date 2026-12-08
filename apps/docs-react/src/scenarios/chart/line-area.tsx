import React, { useMemo, useState } from 'react';
import { Chart, ChartLine, ChartLegend, ChartLegendItem, Tooltip, createTooltipController, toggleListItem } from '@km-design-system/react';

const SERIES = [
  { name: 'Pendapatan', color: '#08A0F7' },
  { name: 'Target', color: '#10B981' },
];

const DATA = [
  { label: 'Jan', values: [120, 100] },
  { label: 'Feb', values: [145, 115] },
  { label: 'Mar', values: [132, 130] },
  { label: 'Apr', values: [178, 145] },
  { label: 'Mei', values: [195, 160] },
];

export default function ReactChartLineAreaScenario() {
  const [mutedSeries, setMutedSeries] = useState<number[]>([]);
  const tip = useMemo(() => createTooltipController({ position: 'top' }), []);

  return (
    <Chart title="Tren Pendapatan Bulanan" description="Klik item legenda untuk menyembunyikan atau menampilkan seri">
      <ChartLegend>
        {SERIES.map((s, idx) => (
          <ChartLegendItem
            key={s.name}
            color={s.color}
            interactive
            active={!mutedSeries.includes(idx)}
            onClick={() => setMutedSeries((prev) => toggleListItem(prev, idx))}
          >
            {s.name}
          </ChartLegendItem>
        ))}
      </ChartLegend>
      <ChartLine
        area
        areaGradient
        smooth
        showDataLabels
        seriesNames={SERIES.map((s) => s.name)}
        seriesColors={SERIES.map((s) => s.color)}
        mutedSeries={mutedSeries}
        data={DATA}
        {...tip.bindChart()}
      />
      <Tooltip {...tip.bindTooltip()} />
    </Chart>
  );
}
