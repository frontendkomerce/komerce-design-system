import { useDefaultProps } from '@builder.io/mitosis';
import { cn, resolveSeriesColor } from './utils';

export interface ChartLegendItemProps {
  color?: string;
  colorClass?: string;
  interactive?: boolean;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function ChartLegendItem(props: ChartLegendItemProps) {
  useDefaultProps({
    color: '',
    colorClass: 'kd:bg-chart-series-1',
    interactive: false,
    active: true,
    disabled: false,
    className: '',
  });

  return (
    <div data-kd
      role={props.interactive ? 'button' : undefined}
      tabIndex={props.interactive && !props.disabled ? 0 : undefined}
      aria-pressed={props.interactive ? props.active : undefined}
      aria-disabled={props.interactive && props.disabled ? true : undefined}
      onClick={() => props.interactive && !props.disabled && props.onClick && props.onClick()}
      onKeyDown={(event) => props.interactive && !props.disabled && (event.key === 'Enter' || event.key === ' ') && props.onClick && props.onClick()}
      class={cn(
        'kd:flex kd:flex-row kd:items-center kd:justify-start kd:gap-2',
        props.interactive && 'kd:rounded-kd-md kd:px-1.5 kd:py-0.5 kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
        props.interactive && (props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer kd:hover:bg-background-muted kd:active:scale-[0.98]'),
        !props.active && 'kd:opacity-50',
        props.className
      )}
    >
      <span
        class={cn('kd:h-3 kd:w-3 kd:shrink-0 kd:rounded-full kd:transition-all kd:motion-reduce:transition-none kd:duration-200', resolveSeriesColor(props.color || props.colorClass, 0).bgClass, !props.active && 'kd:scale-90 kd:opacity-40')}
        style={resolveSeriesColor(props.color || props.colorClass, 0).bgStyle ? { backgroundColor: resolveSeriesColor(props.color || props.colorClass, 0).bgStyle } : undefined}
      />
      <span class={cn('kd:text-xs kd:font-semibold kd:text-foreground-default kd:transition-colors kd:motion-reduce:transition-none kd:duration-200', !props.active && 'kd:font-normal kd:text-foreground-muted')}>{props.children}</span>
    </div>
  );
}
