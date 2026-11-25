import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface TableBodyCellProps {
  align?: 'left' | 'center' | 'right';
  className?: string;
  children?: any;
}

export default function TableBodyCell(props: TableBodyCellProps) {
  useDefaultProps({
    align: 'left',
    className: '',
  });

  return (
    <td data-kd
      class={cn(
        'kd:border-t kd:border-border-default kd:px-4 kd:py-3 kd:align-middle kd:text-sm kd:font-normal kd:text-foreground-default',
        cva(props.align, { left: 'kd:text-left', center: 'kd:text-center', right: 'kd:text-right' }, 'left'),
        props.className
      )}
    >
      {props.children}
    </td>
  );
}
