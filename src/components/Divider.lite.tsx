import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export default function Divider(props: DividerProps) {
  useDefaultProps({
    orientation: 'horizontal',
    className: '',
  });

  return (
    <div data-kd
      role="separator"
      aria-orientation={props.orientation}
      class={cn(
        'kd:shrink-0 kd:bg-border-default',
        cva(
          props.orientation,
          {
            horizontal: 'kd:h-px kd:w-full',
            vertical: 'kd:h-full kd:min-h-6 kd:w-px kd:self-stretch',
          },
          'horizontal'
        ),
        props.className
      )}
    />
  );
}
