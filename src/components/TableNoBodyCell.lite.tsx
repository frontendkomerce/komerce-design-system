import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableNoBodyCellProps {
  no?: number;
  className?: string;
}

export default function TableNoBodyCell(props: TableNoBodyCellProps) {
  useDefaultProps({
    no: 1,
    className: '',
  });

  return (
    <td data-kd
      class={cn(
        'kd:w-12 kd:whitespace-nowrap kd:border-t kd:border-border-default kd:px-4 kd:py-3 kd:text-center kd:text-sm kd:font-normal kd:text-foreground-muted',
        props.className
      )}
    >
      {props.no}
    </td>
  );
}
