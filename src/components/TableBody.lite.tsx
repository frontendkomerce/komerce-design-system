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
    <tbody class={cn('divide-y divide-border-default bg-background-default', props.className)}>
      {props.children}
    </tbody>
  );
}
