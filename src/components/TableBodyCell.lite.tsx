import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface TableBodyCellProps {
  align?: 'left' | 'center' | 'right';
  colSpan?: number;
  rowSpan?: number;
  sticky?: 'left' | 'right';
  bordered?: boolean;
  className?: string;
  children?: any;
}

export default function TableBodyCell(props: TableBodyCellProps) {
  useDefaultProps({
    align: 'left',
    bordered: false,
    className: '',
  });

  return (
    <td data-kd
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'kd:border-t kd:border-border-default kd:px-4 kd:py-3 kd:align-middle kd:text-sm kd:font-normal kd:text-foreground-default',
        cva(props.align, { left: 'kd:text-left', center: 'kd:text-center', right: 'kd:text-right' }, 'left'),
        props.sticky === 'left' && 'kd:sticky kd:left-0 kd:z-10 kd:bg-inherit',
        props.sticky === 'right' && 'kd:sticky kd:right-0 kd:z-10 kd:bg-inherit',
        props.bordered && 'kd:border-r kd:border-border-default',
        props.className
      )}
    >
      {props.children}
    </td>
  );
}
