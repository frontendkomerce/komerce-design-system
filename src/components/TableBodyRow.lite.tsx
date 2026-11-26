import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableBodyRowProps {
  selected?: boolean;
  expanded?: boolean;
  ariaRowIndex?: number;
  className?: string;
  children?: any;
  onClick?: (event: unknown) => void;
}

export default function TableBodyRow(props: TableBodyRowProps) {
  useDefaultProps({
    selected: false,
    className: '',
  });

  return (
    <tr
      aria-selected={props.selected}
      data-expanded={props.expanded !== undefined ? (props.expanded ? 'true' : 'false') : undefined}
      aria-rowindex={props.ariaRowIndex}
      onClick={(event) => props.onClick?.(event)}
      class={cn(
        'border-b border-border-default transition-colors motion-reduce:transition-none hover:bg-background-subtle',
        props.selected ? 'bg-primary-subtle' : 'bg-background-default',
        props.onClick && 'cursor-pointer',
        props.className
      )}
    >
      {props.children}
    </tr>
  );
}
