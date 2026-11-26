import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DialogCloseProps {
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function DialogClose(props: DialogCloseProps) {
  useDefaultProps({
    disabled: false,
    ariaLabel: '',
    className: '',
  });

  return (
    <button
      data-kd
      type="button"
      data-dialog-close=""
      disabled={props.disabled}
      aria-label={props.ariaLabel || undefined}
      class={cn(
        'kd:inline-flex kd:h-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:bg-secondary-default kd:px-4 kd:py-2 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground kd:shadow-xs kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-secondary-hover kd:active:bg-background-interactive kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none kd:disabled:opacity-50',
        props.className
      )}
      onClick={() => props.onClick && props.onClick()}
    >
      {props.children}
    </button>
  );
}
