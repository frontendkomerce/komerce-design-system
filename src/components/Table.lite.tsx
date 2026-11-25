import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableProps {
  caption?: string;
  className?: string;
  children?: any;
}

export default function Table(props: TableProps) {
  useDefaultProps({
    caption: 'Data table',
    className: '',
  });

  return (
    <div data-kd
      class={cn('kd:w-full kd:overflow-x-auto kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default', props.className)}
    >
      <table class="kd:w-full kd:border-collapse">
        <Show when={props.caption}>
          <caption class="kd:sr-only">{props.caption}</caption>
        </Show>
        {props.children}
      </table>
    </div>
  );
}
