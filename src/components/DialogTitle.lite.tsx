import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DialogTitleProps {
  id?: string;
  className?: string;
  children?: any;
}

export default function DialogTitle(props: DialogTitleProps) {
  useDefaultProps({
    id: '',
    className: '',
  });

  return (
    <h2
      id={props.id || undefined}
      data-dialog-title=""
      class={cn('text-xl leading-6 font-semibold text-foreground-default', props.className)}
    >
      {props.children}
    </h2>
  );
}
