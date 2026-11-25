import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableBodyRowProps {
  selected?: boolean;
  className?: string;
  children?: any;
}

export default function TableBodyRow(props: TableBodyRowProps) {
  useDefaultProps({
    selected: false,
    className: '',
  });

  return (
    <tr data-kd
      aria-selected={props.selected}
      class={cn(
        'kd:border-b kd:border-border-default kd:transition-colors kd:motion-reduce:transition-none kd:hover:bg-background-subtle',
        props.selected ? 'kd:bg-primary-subtle' : 'kd:bg-background-default',
        props.className,
      )}
    >
      {props.children}
    </tr>
  );
}
