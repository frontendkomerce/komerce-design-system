import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface ListItemContentProps {
  className?: string;
  children?: any;
}

export default function ListItemContent(props: ListItemContentProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div
      data-kd
      class={cn(
        'kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:items-start kd:justify-center kd:gap-0.5',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
