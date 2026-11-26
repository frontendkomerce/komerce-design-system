import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DialogDescriptionProps {
  id?: string;
  className?: string;
  children?: any;
}

export default function DialogDescription(props: DialogDescriptionProps) {
  useDefaultProps({
    id: '',
    className: '',
  });

  return (
    <p
      data-kd
      id={props.id || undefined}
      data-dialog-description=""
      class={cn('kd:text-sm kd:leading-5 kd:text-foreground-muted', props.className)}
    >
      {props.children}
    </p>
  );
}
