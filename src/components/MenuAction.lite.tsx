import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface MenuActionProps {
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function MenuAction(props: MenuActionProps) {
  useDefaultProps({
    ariaLabel: 'Menu action',
    disabled: false,
    className: '',
  });

  return (
    <button
      data-slot="menu-action"
      type="button"
      disabled={props.disabled}
      aria-disabled={props.disabled || undefined}
      aria-label={props.ariaLabel}
      class={cn(
        'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-kd-md text-foreground-muted transition-colors motion-reduce:transition-none duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary',
        props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-background-muted hover:text-foreground-default',
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.children}
    </button>
  );
}
