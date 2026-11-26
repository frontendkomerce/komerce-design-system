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
    tooltipPosition: 'top', tooltipClassName: '', strokeClass: 'kd:stroke-chart-series-1', fillClass: 'kd:fill-chart-series-1',
    chartClassName: 'kd:h-40', ariaLabel: 'Line chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-start kd:gap-4', props.className)}>
      <Show when={resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).yTicks.length > 0}>
        <div class={cn('kd:flex kd:w-auto kd:min-w-12 kd:shrink-0 kd:flex-col kd:items-end kd:justify-between kd:pr-2', props.chartClassName)}><For each={resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).yTicks}>{(tick: number) => <span key={tick} class="kd:-translate-y-1/2 kd:whitespace-nowrap kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{formatChartValue(tick, props.formatYTick || props.formatValue)}</span>}</For></div>
      </Show>
      <div class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:gap-3 kd:pr-5">
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div class={cn('kd:relative kd:w-full', props.zoomable && 'kd:cursor-crosshair kd:select-none', props.chartClassName)} role="img" aria-label={props.ariaLabel} onMouseDown={(event) => handleChartBrushStart(event, props.zoomable)} onMouseMove={(event) => handleChartBrushMove(event, props.zoomable)} onMouseUp={(event) => handleChartBrushEnd(event, props.zoomable, (props.data || []).length, props.zoomRange, props.onZoomRangeChange)} onMouseLeave={(event) => handleChartBrushCancel(event)}>
          <Show when={props.showGridLines}><div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:justify-between" aria-hidden="true"><div class="kd:border-t kd:border-border-subtle" /><div class="kd:border-t kd:border-border-subtle" /><div class="kd:border-t kd:border-border-subtle" /><div class="kd:border-t kd:border-border-subtle" /><div class="kd:border-t kd:border-border-default" /></div></Show>
          <div data-chart-brush="true" class="kd:pointer-events-none kd:absolute kd:inset-y-0 kd:z-20 kd:border-x kd:border-primary-default kd:bg-primary-subtle kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-75" style={{ left: '0%', width: '0%' }} />
          <Show when={isChartZoomed(props.zoomRange, (props.data || []).length)}><button type="button" class="kd:absolute kd:right-2 kd:top-2 kd:z-40 kd:inline-flex kd:cursor-pointer kd:items-center kd:gap-1 kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-semibold kd:text-foreground-default kd:shadow-xs kd:transition-all kd:motion-reduce:transition-none kd:hover:bg-background-muted kd:active:scale-[0.97]" onMouseDown={(event) => event.stopPropagation()} onClick={() => props.onZoomRangeChange && props.onZoomRangeChange(undefined)}>{props.resetZoomLabel}</button></Show>
          <svg class="kd:absolute kd:inset-0 kd:h-full kd:w-full kd:overflow-hidden" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).lines}>
              {(line) => (
                <g key={line.key} class={cn('kd:transition-opacity kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', line.muted ? 'kd:pointer-events-none kd:opacity-0' : 'kd:opacity-100')}>
                  <Show when={props.area && props.areaGradient}><defs><linearGradient id={line.gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" class={line.textClass} style={line.fillStyle ? { stopColor: line.fillStyle } : undefined} stop-color="currentColor" stop-opacity="0.42" /><stop offset="100%" class={line.textClass} style={line.fillStyle ? { stopColor: line.fillStyle } : undefined} stop-color="currentColor" stop-opacity="0.02" /></linearGradient></defs></Show>
                  <Show when={props.area && !props.smooth}><polygon class={cn('kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', !props.areaGradient && line.fillClass, !props.areaGradient && 'kd:opacity-25')} style={props.areaGradient ? { fill: `url(#${line.gradientId})` } : line.fillStyle ? { fill: line.fillStyle } : undefined} points={line.areaPoints} /></Show>
                  <Show when={props.area && props.smooth}><path class={cn('kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', !props.areaGradient && line.fillClass, !props.areaGradient && 'kd:opacity-25')} style={{ fill: props.areaGradient ? `url(#${line.gradientId})` : line.fillStyle, d: `path('${line.areaPath}')` }} d={line.areaPath} /></Show>
                  <Show when={!props.smooth}><polyline class={cn('kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', line.strokeClass)} style={line.strokeStyle ? { stroke: line.strokeStyle } : undefined} points={line.linePoints} fill="none" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" /></Show>
                  <Show when={props.smooth}><path class={cn('kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', line.strokeClass)} style={{ stroke: line.strokeStyle, d: `path('${line.linePath}')` }} d={line.linePath} fill="none" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" /></Show>
                </g>
              )}
            </For>
          </svg>
          <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).dots}>
            {(dot) => (
              <div key={dot.key} class={cn('kd:absolute kd:z-10 kd:-translate-x-1/2 kd:-translate-y-1/2 kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', dot.muted ? 'kd:pointer-events-none kd:scale-75 kd:opacity-0' : 'kd:scale-100 kd:opacity-100')} style={{ left: `${dot.x}%`, top: `${dot.y}%` }}>
                <Show when={props.showDataLabels && dot.showDataLabel}><span class={cn('kd:pointer-events-none kd:absolute kd:left-1/2 kd:-translate-x-1/2 kd:whitespace-nowrap kd:transition-transform kd:motion-reduce:transition-none kd:duration-200', props.dataLabelBadge ? cn('kd:top-1/2 kd:-translate-y-1/2 kd:rounded kd:border kd:border-white kd:px-1.5 kd:py-0.5 kd:text-xs kd:leading-tight kd:font-semibold kd:text-kd-primary-foreground kd:shadow-xs', dot.colorClass) : 'kd:bottom-full kd:mb-1 kd:text-xs kd:font-medium kd:text-foreground-default')} style={props.dataLabelBadge && dot.bgStyle ? { backgroundColor: dot.bgStyle } : undefined}>{dot.displayValue}</span></Show>
                <Tooltip focusable={false} text={dot.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip && !props.onPointHover ? undefined : false} contentClassName={props.tooltipClassName}>
                  <div class="kd:flex kd:h-5 kd:w-5 kd:items-center kd:justify-center"><Show when={props.showDots && !props.dataLabelBadge}><span class={cn('kd:h-2 kd:w-2 kd:origin-center kd:rounded-full kd:transition-transform kd:motion-reduce:transition-none kd:duration-150 kd:group-hover:scale-150', dot.colorClass)} style={dot.bgStyle ? { backgroundColor: dot.bgStyle } : undefined} /></Show></div>
                </Tooltip>
              </div>
            )}
          </For>
          <Show when={(props.sharedTooltip || props.onPointHover) && props.showTooltip}>
            <For each={getChartLineState(props.data, props.strokeClass, props.fillClass, resolveChartYScale(props.data, props.yTicks, props.maxValue, props.mutedSeries, props.zoomRange).maxScale, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels, props.mutedSeries, props.zoomRange).points}>
              {(point) => (
                <div key={point.key} onMouseEnter={(event) => (props.onPointHover ? props.onPointHover({ anchor: event.currentTarget, label: point.sharedTooltip.label, items: point.sharedTooltip.items, data: point.sharedTooltip }) : handleTooltipFocus(event))} onMouseLeave={(event) => (props.onPointHover ? props.onPointHover(null) : handleTooltipLeave(event))} class={cn('kd:group/col kd:absolute kd:inset-y-0 kd:z-20 kd:flex kd:-translate-x-1/2 kd:flex-col kd:items-center kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', !point.inWindow && 'kd:pointer-events-none kd:opacity-0')} style={{ left: `${point.x}%`, width: `${point.colWidth}%` }}>
                  <div class="kd:pointer-events-none kd:h-full kd:w-px kd:bg-border-default kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-200 kd:group-hover/col:opacity-100" />
                  <div data-floating-anchor class={cn('kd:pointer-events-none kd:absolute kd:left-1/2 kd:h-3 kd:w-3 kd:-translate-x-1/2 kd:-translate-y-1/2 kd:rounded-full kd:border-2 kd:border-background-default kd:opacity-0 kd:shadow-xs kd:transition-opacity kd:motion-reduce:transition-none kd:duration-200 kd:ease-out kd:group-hover/col:opacity-100', point.topColorClass)} style={{ top: `${point.minY}%`, backgroundColor: point.topColorStyle }} />
                  <Show when={!props.onPointHover}><div role="tooltip" data-floating={getTooltipPlacement(props.tooltipPosition, 'center')} data-floating-offset="8" data-floating-flip="any" class={cn('kd:pointer-events-none kd:invisible kd:absolute kd:left-1/2 kd:z-50 kd:mb-3 kd:flex kd:min-w-40 kd:-translate-x-1/2 kd:flex-col kd:gap-1 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2.5 kd:text-xs kd:shadow-md kd:opacity-0 kd:transition-[opacity,visibility] kd:motion-reduce:transition-none kd:duration-150 kd:data-[reference-hidden=true]:invisible kd:group-hover/col:visible kd:group-hover/col:opacity-100', props.tooltipClassName)} style={{ bottom: `${point.tooltipBottom}%` }}>
                    <span class="kd:font-semibold kd:text-foreground-default">{point.sharedTooltip.label}</span>
                    <For each={point.sharedTooltip.items}>{(item) => <div key={item.key} class="kd:flex kd:items-center kd:justify-between kd:gap-4"><span class="kd:flex kd:items-center kd:gap-1.5 kd:whitespace-nowrap kd:text-foreground-muted"><span class={cn('kd:h-2 kd:w-2 kd:shrink-0 kd:rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="kd:whitespace-nowrap kd:font-medium kd:text-foreground-default">{item.displayValue}</span></div>}</For>
                  </div></Show>
                </div>
              )}
            </For>
          </Show>
        </div>
        <Show when={props.showAxisLabels}>
          <div class="kd:relative kd:h-5 kd:w-full">
            <For each={getChartLineAxisPoints(props.data, props.zoomRange)}>{(point) => <span key={point.key} class={cn('kd:absolute kd:top-0 kd:-translate-x-1/2 kd:whitespace-nowrap kd:text-center kd:text-xs kd:text-foreground-default kd:transition-all kd:motion-reduce:transition-none kd:duration-500 kd:ease-out', !point.inWindow && 'kd:pointer-events-none kd:opacity-0')} style={{ left: `${point.x}%` }}>{point.label}</span>}</For>
          </div>
        </Show>
      </div>
    </div>
  );
}
