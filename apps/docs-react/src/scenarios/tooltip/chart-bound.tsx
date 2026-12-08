import React, { useMemo, useSyncExternalStore } from 'react';
import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/react';

const DATA = [
  { label: 'Jan', values: [2400000, 1800000] },
  { label: 'Feb', values: [3100000, 2200000] },
  { label: 'Mar', values: [2800000, 2600000] },
  { label: 'Apr', values: [3900000, 3000000] },
];

export default function ReactTooltipChartBoundScenario() {
  const tip = useMemo(() => createTooltipController<{ label: string; items: Array<{ key: string; name: string; displayValue: string; colorStyle?: string }> }>({ position: 'top' }), []);
  const snap = useSyncExternalStore(tip.subscribeChanges, tip.getSnapshot, tip.getServerSnapshot);

  return (
    <div className="kd:w-full kd:py-4">
      <ChartLine
        data={DATA}
        seriesNames={['Invoice Lunas', 'Pending']}
        seriesColors={['#08A0F7', '#F59E0B']}
        area
        smooth
        chartClassName="kd:h-48"
        {...tip.bindChart()}
      />
      <Tooltip
        {...tip.bindTooltip()}
        showDot={false}
        contentClassName="kd:bg-background-default kd:text-foreground-default kd:border kd:border-border-default kd:p-2.5 kd:text-left kd:max-w-none"
        content={
          snap.data ? (
            <div className="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
              <span className="kd:font-semibold">{snap.data.label}</span>
              {snap.data.items.map((item) => (
                <div key={item.key} className="kd:flex kd:items-center kd:justify-between kd:gap-4">
                  <span className="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted">
                    <span className="kd:h-2 kd:w-2 kd:rounded-full" style={{ backgroundColor: item.colorStyle }} />
                    {item.name}
                  </span>
                  <span className="kd:font-medium">{item.displayValue}</span>
                </div>
              ))}
            </div>
          ) : null
        }
      />
    </div>
  );
}
