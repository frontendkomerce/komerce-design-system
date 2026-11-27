import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface BreadcrumbEllipsisProps {
  isLast?: boolean;
  separator?: string;
  separatorIcon?: any;
  ariaLabel?: string;
  className?: string;
  onClick?: () => void;
}

export default function BreadcrumbEllipsis(props: BreadcrumbEllipsisProps) {
  useDefaultProps({
    isLast: false,
    separator: '/',
    ariaLabel: 'More pages',
    className: '',
  });

  return (
    <li data-kd
      role={props.onClick ? undefined : 'presentation'}
      aria-hidden={props.onClick ? undefined : 'true'}
      class={cn('kd:inline-flex kd:flex-row kd:items-center kd:gap-1.5', props.className)}
    >
      <Show when={props.onClick}>
        <button
          type="button"
          aria-label={props.ariaLabel}
          class="kd:flex kd:h-5 kd:w-5 kd:cursor-pointer kd:flex-row kd:items-center kd:justify-center kd:rounded-kd-xs kd:text-foreground-muted kd:hover:text-foreground-default kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary"
          onClick={() => props.onClick && props.onClick()}
        >
          <svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="kd:h-3.5 kd:w-3.5">
            <circle cx="3" cy="7" r="1" fill="currentColor" />
            <circle cx="7" cy="7" r="1" fill="currentColor" />
            <circle cx="11" cy="7" r="1" fill="currentColor" />
          </svg>
        </button>
      </Show>
      <Show when={!props.onClick}>
        <span class="kd:flex kd:flex-row kd:justify-center kd:items-center kd:w-3.5 kd:h-3.5 kd:text-foreground-muted">
          <svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" class="kd:w-3.5 kd:h-3.5">
            <circle cx="3" cy="7" r="1" fill="currentColor" />
            <circle cx="7" cy="7" r="1" fill="currentColor" />
            <circle cx="11" cy="7" r="1" fill="currentColor" />
          </svg>
        </span>
      </Show>
      <Show when={!props.isLast}>
        <span aria-hidden="true" class="kd:inline-flex kd:items-center kd:text-sm kd:font-normal kd:text-foreground-muted kd:select-none">
          {props.separatorIcon}
          <Show when={!props.separatorIcon}>{props.separator}</Show>
        </span>
      </Show>
    </li>
  );
}
