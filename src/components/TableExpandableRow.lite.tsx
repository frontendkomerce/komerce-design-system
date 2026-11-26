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
      <tr id={props.id || undefined} class="border-b border-border-default bg-background-subtle/60">
        <td
          colSpan={props.colSpan}
          class={cn('border-t border-border-default px-6 py-4 text-sm text-foreground-default', props.className)}
        >
          {props.children}
        </td>
      </tr>
    </Show>
  );
}
