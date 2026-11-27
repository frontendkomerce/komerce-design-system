import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface SidebarProps {
  expanded?: boolean;
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function Sidebar(props: SidebarProps) {
  useDefaultProps({
    expanded: true,
    ariaLabel: 'Sidebar',
    className: '',
  });

  return (
    <aside data-kd
      data-expanded={props.expanded ? 'true' : 'false'}
      aria-label={props.ariaLabel}
      class={cn(
        'kd:flex kd:h-full kd:shrink-0 kd:flex-col kd:justify-between kd:border-r kd:border-border-default kd:bg-background-default kd:pt-0 kd:pb-2',
        props.expanded ? 'kd:w-60 kd:items-start' : 'kd:w-16 kd:items-center',
        props.className
      )}
    >
      {props.children}
    </aside>
  );
}
