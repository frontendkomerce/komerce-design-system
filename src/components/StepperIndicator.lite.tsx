import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface StepperIndicatorProps {
  index?: number;
  status?: 'completed' | 'active' | 'upcoming';
  icon?: any;
  className?: string;
}

export default function StepperIndicator(props: StepperIndicatorProps) {
  useDefaultProps({
    index: 0,
    status: 'upcoming',
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:h-8 kd:w-8 kd:shrink-0 kd:flex-row kd:items-center kd:justify-center kd:rounded-full kd:font-body kd:text-xs kd:font-semibold kd:leading-4',
        props.status === 'completed' && 'kd:bg-success-subtle kd:text-success-foreground',
        props.status === 'active' && 'kd:bg-primary-default kd:text-kd-primary-foreground',
        (props.status === 'upcoming' || !props.status) &&
          'kd:bg-background-muted kd:text-foreground-muted',
        props.className
      )}
    >
      {props.icon}
      <Show when={!props.icon && props.status === 'completed'}>
        <svg
          class="kd:w-4 kd:h-4"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M13.3334 4L6.00008 11.3333L2.66675 8"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </Show>
      <Show when={!props.icon && props.status !== 'completed'}>
        <span class="kd:text-center">{(props.index !== undefined && props.index !== null ? props.index : 0) + 1}</span>
      </Show>
    </div>
  );
}
