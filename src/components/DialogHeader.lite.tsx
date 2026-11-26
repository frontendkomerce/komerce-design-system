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
    <div class={cn('flex flex-col gap-1.5 pr-8 text-left', props.className)}>
      {props.children}
    </div>
  );
}
