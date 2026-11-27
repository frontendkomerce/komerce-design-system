import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva, handleGroupKeyDown, bindControllerProps } from './utils';

export interface ToggleGroupProps {
  size?: 'small' | 'medium' | 'large';
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function ToggleGroup(props: ToggleGroupProps) {
  useDefaultProps({
    size: 'medium',
    ariaLabel: 'Toggle group',
    className: '',
  });

  return (
    <div data-kd
      data-size={props.size}
      role="group"
      aria-label={props.ariaLabel}
      onKeyDown={(event) => handleGroupKeyDown(event)}
      class={cn(
        'kd:inline-flex kd:flex-row kd:justify-start kd:items-start kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:shadow-sm kd:[&_button]:rounded-none kd:[&_button]:shadow-none kd:[&>button:not(:last-child)]:border-r kd:[&>button:not(:last-child)]:border-border-default kd:[&>*:not(:last-child)>button]:border-r kd:[&>*:not(:last-child)>button]:border-border-default',
        cva(
          props.size,
          {
            small: 'kd:min-h-5',
            medium: 'kd:min-h-6',
            large: 'kd:min-h-9',
          },
          'medium'
        ),
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
