import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps } from './utils';

export interface TableExpandCellProps {
  expanded?: boolean;
  defaultExpanded?: boolean;
  expandable?: boolean;
  depth?: number;
  ariaLabel?: string;
  ariaControls?: string;
  colSpan?: number;
  rowSpan?: number;
  sticky?: 'left' | 'right';
  bordered?: boolean;
  className?: string;
  children?: any;
  onToggle?: () => void;
  onExpandedChange?: (expanded: boolean) => void;
}

export default function TableExpandCell(props: TableExpandCellProps) {
  useDefaultProps({
    expanded: false,
    expandable: true,
    depth: 0,
    ariaLabel: '',
    colSpan: 1,
    rowSpan: 1,
    bordered: false,
    className: '',
  });

  return (
    <td data-kd
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'kd:border-t kd:border-border-default kd:px-3 kd:py-3 kd:align-middle kd:text-sm kd:text-foreground-default',
        props.sticky === 'left' && 'kd:sticky kd:left-0 kd:z-10 kd:bg-inherit',
        props.sticky === 'right' && 'kd:sticky kd:right-0 kd:z-10 kd:bg-inherit',
        props.bordered && 'kd:border-r kd:border-border-default',
        props.className
      )}
    >
      <div
        style={props.depth && props.depth > 0 ? { paddingLeft: `${props.depth * 20}px` } : undefined}
        class="kd:inline-flex kd:items-center kd:gap-2"
      >
        <Show when={props.expandable}>
          <button
            type="button"
            aria-expanded={props.expanded ? 'true' : 'false'}
            aria-controls={props.ariaControls || undefined}
            aria-label={props.ariaLabel || (props.expanded ? 'Collapse row' : 'Expand row')}
            onClick={(event) => {
              event && event.stopPropagation && event.stopPropagation();
              props.onToggle && props.onToggle();
            }}
            class="kd:inline-flex kd:h-6 kd:w-6 kd:shrink-0 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-sm kd:text-foreground-muted kd:transition-colors kd:motion-reduce:transition-none kd:hover:bg-background-muted kd:hover:text-foreground-default kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class={cn(
                'kd:h-4 kd:w-4 kd:shrink-0 kd:transition-transform kd:duration-150 kd:motion-reduce:transition-none',
                props.expanded && 'kd:rotate-90 kd:text-foreground-default'
              )}
            >
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </Show>
        <Show when={!props.expandable}>
          <span class="kd:inline-block kd:h-6 kd:w-6 kd:shrink-0" aria-hidden="true" />
        </Show>
        {props.children}
      </div>
    </td>
  );
}
