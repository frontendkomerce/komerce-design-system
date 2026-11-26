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
    <td
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'border-t border-border-default px-4 py-3 align-middle text-sm font-normal text-foreground-default',
        cva(props.align, { left: 'text-left', center: 'text-center', right: 'text-right' }, 'left'),
        props.sticky === 'left' && 'sticky left-0 z-10 bg-inherit',
        props.sticky === 'right' && 'sticky right-0 z-10 bg-inherit',
        props.bordered && 'border-r border-border-default',
        props.className
      )}
    >
      {props.children}
    </td>
  );
}
