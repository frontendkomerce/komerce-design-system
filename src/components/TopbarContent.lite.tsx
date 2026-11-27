import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TopbarContentProps {
  className?: string;
  children?: any;
}

export default function TopbarContent(props: TopbarContentProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div data-kd
      class={cn('kd:ml-auto kd:flex kd:flex-1 kd:items-center kd:justify-end kd:gap-2.5', props.className)}
    >
      {props.children}
    </div>
  );
}
