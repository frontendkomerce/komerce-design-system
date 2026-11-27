import { useDefaultProps } from '@builder.io/mitosis';
import { getMenuSubClass } from './utils';

export interface MenuSubProps {
  layout?: 'inline' | 'dropdown';
  className?: string;
  children?: any;
}

export default function MenuSub(props: MenuSubProps) {
  useDefaultProps({
    layout: 'inline',
    className: '',
  });

  return (
    <div data-kd
      role="list"
      data-slot="menu-sub"
      data-layout={props.layout}
      class={getMenuSubClass(props.layout, props.className)}
    >
      {props.children}
    </div>
  );
}
