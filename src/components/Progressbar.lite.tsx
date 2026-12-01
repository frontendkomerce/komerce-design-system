import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getProgressState } from './utils';

export interface ProgressbarProps {
  value?: number;
  label?: string | ((percentage: number) => string);
  showLabel?: boolean;
  showPercentage?: boolean;
  trackClassName?: string;
  indicatorClassName?: string;
  className?: string;
}

export default function Progressbar(props: ProgressbarProps) {
  useDefaultProps({
    value: 0, label: 'Progress', showLabel: false, showPercentage: true, trackClassName: '', indicatorClassName: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-2', props.className)}>
      <Show when={props.showLabel}>
        <div class="kd:flex kd:items-center kd:justify-between kd:text-xs kd:text-foreground-muted">
          <span>{getProgressState(props.value, props.label).resolvedLabel}</span>
          <Show when={props.showPercentage}>
            <span>{getProgressState(props.value, props.label).percentage}%</span>
          </Show>
        </div>
      </Show>
      <div
        role="progressbar"
        aria-valuenow={getProgressState(props.value, props.label).percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={getProgressState(props.value, props.label).resolvedLabel}
        class={cn('kd:h-2 kd:w-full kd:overflow-hidden kd:rounded-full kd:bg-background-muted', props.trackClassName)}
      >
        <div
          class={cn('kd:h-2 kd:rounded-full kd:bg-primary-default kd:transition-[width] kd:motion-reduce:transition-none', props.indicatorClassName)}
          style={getProgressState(props.value, props.label).barStyle}
        />
      </div>
    </div>
  );
}
