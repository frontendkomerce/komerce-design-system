import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, isNearScrollBottom } from './utils';

export interface TableProps {
  caption?: string;
  stickyHeader?: boolean;
  maxHeight?: string;
  striped?: boolean;
  compact?: boolean;
  bordered?: boolean;
  ariaRowCount?: number;
  reachEndThreshold?: number;
  className?: string;
  children?: any;
  onScroll?: (event: unknown) => void;
  onReachEnd?: () => void;
}

export default function Table(props: TableProps) {
  useDefaultProps({
    caption: 'Data table',
    stickyHeader: false,
    maxHeight: '',
    striped: false,
    compact: false,
    bordered: false,
    reachEndThreshold: 64,
    className: '',
  });

  return (
    <div data-kd
      style={props.maxHeight ? { maxHeight: props.maxHeight, overflowAnchor: 'none' } : undefined}
      onScroll={(event) => {
        props.onScroll && props.onScroll(event);
        props.onReachEnd && isNearScrollBottom(event && event.currentTarget, props.reachEndThreshold) && props.onReachEnd();
      }}
      tabIndex={0}
      class={cn(
        'kd:w-full kd:overflow-x-auto kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:focus-visible:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
        (props.stickyHeader || props.maxHeight) && 'kd:overflow-y-auto',
        props.stickyHeader && 'kd:[&_thead]:sticky kd:[&_thead]:top-0 kd:[&_thead]:z-10',
        props.striped && 'kd:[&_tbody_tr:nth-child(even)]:bg-background-subtle/50',
        props.compact && 'kd:[&_th]:px-2.5 kd:[&_th]:py-1.5 kd:[&_td]:px-2.5 kd:[&_td]:py-1.5',
        props.bordered && 'kd:[&_th:not(:last-child)]:border-r kd:[&_th:not(:last-child)]:border-border-default kd:[&_td:not(:last-child)]:border-r kd:[&_td:not(:last-child)]:border-border-default',
        props.className
      )}
    >
      <table
        aria-rowcount={props.ariaRowCount}
        class="kd:w-full kd:border-collapse"
      >
        <Show when={props.caption}>
          <caption class="kd:sr-only">{props.caption}</caption>
        </Show>
        {props.children}
      </table>
    </div>
  );
}
