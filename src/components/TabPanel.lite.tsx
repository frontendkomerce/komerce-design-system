import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TabPanelProps {
  id?: string;
  labelledBy?: string;
  active?: boolean;
  className?: string;
  children?: any;
}

export default function TabPanel(props: TabPanelProps) {
  useDefaultProps<TabPanelProps>({ active: false, className: '' });

  return (
    <div data-kd
      role="tabpanel"
      id={props.id}
      aria-labelledby={props.labelledBy}
      tabIndex={0}
      hidden={!props.active}
      class={cn('kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary', props.className)}
    >
      {props.children}
    </div>
  );
}
