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
    colorClass: 'bg-chart-series-1',
    interactive: false,
    active: true,
    disabled: false,
    className: '',
  });

  return (
    <div
      role={props.interactive ? 'button' : undefined}
      tabIndex={props.interactive && !props.disabled ? 0 : undefined}
      aria-pressed={props.interactive ? props.active : undefined}
      aria-disabled={props.interactive && props.disabled ? true : undefined}
      onClick={() => props.interactive && !props.disabled && props.onClick && props.onClick()}
      onKeyDown={(event) => props.interactive && !props.disabled && (event.key === 'Enter' || event.key === ' ') && props.onClick && props.onClick()}
      class={cn(
        'flex flex-row items-center justify-start gap-2',
        props.interactive && 'rounded-kd-md px-1.5 py-0.5 select-none transition-all motion-reduce:transition-none duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary',
        props.interactive && (props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-background-muted active:scale-[0.98]'),
        !props.active && 'opacity-50',
        props.className
      )}
    >
      <span
        class={cn('h-3 w-3 shrink-0 rounded-full transition-all motion-reduce:transition-none duration-200', resolveSeriesColor(props.color || props.colorClass, 0).bgClass, !props.active && 'scale-90 opacity-40')}
        style={resolveSeriesColor(props.color || props.colorClass, 0).bgStyle ? { backgroundColor: resolveSeriesColor(props.color || props.colorClass, 0).bgStyle } : undefined}
      />
      <span class={cn('text-xs font-semibold text-foreground-default transition-colors motion-reduce:transition-none duration-200', !props.active && 'font-normal text-foreground-muted')}>{props.children}</span>
    </div>
  );
}
