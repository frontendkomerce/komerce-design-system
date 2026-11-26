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
    <div
      style={props.maxHeight ? { maxHeight: props.maxHeight } : undefined}
      onScroll={(event) => {
        props.onScroll && props.onScroll(event);
        props.onReachEnd && isNearScrollBottom(event?.currentTarget, props.reachEndThreshold) && props.onReachEnd();
      }}
      class={cn(
        'w-full overflow-x-auto rounded-kd-lg border border-border-default bg-background-default',
        (props.stickyHeader || props.maxHeight) && 'overflow-y-auto',
        props.stickyHeader && '[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10',
        props.striped && '[&_tbody_tr:nth-child(even)]:bg-background-subtle/50',
        props.compact && '[&_th]:px-2.5 [&_th]:py-1.5 [&_td]:px-2.5 [&_td]:py-1.5',
        props.bordered && '[&_th:not(:last-child)]:border-r [&_th:not(:last-child)]:border-border-default [&_td:not(:last-child)]:border-r [&_td:not(:last-child)]:border-border-default',
        props.className
      )}
    >
      <table
        aria-rowcount={props.ariaRowCount}
        class="w-full border-collapse"
      >
        <Show when={props.caption}>
          <caption class="sr-only">{props.caption}</caption>
        </Show>
        {props.children}
      </table>
    </div>
  );
}
