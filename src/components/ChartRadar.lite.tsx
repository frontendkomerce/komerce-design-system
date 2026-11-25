import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartRadarState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartRadarProps {
  data?: ChartDataPoint[]; rings?: number; maxValue?: number;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean;
  showDataLabels?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  ariaLabel?: string; className?: string;
}

export default function ChartRadar(props: ChartRadarProps) {
  useDefaultProps({
    data: [], rings: 3, maxValue: 100, seriesNames: undefined, seriesColors: undefined, sharedTooltip: false,
    showDataLabels: false, hideZeroDataLabels: false, dataLabelBadge: false, showTooltip: true,
    tooltipPosition: 'top', tooltipClassName: '', ariaLabel: 'Radar chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-center kd:justify-start', props.className)}>
      <div class="kd:relative kd:flex kd:h-44 kd:w-44 kd:items-center kd:justify-center">
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <svg class="kd:h-44 kd:w-44 kd:shrink-0 kd:overflow-visible" viewBox="0 0 200 200" role="img" aria-label={props.ariaLabel}>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).ringPolygons}>
            {(ring) => <polygon key={ring.key} points={ring.points} fill="none" class="kd:stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).spokes}>
            {(spoke) => <line key={spoke.key} x1={spoke.x1} y1={spoke.y1} x2={spoke.x2} y2={spoke.y2} class="kd:stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).series}>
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
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).axes}>
            {(axis) => (
              <text key={axis.key} x={axis.x} y={axis.y} text-anchor="middle" dominant-baseline="middle" class="kd:fill-foreground-muted kd:text-xs kd:font-normal">
                {axis.label}
              </text>
            )}
          </For>
        </svg>
        <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).hotspots}>
          {(spot) => (
            <div key={spot.key} class="kd:group/col kd:absolute kd:z-10 kd:-translate-x-1/2 kd:-translate-y-1/2" style={{ left: spot.left, top: spot.top }}>
              <Show when={props.sharedTooltip && props.showTooltip}>
                <div class={cn('kd:pointer-events-none kd:invisible kd:absolute kd:bottom-full kd:left-1/2 kd:z-30 kd:mb-1.5 kd:flex kd:min-w-32 kd:-translate-x-1/2 kd:flex-col kd:gap-1 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2 kd:text-xs kd:shadow-md kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-150 kd:group-hover/col:visible kd:group-hover/col:opacity-100', props.tooltipClassName)}>
                  <span class="kd:font-semibold kd:text-foreground-default">{spot.sharedTooltip.label}</span>
                  <For each={spot.sharedTooltip.items}>{(item) => <div key={item.key} class="kd:flex kd:items-center kd:justify-between kd:gap-3"><span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted"><span class={cn('kd:h-2 kd:w-2 kd:shrink-0 kd:rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="kd:font-medium kd:text-foreground-default">{item.displayValue}</span></div>}</For>
                </div>
              </Show>
              <Tooltip focusable={false} text={spot.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip ? undefined : false} contentClassName={props.tooltipClassName}>
                <span class="kd:block kd:h-5 kd:w-5 kd:rounded-full" />
              </Tooltip>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
