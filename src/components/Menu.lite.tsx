import { useDefaultProps } from '@builder.io/mitosis';
import { getMenuClass } from './utils';

export interface MenuProps {
  orientation?: 'vertical' | 'horizontal';
  ariaLabel?: string;
  role?: string;
  className?: string;
  children?: any;
}

export default function Menu(props: MenuProps) {
  useDefaultProps({
    orientation: 'vertical',
    ariaLabel: '',
    role: '',
    className: '',
  });

  return (
    <div data-kd
      role={props.role || 'list'}
      aria-label={props.ariaLabel || undefined}
      data-slot="menu"
      data-orientation={props.orientation}
      class={getMenuClass(props.orientation, props.className)}
    >
      {props.children}
    </div>
  );
}
