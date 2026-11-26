import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS, bindControllerProps } from './utils';

export interface TableHeaderCellProps {
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  sortDirection?: 'asc' | 'desc' | 'none';
  sortIcon?: any;
  colSpan?: number;
  rowSpan?: number;
  scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
  sticky?: 'left' | 'right';
  bordered?: boolean;
  className?: string;
  children?: any;
  onSort?: () => void;
}

export default function TableHeaderCell(props: TableHeaderCellProps) {
  useDefaultProps({
    align: 'left', sortable: false, sortDirection: 'none', scope: 'col', bordered: false, className: '',
  });

  return (
    <th data-kd
      scope={props.scope || (props.colSpan && props.colSpan > 1 ? 'colgroup' : 'col')}
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      aria-sort={props.sortable ? (props.sortDirection === 'asc' ? 'ascending' : props.sortDirection === 'desc' ? 'descending' : 'none') : undefined}
      class={cn(
        'kd:bg-background-muted kd:px-4 kd:py-3 kd:text-sm kd:font-medium kd:text-foreground-default',
        cva(props.align, { left: 'kd:text-left', center: 'kd:text-center', right: 'kd:text-right' }, 'left'),
        props.sticky === 'left' && 'kd:sticky kd:left-0 kd:z-10',
        props.sticky === 'right' && 'kd:sticky kd:right-0 kd:z-10',
        props.bordered && 'kd:border-r kd:border-border-default',
        props.className
      )}
    >
      <Show when={props.sortable}>
        <button
          type="button"
          class={cn(
            'kd:inline-flex kd:cursor-pointer kd:items-center kd:gap-1.5 kd:rounded-kd-xs kd:font-medium kd:text-foreground-default kd:select-none kd:hover:text-foreground-muted kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
            props.align === 'right' && 'kd:ml-auto kd:flex-row-reverse'
          )}
          onClick={() => props.onSort && props.onSort()}
        >
          <span>{props.children}</span>
          {props.sortIcon}
          <Show when={!props.sortIcon}>
            <svg aria-hidden="true" class={cn('kd:h-3.5 kd:w-3.5 kd:shrink-0 kd:transition-colors kd:motion-reduce:transition-none', props.sortDirection !== 'none' ? 'kd:text-foreground-default' : 'kd:text-foreground-subtle')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d={props.sortDirection === 'asc' ? ICON_PATHS.chevronUp : props.sortDirection === 'desc' ? ICON_PATHS.chevronDown : ICON_PATHS.chevronsUpDown} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
      </Show>
      <Show when={!props.sortable}>
        {props.children}
      </Show>
    </th>
  );
}
