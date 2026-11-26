import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface ListItemDescriptionProps {
  className?: string;
  children?: any;
}

export default function ListItemDescription(props: ListItemDescriptionProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <span
      data-kd
      class={cn('kd:w-full kd:break-words kd:text-xs kd:font-normal kd:text-foreground-muted', props.className)}
    >
      {props.children}
    </span>
  );
}
