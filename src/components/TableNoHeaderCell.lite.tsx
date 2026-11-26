import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableNoHeaderCellProps {
  colSpan?: number;
  rowSpan?: number;
  children?: any;
  className?: string;
}

export default function TableNoHeaderCell(props: TableNoHeaderCellProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <th
      scope="col"
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'w-12 whitespace-nowrap bg-background-muted px-4 py-3 text-center text-sm font-medium text-foreground-default',
        props.className
      )}
    >
      {props.children}
    </th>
  );
}
