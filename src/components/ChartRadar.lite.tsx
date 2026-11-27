import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartRadarState, handleTooltipFocus, handleTooltipLeave, getTooltipPlacement, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartRadarProps {
  data?: ChartDataPoint[]; rings?: number; maxValue?: number;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean;
  showDataLabels?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  ariaLabel?: string; className?: string;
}

export default function ChartRadar(props: ChartRadarProps) {
  useDefaultProps({
    data: [], rings: 3, maxValue: 100, seriesNames: undefined, seriesColors: undefined, sharedTooltip: false,
    showDataLabels: false, hideZeroDataLabels: false, dataLabelBadge: false, showTooltip: true,
    tooltipPosition: 'top', tooltipClassName: '', ariaLabel: 'Radar chart', className: '',
  });

  return (
    <div class={cn('flex w-full flex-col items-center justify-start', props.className)}>
      <div class="relative flex h-44 w-44 items-center justify-center">
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <svg class="h-44 w-44 shrink-0 overflow-visible" viewBox="0 0 200 200" role="img" aria-label={props.ariaLabel}>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).ringPolygons}>
            {(ring) => <polygon key={ring.key} points={ring.points} fill="none" class="stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).spokes}>
            {(spoke) => <line key={spoke.key} x1={spoke.x1} y1={spoke.y1} x2={spoke.x2} y2={spoke.y2} class="stroke-border-default" stroke-width="1" />}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).series}>
            {(serie) => (
              <g key={serie.key}>
                <polygon points={serie.points} class={cn(serie.fillClass, serie.strokeClass, 'fill-opacity-20')} style={serie.strokeStyle || serie.fillStyle ? { stroke: serie.strokeStyle, fill: serie.fillStyle } : undefined} stroke-width="1.5" />
                <For each={serie.dots}>
                  {(dot) => (
                    <g key={dot.key}>
                      <circle cx={dot.cx} cy={dot.cy} r="2.5" class={dot.fillClass} style={dot.fillStyle ? { fill: dot.fillStyle } : undefined} />
                      <Show when={props.showDataLabels && dot.showDataLabel}>
                        <text x={dot.cx} y={dot.cy - 6} text-anchor="middle" class="fill-foreground-default text-xs font-medium">{dot.displayValue}</text>
                      </Show>
                    </g>
                  )}
                </For>
              </g>
            )}
          </For>
          <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).axes}>
            {(axis) => (
              <text key={axis.key} x={axis.x} y={axis.y} text-anchor="middle" dominant-baseline="middle" class="fill-foreground-muted text-xs font-normal">
                {axis.label}
              </text>
            )}
          </For>
        </svg>
        <For each={getChartRadarState(props.data, props.rings, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.sharedTooltip).hotspots}>
          {(spot) => (
            <div key={spot.key} data-floating-anchor onMouseEnter={(event) => (props.onPointHover ? props.onPointHover({ anchor: event.currentTarget, label: spot.sharedTooltip.label, items: spot.sharedTooltip.items, data: spot.sharedTooltip }) : props.sharedTooltip && handleTooltipFocus(event))} onMouseLeave={(event) => (props.onPointHover ? props.onPointHover(null) : props.sharedTooltip && handleTooltipLeave(event))} class="group/col absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: spot.left, top: spot.top }}>
              <Show when={props.sharedTooltip && props.showTooltip && !props.onPointHover}>
                <div role="tooltip" data-floating={getTooltipPlacement(props.tooltipPosition, 'center')} data-floating-offset="8" data-floating-flip="any" class={cn('pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-1.5 flex min-w-32 -translate-x-1/2 flex-col gap-1 rounded-kd-lg border border-border-default bg-background-default p-2 text-xs shadow-md opacity-0 transition-[opacity,visibility] motion-reduce:transition-none duration-150 data-[reference-hidden=true]:invisible group-hover/col:visible group-hover/col:opacity-100', props.tooltipClassName)}>
                  <span class="font-semibold text-foreground-default">{spot.sharedTooltip.label}</span>
                  <For each={spot.sharedTooltip.items}>{(item) => <div key={item.key} class="flex items-center justify-between gap-3"><span class="flex items-center gap-1.5 text-foreground-muted"><span class={cn('h-2 w-2 shrink-0 rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="font-medium text-foreground-default">{item.displayValue}</span></div>}</For>
                </div>
              </Show>
              <Tooltip focusable={false} text={spot.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip && !props.onPointHover ? undefined : false} contentClassName={props.tooltipClassName}>
                <span class="block h-5 w-5 rounded-full" />
              </Tooltip>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
