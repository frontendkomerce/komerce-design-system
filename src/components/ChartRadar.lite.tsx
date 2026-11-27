import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartRadarState, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartRadarProps {
  data?: ChartDataPoint[]; rings?: number; maxValue?: number;
  seriesNames?: string[]; seriesColors?: string[];
  showDataLabels?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  ariaLabel?: string; className?: string;
}

export default function ChartRadar(props: ChartRadarProps) {
  useDefaultProps({
    data: [], rings: 3, maxValue: 100, seriesNames: undefined, seriesColors: undefined,
    showDataLabels: false, hideZeroDataLabels: false, dataLabelBadge: false,
    ariaLabel: 'Radar chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-center kd:justify-start', props.className)}>
      <div class="kd:relative kd:flex kd:h-44 kd:w-44 kd:items-center kd:justify-center">
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <svg class="kd:h-44 kd:w-44 kd:shrink-0 kd:overflow-visible" viewBox="0 0 200 200" role="img" aria-label={props.ariaLabel}>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).ringPolygons}>
            {(ring) => <polygon key={ring.key} points={ring.points} fill="none" class="kd:stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).spokes}>
            {(spoke) => <line key={spoke.key} x1={spoke.x1} y1={spoke.y1} x2={spoke.x2} y2={spoke.y2} class="kd:stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).series}>
            {(serie) => (
              <g key={serie.key}>
                <polygon points={serie.points} class={cn(serie.fillClass, serie.strokeClass, 'kd:fill-opacity-20')} style={serie.strokeStyle || serie.fillStyle ? { stroke: serie.strokeStyle, fill: serie.fillStyle } : undefined} stroke-width="1.5" />
                <For each={serie.dots}>
                  {(dot) => (
                    <g key={dot.key}>
                      <circle cx={dot.cx} cy={dot.cy} r="2.5" class={dot.fillClass} style={dot.fillStyle ? { fill: dot.fillStyle } : undefined} />
                      <Show when={props.showDataLabels && dot.showDataLabel}>
                        <text x={dot.cx} y={dot.cy - 6} text-anchor="middle" class="kd:fill-foreground-default kd:text-xs kd:font-medium">{dot.displayValue}</text>
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            )}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).axes}>
            {(axis) => (
              <text key={axis.key} x={axis.x} y={axis.y} text-anchor="middle" dominant-baseline="middle" class="kd:fill-foreground-muted kd:text-xs kd:font-normal">
                {axis.label}
              </text>
            )}
          </For>
        </svg>
        <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).hotspots}>
          {(spot) => (
            <div
              key={spot.key}
              data-floating-anchor
              onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: spot.tooltipText, label: spot.sharedTooltip.label, items: spot.sharedTooltip.items, data: spot.sharedTooltip })}
              onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
              class="kd:absolute kd:z-10 kd:h-5 kd:w-5 kd:-translate-x-1/2 kd:-translate-y-1/2 kd:rounded-full"
              style={{ left: spot.left, top: spot.top }}
            />
          )}
        </For>
      </div>
    </div>
  );
}
