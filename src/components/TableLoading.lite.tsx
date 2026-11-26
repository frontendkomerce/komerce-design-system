import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableLoadingProps {
  colSpan?: number;
  label?: string;
  className?: string;
}

export default function TableLoading(props: TableLoadingProps) {
  useDefaultProps({
    colSpan: 5,
    label: 'Loading table data...',
    className: '',
  });

  return (
    <tr class="border-b border-border-default bg-background-default">
      <td
        colSpan={props.colSpan}
        class={cn('px-4 py-4', props.className)}
      >
        <div role="status" aria-live="polite" aria-label={props.label} class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <span class="h-4 w-1/4 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="h-4 w-2/5 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="h-4 w-1/5 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="ml-auto h-4 w-16 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
          </div>
          <div class="flex items-center gap-3">
            <span class="h-4 w-1/3 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="h-4 w-1/4 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="h-4 w-1/4 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
            <span class="ml-auto h-4 w-12 animate-pulse rounded-kd-sm bg-background-muted motion-reduce:animate-none" />
          </div>
          <Show when={props.label}>
            <span class="sr-only">{props.label}</span>
          </Show>
        </div>
      </td>
    </tr>
  );
}
