import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface ListItemTitleProps {
  className?: string;
  children?: any;
}

export default function ListItemTitle(props: ListItemTitleProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <span
      data-kd
      class={cn('kd:min-w-0 kd:truncate kd:font-medium kd:text-foreground-default', props.className)}
    >
      {props.children}
    </span>
  );
}
