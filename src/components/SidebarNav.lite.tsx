import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface SidebarNavProps {
  expanded?: boolean;
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function SidebarNav(props: SidebarNavProps) {
  useDefaultProps({
    expanded: true,
    ariaLabel: 'Main',
    className: '',
  });

  return (
    <nav data-kd
      aria-label={props.ariaLabel}
      class={cn(
        'kd:flex kd:w-full kd:flex-1 kd:flex-col kd:justify-start kd:gap-2 kd:px-2 kd:py-2',
        props.expanded ? 'kd:items-start' : 'kd:items-center',
        props.className
      )}
    >
      {props.children}
    </nav>
  );
}
