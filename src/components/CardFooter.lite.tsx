import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface CardFooterProps {
  className?: string;
  children?: any;
}

export default function CardFooter(props: CardFooterProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:flex-wrap kd:items-center kd:gap-2 kd:pt-1', props.className)}>
      {props.children}
    </div>
  );
}
