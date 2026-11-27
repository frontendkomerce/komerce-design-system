import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface StepperProps {
  orientation?: 'horizontal' | 'vertical' | 'responsive' | string;
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function Stepper(props: StepperProps) {
  useDefaultProps({
    orientation: 'horizontal',
    ariaLabel: 'Progress',
    className: '',
  });

  return (
    <nav data-kd
      aria-label={props.ariaLabel}
      class={cn(
        'kd:w-full kd:bg-background-default',
        props.orientation !== 'vertical' && 'kd:overflow-x-auto kd:py-1',
        props.className
      )}
    >
      <ol
        class={cn(
          'kd:flex kd:items-start kd:justify-start',
          props.orientation === 'vertical' && 'kd:w-full kd:flex-col',
          props.orientation === 'horizontal' && 'kd:w-full kd:min-w-max kd:flex-row kd:sm:min-w-full',
          props.orientation === 'responsive' && 'kd:w-full kd:flex-col kd:md:min-w-full kd:md:flex-row'
        )}
      >
        {props.children}
      </ol>
    </nav>
  );
}
