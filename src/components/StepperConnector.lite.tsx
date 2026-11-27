import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface StepperConnectorProps {
  status?: 'completed' | 'active' | 'upcoming';
  orientation?: 'horizontal' | 'vertical' | 'responsive' | string;
  isLast?: boolean;
  className?: string;
}

export default function StepperConnector(props: StepperConnectorProps) {
  useDefaultProps({
    status: 'upcoming',
    orientation: 'horizontal',
    isLast: false,
    className: '',
  });

  return (
    <Show when={!props.isLast}>
      <Show when={props.orientation !== 'vertical'}>
        <div data-kd
          aria-hidden="true"
          class={cn(
            'kd:absolute kd:top-4 kd:left-1/2 kd:-translate-y-1/2 kd:w-full kd:h-0.5',
            props.orientation === 'responsive' && 'kd:hidden kd:md:block',
            props.className
          )}
        >
          <div
            class={cn(
              'kd:h-full kd:w-full',
              props.status === 'completed' ? 'kd:bg-success-foreground' : 'kd:bg-border-default'
            )}
          />
        </div>
      </Show>
      <Show when={props.orientation !== 'horizontal'}>
        <div data-kd
          aria-hidden="true"
          class={cn(
            'kd:h-8 kd:w-8 kd:flex-row kd:items-center kd:justify-center',
            props.orientation === 'vertical' ? 'kd:flex' : 'kd:flex kd:md:hidden',
            props.className
          )}
        >
          <div
            class={cn(
              'kd:h-8 kd:w-0.5',
              props.status === 'completed' ? 'kd:bg-success-foreground' : 'kd:bg-border-default'
            )}
          />
        </div>
      </Show>
    </Show>
  );
}
