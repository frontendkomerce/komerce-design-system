import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartFunnelState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';
import type { ChartDataPoint } from './Chart.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartFunnelProps {
  data?: ChartDataPoint[];
  showDataLabels?: boolean;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
  tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string;
  formatValue?: (value: number) => string;
  ariaLabel?: string;
  className?: string;
}

export default function ChartFunnel(props: ChartFunnelProps) {
  useDefaultProps({
    data: [],
    showDataLabels: true,
    showTooltip: true,
    tooltipPosition: 'top',
    tooltipClassName: '',
    ariaLabel: 'Funnel chart',
    className: '',
  });

  return (
    <div data-kd
      role="figure"
      aria-label={props.ariaLabel}
      class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}
    >
      <ChartDataTable caption={props.ariaLabel} data={props.data} />
      <For each={getChartFunnelState(props.data, props.formatTooltip, props.formatValue).steps}>
        {(step) => (
          <div key={step.key} class="kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-3">
            <span class="kd:w-16 kd:shrink-0 kd:truncate kd:text-right kd:text-xs kd:font-medium kd:text-foreground-muted">
              {step.label}
            </span>
            <div class="kd:flex kd:flex-1 kd:flex-row kd:items-center kd:justify-start kd:gap-2.5">
              <div style={{ width: step.width }}>
                <Tooltip focusable={false} text={step.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="kd:w-full">
                  <div class={cn('kd:h-7 kd:w-full kd:rounded-kd-sm kd:transition-all kd:motion-reduce:transition-none kd:duration-150', step.colorClass)} />
                </Tooltip>
              </div>
              <Show when={props.showDataLabels}>
                <span class="kd:shrink-0 kd:text-xs kd:font-semibold kd:text-foreground-default">
                  {step.displayValue}
                </span>
              </Show>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}
