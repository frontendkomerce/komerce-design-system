import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableExpandableRowProps {
  id?: string;
  expanded?: boolean;
  colSpan?: number;
  className?: string;
  children?: any;
}

export default function TableExpandableRow(props: TableExpandableRowProps) {
  useDefaultProps({
    expanded: false,
    colSpan: 5,
    className: '',
  });

  return (
    <Show when={props.expanded}>
      <tr data-kd id={props.id || undefined} class="kd:border-b kd:border-border-default kd:bg-background-subtle/60">
        <td
          colSpan={props.colSpan}
          class={cn('kd:border-t kd:border-border-default kd:px-6 kd:py-4 kd:text-sm kd:text-foreground-default', props.className)}
        >
          {props.children}
        </td>
      </tr>
    </Show>
  );
}
