import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, formatChartValue, getChartWaterfallState, sliceChartWindow, isChartZoomed, handleChartBrushStart, handleChartBrushMove, handleChartBrushEnd, handleChartBrushCancel, bindControllerProps, type ChartTooltipContext, type ChartPointHoverEvent, type ChartZoomRange } from './utils';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartWaterfallPoint { label: string; value: number; isTotal?: boolean; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartWaterfallProps {
  data?: ChartWaterfallPoint[]; yTicks?: number[]; maxValue?: number; zoomRange?: ChartZoomRange; zoomable?: boolean; resetZoomLabel?: string;
  showGridLines?: boolean; showDataLabels?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void; onZoomRangeChange?: (range: ChartZoomRange | undefined) => void;
  ariaLabel?: string; className?: string;
}

export default function ChartWaterfall(props: ChartWaterfallProps) {
  useDefaultProps({
    data: [], yTicks: [], maxValue: 0, zoomRange: undefined, zoomable: false, resetZoomLabel: 'Reset Zoom', showGridLines: true,
    showDataLabels: false, ariaLabel: 'Waterfall chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <div class="kd:flex kd:w-full kd:flex-row kd:items-end kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="kd:flex kd:h-40 kd:w-7 kd:flex-col kd:items-end kd:justify-between">
            <For each={props.yTicks}>{(tick: number) => <span key={tick} class="kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{formatChartValue(tick, props.formatValue)}</span>}</For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} />
        <div
          role="img"
          aria-label={props.ariaLabel}
          class={cn('kd:relative kd:flex kd:h-40 kd:flex-1 kd:flex-row kd:items-end kd:justify-between kd:gap-2 kd:px-2', props.zoomable && 'kd:cursor-crosshair kd:select-none')}
          onMouseDown={(event) => handleChartBrushStart(event, props.zoomable)}
          onMouseMove={(event) => handleChartBrushMove(event, props.zoomable)}
          onMouseUp={(event) => handleChartBrushEnd(event, props.zoomable, (props.data || []).length, props.zoomRange, props.onZoomRangeChange)}
          onMouseLeave={(event) => handleChartBrushCancel(event)}
        >
          <Show when={props.showGridLines}>
            <div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:justify-between">
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-default" />
            </div>
          </Show>
          <div data-chart-brush="true" class="kd:pointer-events-none kd:absolute kd:inset-y-0 kd:z-20 kd:border-x kd:border-primary-default kd:bg-primary-subtle kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-75" style={{ left: '0%', width: '0%' }} />
          <Show when={isChartZoomed(props.zoomRange, (props.data || []).length)}>
            <button type="button" class="kd:absolute kd:right-2 kd:top-2 kd:z-40 kd:inline-flex kd:cursor-pointer kd:items-center kd:gap-1 kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-semibold kd:text-foreground-default kd:shadow-xs kd:transition-all kd:motion-reduce:transition-none kd:hover:bg-background-muted kd:active:scale-[0.97]" onMouseDown={(event) => event.stopPropagation()} onClick={() => props.onZoomRangeChange && props.onZoomRangeChange(undefined)}>{props.resetZoomLabel}</button>
          </Show>
          <For each={getChartWaterfallState(sliceChartWindow(props.data, props.zoomRange), props.maxValue, props.formatTooltip, props.formatValue).bars}>
            {(bar) => (
              <div key={bar.key} class="kd:relative kd:h-full kd:flex-1">
                <div
                  data-floating-anchor
                  onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: bar.tooltipText, label: bar.label, data: bar })}
                  onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
                  class={cn('kd:absolute kd:inset-x-1 kd:rounded-kd-xs kd:transition-all kd:motion-reduce:transition-none kd:duration-150', bar.colorClass)}
                  style={{ bottom: bar.bottom, height: bar.height }}
                >
                  <Show when={props.showDataLabels}>
                    <span class="kd:pointer-events-none kd:absolute kd:bottom-full kd:left-1/2 kd:mb-0.5 kd:-translate-x-1/2 kd:text-xs kd:font-medium kd:whitespace-nowrap kd:text-foreground-default">{bar.displayValue}</span>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
      <div class="kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}><div class="kd:h-px kd:w-7" /></Show>
        <div class="kd:flex kd:flex-1 kd:flex-row kd:items-start kd:justify-between kd:px-2">
          <For each={sliceChartWindow(props.data, props.zoomRange)}>{(item: ChartWaterfallPoint) => <span key={item.label} class="kd:flex-1 kd:text-center kd:text-xs kd:font-normal kd:text-foreground-muted">{item.label}</span>}</For>
        </div>
      </div>
    </div>
  );
}
