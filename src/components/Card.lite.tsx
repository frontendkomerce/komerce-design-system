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
    <article data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-col kd:gap-2 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-4 kd:shadow-sm',
        props.className
      )}
    >
      {props.children}
    </article>
  );
}
