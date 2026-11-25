import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartWaterfallState, sliceChartWindow, type ChartTooltipContext, type ChartZoomRange } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartWaterfallPoint { label: string; value: number; isTotal?: boolean; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartWaterfallProps {
  data?: ChartWaterfallPoint[]; yTicks?: number[]; maxValue?: number; zoomRange?: ChartZoomRange;
  showGridLines?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  ariaLabel?: string; className?: string;
}

export default function ChartWaterfall(props: ChartWaterfallProps) {
  useDefaultProps({
    data: [], yTicks: [], maxValue: 0, zoomRange: undefined, showGridLines: true,
    showDataLabels: false, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '', ariaLabel: 'Waterfall chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <div class="kd:flex kd:w-full kd:flex-row kd:items-end kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="kd:flex kd:h-40 kd:w-7 kd:flex-col kd:items-end kd:justify-between">
            <For each={props.yTicks}>{(tick: number) => <span key={tick} class="kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{tick}</span>}</For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} />
        <div role="img" aria-label={props.ariaLabel} class="kd:relative kd:flex kd:h-40 kd:flex-1 kd:flex-row kd:items-end kd:justify-between kd:gap-2 kd:px-2">
          <Show when={props.showGridLines}>
            <div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:justify-between">
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" />
              <div class="kd:h-px kd:w-full kd:bg-border-default" />
            </div>
          </Show>
          <For each={getChartWaterfallState(sliceChartWindow(props.data, props.zoomRange), props.maxValue, props.formatTooltip, props.formatValue).bars}>
            {(bar) => (
              <div key={bar.key} class="kd:relative kd:h-full kd:flex-1">
                <div class="kd:absolute kd:inset-x-1" style={{ bottom: bar.bottom, height: bar.height }}>
                  <Show when={props.showDataLabels}>
                    <span class="kd:pointer-events-none kd:absolute kd:bottom-full kd:left-1/2 kd:mb-0.5 kd:-translate-x-1/2 kd:text-xs kd:font-medium kd:whitespace-nowrap kd:text-foreground-default">{bar.displayValue}</span>
                  </Show>
                  <Tooltip focusable={false} text={bar.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="kd:h-full kd:w-full">
                    <div class={cn('kd:h-full kd:w-full kd:rounded-kd-xs kd:transition-all kd:motion-reduce:transition-none kd:duration-150', bar.colorClass)} />
                  </Tooltip>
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
