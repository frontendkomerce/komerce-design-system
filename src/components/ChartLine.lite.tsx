import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, formatChartValue, resolveChartYScale, getChartLineState, getChartLineAxisPoints, isChartZoomed, handleChartBrushStart, handleChartBrushMove, handleChartBrushEnd, handleChartBrushCancel, handleTooltipFocus, handleTooltipLeave, getTooltipPlacement, bindControllerProps, type ChartTooltipContext, type ChartPointHoverEvent, type ChartZoomRange } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartLineProps {
  data?: ChartPoint[]; yTicks?: number[]; maxValue?: number; zoomRange?: ChartZoomRange; zoomable?: boolean; resetZoomLabel?: string; area?: boolean; areaGradient?: boolean; smooth?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; mutedSeries?: number[]; sharedTooltip?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showGridLines?: boolean; showDataLabels?: boolean; showAxisLabels?: boolean; showDots?: boolean;
  showTooltip?: boolean; tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string; formatYTick?: (value: number) => string; onPointHover?: (event: ChartPointHoverEvent | null) => void;
  onZoomRangeChange?: (range: ChartZoomRange | undefined) => void; strokeClass?: string; fillClass?: string; chartClassName?: string; ariaLabel?: string; className?: string;
}

export default function ChartLine(props: ChartLineProps) {
  useDefaultProps({
    data: [], yTicks: undefined, maxValue: 0, zoomRange: undefined, zoomable: false, resetZoomLabel: 'Reset Zoom', area: false, areaGradient: false, smooth: false,
    seriesNames: undefined, seriesColors: undefined, mutedSeries: undefined, sharedTooltip: false, hideZeroDataLabels: false, dataLabelBadge: false,
    showGridLines: true, showDataLabels: false, showAxisLabels: true, showDots: true, showTooltip: true,
    tooltipPosition: 'top', tooltipClassName: '', strokeClass: 'stroke-chart-series-1', fillClass: 'fill-chart-series-1',
    chartClassName: 'h-40', ariaLabel: 'Line chart', className: '',
  });

  return (
    <div class={cn('flex w-full flex-row items-start justify-start gap-4', props.className)}>
      <Show when={resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).yTicks.length > 0}>
        <div class={cn('flex w-auto min-w-12 shrink-0 flex-col items-end justify-between pr-2', props.chartClassName)}><For each={resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).yTicks}>{(tick: number) => <span key={tick} class="-translate-y-1/2 whitespace-nowrap text-right text-xs font-normal text-foreground-muted">{formatChartValue(tick, props.formatYTick || props.formatValue)}</span>}</For></div>
      </Show>
      <div class="flex min-w-0 flex-1 flex-col gap-3 pr-5">
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div class={cn('relative w-full', props.zoomable && 'cursor-crosshair select-none', props.chartClassName)} role="img" aria-label={props.ariaLabel} onMouseDown={(event) => handleChartBrushStart(event, props.zoomable)} onMouseMove={(event) => handleChartBrushMove(event, props.zoomable)} onMouseUp={(event) => handleChartBrushEnd(event, props.zoomable, (props.data || []).length, props.zoomRange, props.onZoomRangeChange)} onMouseLeave={(event) => handleChartBrushCancel(event)}>
          <Show when={props.showGridLines}><div class="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true"><div class="border-t border-border-subtle" /><div class="border-t border-border-subtle" /><div class="border-t border-border-subtle" /><div class="border-t border-border-subtle" /><div class="border-t border-border-default" /></div></Show>
          <div data-chart-brush="true" class="pointer-events-none absolute inset-y-0 z-20 border-x border-primary-default bg-primary-subtle opacity-0 transition-opacity motion-reduce:transition-none duration-75" style={{ left: '0%', width: '0%' }} />
          <Show when={isChartZoomed(props.zoomRange, (props.data || []).length)}><button type="button" class="absolute right-2 top-2 z-40 inline-flex cursor-pointer items-center gap-1 rounded-kd-md border border-border-default bg-background-default px-2.5 py-1 text-xs font-semibold text-foreground-default shadow-xs transition-all motion-reduce:transition-none hover:bg-background-muted active:scale-[0.97]" onMouseDown={(event) => event.stopPropagation()} onClick={() => props.onZoomRangeChange && props.onZoomRangeChange(undefined)}>{props.resetZoomLabel}</button></Show>
          <svg class="absolute inset-0 h-full w-full overflow-hidden" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).lines}>
              {(line) => (
                <g key={line.key} class={cn('transition-opacity motion-reduce:transition-none duration-500 ease-out', line.muted ? 'pointer-events-none opacity-0' : 'opacity-100')}>
                  <Show when={props.area && props.areaGradient}><defs><linearGradient id={line.gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" class={line.textClass} style={line.fillStyle ? { stopColor: line.fillStyle } : undefined} stop-color="currentColor" stop-opacity="0.42" /><stop offset="100%" class={line.textClass} style={line.fillStyle ? { stopColor: line.fillStyle } : undefined} stop-color="currentColor" stop-opacity="0.02" /></linearGradient></defs></Show>
                  <Show when={props.area && !props.smooth}><polygon class={cn('transition-all motion-reduce:transition-none duration-500 ease-out', !props.areaGradient && line.fillClass, !props.areaGradient && 'opacity-25')} style={props.areaGradient ? { fill: `url(#${line.gradientId})` } : line.fillStyle ? { fill: line.fillStyle } : undefined} points={line.areaPoints} /></Show>
                  <Show when={props.area && props.smooth}><path class={cn('transition-all motion-reduce:transition-none duration-500 ease-out', !props.areaGradient && line.fillClass, !props.areaGradient && 'opacity-25')} style={{ fill: props.areaGradient ? `url(#${line.gradientId})` : line.fillStyle, d: `path('${line.areaPath}')` }} d={line.areaPath} /></Show>
                  <Show when={!props.smooth}><polyline class={cn('transition-all motion-reduce:transition-none duration-500 ease-out', line.strokeClass)} style={line.strokeStyle ? { stroke: line.strokeStyle } : undefined} points={line.linePoints} fill="none" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" /></Show>
                  <Show when={props.smooth}><path class={cn('transition-all motion-reduce:transition-none duration-500 ease-out', line.strokeClass)} style={{ stroke: line.strokeStyle, d: `path('${line.linePath}')` }} d={line.linePath} fill="none" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" /></Show>
                </g>
              )}
            </For>
          </svg>
          <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).dots}>
            {(dot) => (
              <div key={dot.key} class={cn('absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-all motion-reduce:transition-none duration-500 ease-out', dot.muted ? 'pointer-events-none scale-75 opacity-0' : 'scale-100 opacity-100')} style={{ left: `${dot.x}%`, top: `${dot.y}%` }}>
                <Show when={props.showDataLabels && dot.showDataLabel}><span class={cn('pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap transition-transform motion-reduce:transition-none duration-200', props.dataLabelBadge ? cn('top-1/2 -translate-y-1/2 rounded border border-white px-1.5 py-0.5 text-xs leading-tight font-semibold text-kd-primary-foreground shadow-xs', dot.colorClass) : 'bottom-full mb-1 text-xs font-medium text-foreground-default')} style={props.dataLabelBadge && dot.bgStyle ? { backgroundColor: dot.bgStyle } : undefined}>{dot.displayValue}</span></Show>
                <Tooltip focusable={false} text={dot.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip && !props.onPointHover ? undefined : false} contentClassName={props.tooltipClassName}>
                  <div class="flex h-5 w-5 items-center justify-center"><Show when={props.showDots && !props.dataLabelBadge}><span class={cn('h-2 w-2 origin-center rounded-full transition-transform motion-reduce:transition-none duration-150 group-hover:scale-150', dot.colorClass)} style={dot.bgStyle ? { backgroundColor: dot.bgStyle } : undefined} /></Show></div>
                </Tooltip>
              </div>
            )}
          </For>
          <Show when={(props.sharedTooltip || props.onPointHover) && props.showTooltip}>
            <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).points}>
              {(point) => (
                <div key={point.key} onMouseEnter={(event) => (props.onPointHover ? props.onPointHover({ anchor: event.currentTarget, label: point.sharedTooltip.label, items: point.sharedTooltip.items, data: point.sharedTooltip }) : handleTooltipFocus(event))} onMouseLeave={(event) => (props.onPointHover ? props.onPointHover(null) : handleTooltipLeave(event))} class={cn('group/col absolute inset-y-0 z-20 flex -translate-x-1/2 flex-col items-center transition-all motion-reduce:transition-none duration-500 ease-out', !point.inWindow && 'pointer-events-none opacity-0')} style={{ left: `${point.x}%`, width: `${point.colWidth}%` }}>
                  <div class="pointer-events-none h-full w-px bg-border-default opacity-0 transition-opacity motion-reduce:transition-none duration-200 group-hover/col:opacity-100" />
                  <div data-floating-anchor class={cn('pointer-events-none absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background-default opacity-0 shadow-xs transition-opacity motion-reduce:transition-none duration-200 ease-out group-hover/col:opacity-100', point.topColorClass)} style={{ top: `${point.minY}%`, backgroundColor: point.topColorStyle }} />
                  <Show when={!props.onPointHover}><div role="tooltip" data-floating={getTooltipPlacement(props.tooltipPosition, 'center')} data-floating-offset="8" data-floating-flip="any" class={cn('pointer-events-none invisible absolute left-1/2 z-50 mb-3 flex min-w-40 -translate-x-1/2 flex-col gap-1 rounded-kd-lg border border-border-default bg-background-default p-2.5 text-xs shadow-md opacity-0 transition-[opacity,visibility] motion-reduce:transition-none duration-150 data-[reference-hidden=true]:invisible group-hover/col:visible group-hover/col:opacity-100', props.tooltipClassName)} style={{ bottom: `${point.tooltipBottom}%` }}>
                    <span class="font-semibold text-foreground-default">{point.sharedTooltip.label}</span>
                    <For each={point.sharedTooltip.items}>{(item) => <div key={item.key} class="flex items-center justify-between gap-4"><span class="flex items-center gap-1.5 whitespace-nowrap text-foreground-muted"><span class={cn('h-2 w-2 shrink-0 rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="whitespace-nowrap font-medium text-foreground-default">{item.displayValue}</span></div>}</For>
                  </div></Show>
                </div>
              )}
            </For>
          </Show>
        </div>
        <Show when={props.showAxisLabels}>
          <div class="relative h-5 w-full">
            <For each={getChartLineAxisPoints(props.data, props.zoomRange)}>{(point) => <span key={point.key} class={cn('absolute top-0 -translate-x-1/2 whitespace-nowrap text-center text-xs text-foreground-default transition-all motion-reduce:transition-none duration-500 ease-out', !point.inWindow && 'pointer-events-none opacity-0')} style={{ left: `${point.x}%` }}>{point.label}</span>}</For>
          </div>
        </Show>
      </div>
    </div>
  );
}
