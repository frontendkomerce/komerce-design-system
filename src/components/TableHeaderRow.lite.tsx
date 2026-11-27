import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableHeaderRowProps {
  className?: string;
  children?: any;
}

export default function TableHeaderRow(props: TableHeaderRowProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <tr data-kd
      class={cn(
        'kd:border-b kd:border-border-default kd:bg-background-muted',
        props.className,
      )}
    >
      {props.children}
    </tr>
  );
}
