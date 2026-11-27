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
    <button data-kd
      data-slot="menu-action"
      type="button"
      disabled={props.disabled}
      aria-disabled={props.disabled || undefined}
      aria-label={props.ariaLabel}
      class={cn(
        'kd:inline-flex kd:h-6 kd:w-6 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-md kd:text-foreground-muted kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
        props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer kd:hover:bg-background-muted kd:hover:text-foreground-default',
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.children}
    </button>
  );
}
