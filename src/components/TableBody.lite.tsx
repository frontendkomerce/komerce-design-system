import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableBodyProps {
  className?: string;
  children?: any;
}

export default function TableBody(props: TableBodyProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <tbody data-kd class={cn('kd:divide-y kd:divide-border-default kd:bg-background-default', props.className)}>
      {props.children}
    </tbody>
  );
}
