import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DialogFooterProps {
  className?: string;
  children?: any;
}

export default function DialogFooter(props: DialogFooterProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div class={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.className)}>
      {props.children}
    </div>
  );
}
