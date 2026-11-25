import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface SidebarSectionProps {
  label?: string;
  expanded?: boolean;
  className?: string;
  children?: any;
}

export default function SidebarSection(props: SidebarSectionProps) {
  useDefaultProps({
    label: '',
    expanded: true,
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-col kd:justify-start kd:gap-1',
        props.expanded ? 'kd:items-start' : 'kd:items-center',
        props.className
      )}
    >
      <Show when={props.expanded && props.label !== ''}>
        <div class="kd:flex kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:px-2 kd:py-1">
          <span class="kd:text-xs kd:font-medium kd:text-foreground-muted">{props.label}</span>
        </div>
      </Show>
      <div
        class={cn(
          'kd:flex kd:w-full kd:flex-col kd:justify-start kd:gap-1',
          props.expanded ? 'kd:items-start' : 'kd:items-center'
        )}
      >
        {props.children}
      </div>
    </div>
  );
}
