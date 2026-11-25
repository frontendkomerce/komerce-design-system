import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface SidebarAccountProps {
  expanded?: boolean;
  className?: string;
  children?: any;
}

export default function SidebarAccount(props: SidebarAccountProps) {
  useDefaultProps({
    expanded: true,
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-col kd:justify-start kd:gap-2.5 kd:px-2',
        props.expanded ? 'kd:items-start' : 'kd:h-12 kd:items-center',
        props.className
      )}
    >
      <div
        class={cn(
          'kd:flex kd:flex-row kd:items-center kd:gap-2 kd:rounded-kd-xl kd:bg-background-muted kd:px-2 kd:py-2',
          props.expanded ? 'kd:w-full kd:justify-start' : 'kd:justify-center'
        )}
      >
        {props.children}
      </div>
    </div>
  );
}
