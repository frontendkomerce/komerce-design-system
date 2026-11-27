import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TopbarProps {
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function Topbar(props: TopbarProps) {
  useDefaultProps({
    ariaLabel: 'Application header',
    className: '',
  });

  return (
    <header data-kd
      aria-label={props.ariaLabel}
      class={cn(
        'kd:flex kd:h-16 kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2.5 kd:border-b kd:border-border-default kd:bg-background-default kd:px-4 kd:py-3',
        props.className
      )}
    >
      {props.children}
    </header>
  );
}
