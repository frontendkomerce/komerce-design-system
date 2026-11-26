import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableHeaderProps {
  sticky?: boolean;
  className?: string;
  children?: any;
}

export default function TableHeader(props: TableHeaderProps) {
  useDefaultProps({
    sticky: false,
    className: '',
  });

  return (
    <thead data-kd
      class={cn(
        'kd:bg-background-muted',
        props.sticky && 'kd:sticky kd:top-0 kd:z-10',
        props.className
      )}
    >
      {props.children}
    </thead>
  );
}
