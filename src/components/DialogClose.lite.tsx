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
      type="button"
      data-dialog-close=""
      disabled={props.disabled}
      aria-label={props.ariaLabel || undefined}
      class={cn(
        'inline-flex h-9 cursor-pointer items-center justify-center rounded-kd-lg bg-secondary-default px-4 py-2 text-sm font-medium text-kd-secondary-foreground shadow-xs select-none transition-all motion-reduce:transition-none duration-150 hover:bg-secondary-hover active:bg-background-interactive active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary disabled:pointer-events-none disabled:opacity-50',
        props.className
      )}
      onClick={() => props.onClick && props.onClick()}
    >
      {props.children}
    </button>
  );
}
