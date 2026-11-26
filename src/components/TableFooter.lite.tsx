import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableFooterProps {
  sticky?: boolean;
  className?: string;
  children?: any;
}

export default function TableFooter(props: TableFooterProps) {
  useDefaultProps({
    sticky: false,
    className: '',
  });

  return (
    <tfoot data-kd
      class={cn(
        'kd:border-t-2 kd:border-border-default kd:bg-background-muted kd:font-medium kd:text-foreground-default',
        props.sticky && 'kd:sticky kd:bottom-0 kd:z-10',
        props.className
      )}
    >
      {props.children}
    </tfoot>
  );
}
