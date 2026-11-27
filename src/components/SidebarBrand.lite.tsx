import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface SidebarBrandProps {
  expanded?: boolean;
  className?: string;
  children?: any;
}

export default function SidebarBrand(props: SidebarBrandProps) {
  useDefaultProps({
    expanded: true,
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-2',
        props.expanded ? 'kd:justify-start kd:px-2 kd:py-4' : 'kd:justify-center kd:px-2 kd:pt-4 kd:pb-2',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
