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
    className: '',
  });

  return (
    <td
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn(
        'border-t border-border-default px-3 py-3 align-middle text-sm text-foreground-default',
        props.className
      )}
    >
      <div
        style={props.depth && props.depth > 0 ? { paddingLeft: `${props.depth * 20}px` } : undefined}
        class="inline-flex items-center gap-2"
      >
        <Show when={props.expandable}>
          <button
            type="button"
            aria-expanded={props.expanded ? 'true' : 'false'}
            aria-controls={props.ariaControls || undefined}
            aria-label={props.ariaLabel || (props.expanded ? 'Collapse row' : 'Expand row')}
            onClick={(event) => {
              event?.stopPropagation?.();
              props.onToggle && props.onToggle();
            }}
            class="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-kd-sm text-foreground-muted transition-colors motion-reduce:transition-none hover:bg-background-muted hover:text-foreground-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class={cn(
                'h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none',
                props.expanded && 'rotate-90 text-foreground-default'
              )}
            >
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </Show>
        <Show when={!props.expandable}>
          <span class="inline-block h-6 w-6 shrink-0" aria-hidden="true" />
        </Show>
        {props.children}
      </div>
    </td>
  );
}
