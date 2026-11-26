import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface ListItemTrailingProps {
  className?: string;
  children?: any;
}

export default function ListItemTrailing(props: ListItemTrailingProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <span
      data-kd
      class={cn(
        'kd:ml-auto kd:inline-flex kd:shrink-0 kd:flex-row kd:items-center kd:gap-2 kd:font-semibold kd:text-foreground-default',
        props.className
      )}
    >
      {props.children}
    </span>
  );
}
