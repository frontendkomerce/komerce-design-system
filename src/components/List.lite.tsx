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
      role="list"
      data-kd-list={props.ordered ? 'ordered' : 'unordered'}
      aria-label={props.ariaLabel || undefined}
      class={cn(
        'flex w-full flex-col',
        cva(
          props.gap,
          {
            none: 'gap-0',
            sm: 'gap-1.5',
            md: 'gap-2.5',
            lg: 'gap-3.5',
          },
          'sm'
        ),
        props.divided && 'divide-y divide-border-default',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
