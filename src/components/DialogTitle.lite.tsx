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
      data-kd
      id={props.id || undefined}
      data-dialog-title=""
      class={cn('kd:text-xl kd:leading-6 kd:font-semibold kd:text-foreground-default', props.className)}
    >
      {props.children}
    </h2>
  );
}
