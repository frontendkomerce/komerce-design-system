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
    <tfoot
      class={cn(
        'border-t-2 border-border-default bg-background-muted font-medium text-foreground-default',
        props.sticky && 'sticky bottom-0 z-10',
        props.className
      )}
    >
      {props.children}
    </tfoot>
  );
}
