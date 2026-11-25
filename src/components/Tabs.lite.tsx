import { useDefaultProps } from '@builder.io/mitosis';
import { cn, handleGroupKeyDown } from './utils';

export interface TabsProps {
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function Tabs(props: TabsProps) {
  useDefaultProps({
    ariaLabel: 'Tabs',
    className: '',
  });

  return (
    <div data-kd
      role="tablist"
      aria-label={props.ariaLabel}
      onKeyDown={(event) => handleGroupKeyDown(event)}
      class={cn(
        'kd:inline-flex kd:h-9 kd:flex-row kd:items-center kd:justify-center kd:rounded-kd-xl kd:bg-background-muted kd:p-0.5',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
