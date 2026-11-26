import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableNoBodyCellProps {
  no?: number;
  colSpan?: number;
  rowSpan?: number;
  className?: string;
}

export default function TableNoBodyCell(props: TableNoBodyCellProps) {
  useDefaultProps({
    no: 1,
    className: '',
  });

  return (
    <td
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'w-12 whitespace-nowrap border-t border-border-default px-4 py-3 text-center text-sm font-normal text-foreground-muted',
        props.className
      )}
    >
      {props.no}
    </td>
  );
}
