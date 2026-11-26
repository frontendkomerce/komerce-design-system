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
    <th
      scope={props.scope || (props.colSpan && props.colSpan > 1 ? 'colgroup' : 'col')}
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      aria-sort={props.sortable ? (props.sortDirection === 'asc' ? 'ascending' : props.sortDirection === 'desc' ? 'descending' : 'none') : undefined}
      class={cn(
        'bg-background-muted px-4 py-3 text-sm font-medium text-foreground-default',
        cva(props.align, { left: 'text-left', center: 'text-center', right: 'text-right' }, 'left'),
        props.sticky === 'left' && 'sticky left-0 z-10',
        props.sticky === 'right' && 'sticky right-0 z-10',
        props.bordered && 'border-r border-border-default',
        props.className
      )}
    >
      <Show when={props.sortable}>
        <button
          type="button"
          class={cn(
            'inline-flex cursor-pointer items-center gap-1.5 rounded-kd-xs font-medium text-foreground-default select-none hover:text-foreground-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary',
            props.align === 'right' && 'ml-auto flex-row-reverse'
          )}
          onClick={() => props.onSort && props.onSort()}
        >
          <span>{props.children}</span>
          {props.sortIcon}
          <Show when={!props.sortIcon}>
            <svg aria-hidden="true" class={cn('h-3.5 w-3.5 shrink-0 transition-colors motion-reduce:transition-none', props.sortDirection !== 'none' ? 'text-foreground-default' : 'text-foreground-subtle')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
