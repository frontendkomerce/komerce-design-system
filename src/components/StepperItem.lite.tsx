import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';
import StepperIndicator from './StepperIndicator.lite';
import StepperConnector from './StepperConnector.lite';

export interface StepperItemProps {
  index?: number;
  status?: 'completed' | 'active' | 'upcoming';
  orientation?: 'horizontal' | 'vertical' | 'responsive' | string;
  isLast?: boolean;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function StepperItem(props: StepperItemProps) {
  useDefaultProps({
    index: 0,
    status: 'upcoming',
    orientation: 'horizontal',
    isLast: false,
    className: '',
  });

  return (
    <li data-kd
      aria-current={props.status === 'active' ? 'step' : undefined}
      class={cn(
        props.orientation === 'vertical' && 'kd:flex kd:w-full kd:flex-col kd:items-start',
        props.orientation === 'horizontal' &&
          'kd:relative kd:flex kd:flex-1 kd:flex-col kd:items-center kd:min-w-[4.5rem] kd:sm:min-w-0 kd:shrink-0 kd:sm:shrink',
        props.orientation === 'responsive' &&
          'kd:relative kd:flex kd:w-full kd:flex-col kd:items-start kd:md:flex-1 kd:md:items-center kd:md:min-w-0 kd:md:shrink',
        props.className
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => props.onClick && props.onClick()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && props.onClick && props.onClick()}
        class={cn(
          'kd:relative kd:z-10 kd:flex kd:cursor-pointer kd:items-center kd:gap-2 kd:rounded-kd-md kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
          props.orientation === 'vertical' && 'kd:flex-row',
          props.orientation === 'horizontal' && 'kd:flex-col',
          props.orientation === 'responsive' && 'kd:flex-row kd:md:flex-col'
        )}
      >
        <StepperIndicator index={props.index} status={props.status} />
        <Show when={props.children}>
          <span
            class={cn(
              'kd:font-body kd:text-sm kd:font-medium kd:leading-5 kd:px-1',
              props.orientation === 'vertical' && 'kd:text-left',
              props.orientation === 'horizontal' && 'kd:text-center kd:whitespace-nowrap',
              props.orientation === 'responsive' && 'kd:text-left kd:md:text-center kd:whitespace-nowrap',
              props.status === 'upcoming' ? 'kd:text-foreground-muted' : 'kd:text-foreground-default'
            )}
          >
            {props.children}
          </span>
        </Show>
      </div>
      <StepperConnector
        status={props.status}
        orientation={props.orientation}
        isLast={props.isLast}
      />
    </li>
  );
}
