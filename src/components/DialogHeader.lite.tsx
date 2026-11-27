import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DialogHeaderProps {
  className?: string;
  children?: any;
}

export default function DialogHeader(props: DialogHeaderProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:flex-col kd:gap-1.5 kd:pr-8 kd:text-left', props.className)}>
      {props.children}
    </div>
  );
}
