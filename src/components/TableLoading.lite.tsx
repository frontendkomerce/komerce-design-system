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
    <tr data-kd class="kd:border-b kd:border-border-default kd:bg-background-default">
      <td
        colSpan={props.colSpan}
        class={cn('kd:px-4 kd:py-4', props.className)}
      >
        <div role="status" aria-live="polite" aria-label={props.label} class="kd:flex kd:flex-col kd:gap-3">
          <div class="kd:flex kd:items-center kd:gap-3">
            <span class="kd:h-4 kd:w-1/4 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:h-4 kd:w-2/5 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:h-4 kd:w-1/5 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:ml-auto kd:h-4 kd:w-16 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
          </div>
          <div class="kd:flex kd:items-center kd:gap-3">
            <span class="kd:h-4 kd:w-1/3 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:h-4 kd:w-1/4 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:h-4 kd:w-1/4 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
            <span class="kd:ml-auto kd:h-4 kd:w-12 kd:animate-pulse kd:rounded-kd-sm kd:bg-background-muted kd:motion-reduce:animate-none" />
          </div>
          <Show when={props.label}>
            <span class="kd:sr-only">{props.label}</span>
          </Show>
        </div>
      </td>
    </tr>
  );
}
