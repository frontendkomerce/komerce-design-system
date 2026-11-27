import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface ListProps {
  ordered?: boolean;
  gap?: 'none' | 'sm' | 'md' | 'lg';
  divided?: boolean;
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function List(props: ListProps) {
  useDefaultProps({
    ordered: false,
    gap: 'sm',
    divided: false,
    ariaLabel: '',
    className: '',
  });

  return (
    <div
      data-kd
      role="list"
      data-kd-list={props.ordered ? 'ordered' : 'unordered'}
      aria-label={props.ariaLabel || undefined}
      class={cn(
        'kd:flex kd:w-full kd:flex-col',
        cva(
          props.gap,
          {
            none: 'kd:gap-0',
            sm: 'kd:gap-1.5',
            md: 'kd:gap-2.5',
            lg: 'kd:gap-3.5',
          },
          'sm'
        ),
        props.divided && 'kd:divide-y kd:divide-border-default',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
