import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableBodyRowProps {
  selected?: boolean;
  expanded?: boolean;
  disabled?: boolean;
  ariaRowIndex?: number;
  className?: string;
  children?: any;
  onClick?: (event: unknown) => void;
}

export default function TableBodyRow(props: TableBodyRowProps) {
  useDefaultProps({
    selected: false,
    disabled: false,
    className: '',
  });

  return (
    <tr data-kd
      aria-selected={props.selected}
      aria-disabled={props.disabled ? 'true' : undefined}
      data-expanded={props.expanded !== undefined ? (props.expanded ? 'true' : 'false') : undefined}
      aria-rowindex={props.ariaRowIndex}
      onClick={(event) => !props.disabled && props.onClick && props.onClick(event)}
      class={cn(
        'kd:border-b kd:border-border-default kd:transition-colors kd:motion-reduce:transition-none kd:hover:bg-background-subtle',
        props.selected ? 'kd:bg-primary-subtle' : 'kd:bg-background-default',
        props.onClick && !props.disabled && 'kd:cursor-pointer',
        props.disabled && 'kd:opacity-50 kd:cursor-not-allowed',
        props.className
      )}
    >
      {props.children}
    </tr>
  );
}
