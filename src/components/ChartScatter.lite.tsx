import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, formatChartValue, getChartScatterState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartScatterPoint { label?: string; x: number; y: number; series?: number; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartScatterProps {
  data?: ChartScatterPoint[]; yTicks?: number[]; xTicks?: number[]; maxX?: number; maxY?: number;
  seriesNames?: string[]; seriesColors?: string[]; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showGridLines?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  ariaLabel?: string; className?: string;
}

export default function ChartScatter(props: ChartScatterProps) {
  useDefaultProps({
    data: [], yTicks: [], xTicks: [], maxX: 100, maxY: 100,
    seriesNames: undefined, seriesColors: undefined, hideZeroDataLabels: false, dataLabelBadge: false,
    showGridLines: true, showDataLabels: false, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '', ariaLabel: 'Scatter chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <div class="kd:flex kd:w-full kd:flex-row kd:items-end kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="kd:flex kd:h-40 kd:w-auto kd:min-w-7 kd:flex-col kd:items-end kd:justify-between">
            <For each={props.yTicks}>{(tick: number) => <span key={tick} class="kd:whitespace-nowrap kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{formatChartValue(tick, props.formatValue)}</span>}</For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div role="img" aria-label={props.ariaLabel} class="kd:relative kd:flex kd:h-40 kd:flex-1 kd:flex-col kd:items-start kd:justify-start">
          <Show when={props.showGridLines}>
            <div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:justify-between">
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-default" />
            </div>
          </Show>
          <For each={getChartScatterState(props.data, props.maxX, props.maxY, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).points}>
            {(pt) => (
              <div key={pt.key} class="kd:absolute kd:z-10 kd:-translate-x-1/2 kd:-translate-y-1/2" style={{ left: pt.left, top: pt.top }}>
                <Show when={props.showDataLabels && pt.showDataLabel}>
                  <span class={cn('kd:pointer-events-none kd:absolute kd:bottom-full kd:left-1/2 kd:mb-0.5 kd:-translate-x-1/2 kd:whitespace-nowrap kd:text-xs kd:font-medium', props.dataLabelBadge ? cn('kd:rounded-full kd:px-1.5 kd:py-0.5 kd:text-kd-primary-foreground kd:shadow-xs', pt.colorClass) : 'kd:text-foreground-muted')} style={props.dataLabelBadge && pt.colorStyle ? { backgroundColor: pt.colorStyle } : undefined}>{pt.label}</span>
                </Show>
                <Tooltip focusable={false} text={pt.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName}>
                  <span class="kd:flex kd:h-5 kd:w-5 kd:items-center kd:justify-center">
                    <span class={cn('kd:block kd:h-2 kd:w-2 kd:rounded-full kd:transition-transform kd:motion-reduce:transition-none kd:duration-150 kd:group-hover:scale-150', pt.colorClass)} style={pt.colorStyle ? { backgroundColor: pt.colorStyle } : undefined} />
                  </span>
                </Tooltip>
              </div>
            )}
          </For>
        </div>
      </div>
      <Show when={props.xTicks && props.xTicks.length > 0}>
        <div class="kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-start kd:gap-2">
          <Show when={props.yTicks && props.yTicks.length > 0}><div class="kd:h-px kd:w-7" /></Show>
          <div class="kd:flex kd:flex-1 kd:flex-row kd:items-start kd:justify-between">
            <For each={props.xTicks}>{(xTick: number) => <span key={xTick} class="kd:text-xs kd:font-normal kd:text-foreground-muted">{formatChartValue(xTick, props.formatValue)}</span>}</For>
          </div>
        </div>
      </Show>
    </div>
  );
}
