import { useDefaultProps } from '@builder.io/mitosis';
import { cn, bindControllerProps } from './utils';

export interface MenuSubItemProps {
  /** Controlled expanded state for nested submenu. */ expanded?: boolean;
  /** Initial expanded state when uncontrolled. */ defaultExpanded?: boolean;
  className?: string;
  children?: any;
  /** Callback fired when expanded state changes. */ onExpandedChange?: (expanded: boolean) => void;
}

export default function MenuSubItem(props: MenuSubItemProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div data-kd
      role="listitem"
      data-slot="menu-sub-item"
      class={cn('kd:relative kd:flex kd:w-full kd:flex-col kd:gap-1', props.className)}
    >
      {props.children}
    </div>
  );
}
