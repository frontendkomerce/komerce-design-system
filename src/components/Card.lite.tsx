import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface CardProps {
  className?: string;
  children?: any;
}

export default function Card(props: CardProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <article
      class={cn(
        'flex w-full flex-col gap-2 rounded-kd-lg border border-border-default bg-background-default p-4 shadow-sm',
        props.className
      )}
    >
      {props.children}
    </article>
  );
}
