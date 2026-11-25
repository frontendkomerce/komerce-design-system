import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableNoHeaderCellProps {
  children?: any;
  className?: string;
}

export default function TableNoHeaderCell(props: TableNoHeaderCellProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <th data-kd
      scope="col"
      class={cn(
        'kd:w-12 kd:whitespace-nowrap kd:bg-background-muted kd:px-4 kd:py-3 kd:text-center kd:text-sm kd:font-medium kd:text-foreground-default',
        props.className
      )}
    >
      {props.children}
    </th>
  );
}
