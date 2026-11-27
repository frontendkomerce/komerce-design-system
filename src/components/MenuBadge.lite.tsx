import { useDefaultProps } from '@builder.io/mitosis';
import { getMenuBadgeClass } from './utils';

export interface MenuBadgeProps {
  variant?: 'default' | 'inverse';
  active?: boolean;
  parentVariant?: 'primary' | 'muted';
  className?: string;
  children?: any;
}

export default function MenuBadge(props: MenuBadgeProps) {
  useDefaultProps({
    variant: 'default',
    active: false,
    parentVariant: 'muted',
    className: '',
  });

  return (
    <span data-kd
      data-slot="menu-badge"
      class={getMenuBadgeClass({
        variant: props.variant,
        active: props.active,
        parentVariant: props.parentVariant,
        className: props.className,
      })}
    >
      {props.children}
    </span>
  );
}
