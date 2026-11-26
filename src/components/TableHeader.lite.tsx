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
    <thead
      class={cn(
        'bg-background-muted',
        props.sticky && 'sticky top-0 z-10',
        props.className
      )}
    >
      {props.children}
    </thead>
  );
}
