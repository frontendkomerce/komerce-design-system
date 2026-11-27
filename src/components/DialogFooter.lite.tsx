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
    <div data-kd class={cn('kd:flex kd:flex-col-reverse kd:gap-2 kd:sm:flex-row kd:sm:justify-end', props.className)}>
      {props.children}
    </div>
  );
}
