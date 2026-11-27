import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline';
  className?: string;
  children?: any;
}

export default function Badge(props: BadgeProps) {
  useDefaultProps({
    variant: 'primary',
    className: '',
  });

  return (
    <span data-kd
      class={cn(
        'kd:inline-flex kd:max-w-full kd:items-center kd:justify-center kd:gap-1 kd:rounded-full kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-4',
        cva(props.variant, {
          secondary: 'kd:bg-secondary-default kd:text-kd-secondary-foreground',
          destructive: 'kd:bg-destructive-subtle kd:text-kd-destructive-foreground',
          success: 'kd:bg-success-subtle kd:text-success-foreground',
          warning: 'kd:bg-warning-subtle kd:text-warning-foreground',
          info: 'kd:bg-info-subtle kd:text-info-foreground',
          outline: 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default',
          primary: 'kd:bg-primary-subtle kd:text-primary-subtle-foreground',
        }, 'primary'),
        props.className
      )}
    >
      {props.children}
    </span>
  );
}
