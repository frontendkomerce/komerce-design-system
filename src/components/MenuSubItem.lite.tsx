import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface MenuSubItemProps {
  className?: string;
  children?: any;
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
