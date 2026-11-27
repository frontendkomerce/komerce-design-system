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
    <div
      role="listitem"
      data-slot="menu-sub-item"
      class={cn('relative flex w-full flex-col gap-1', props.className)}
    >
      {props.children}
    </div>
  );
}
