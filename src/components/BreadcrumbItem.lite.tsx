import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn, sanitizeHref } from './utils';

export interface BreadcrumbItemProps {
  href?: string;
  current?: boolean;
  isLast?: boolean;
  separator?: string;
  separatorIcon?: any;
  className?: string;
  children?: any;
}

export default function BreadcrumbItem(props: BreadcrumbItemProps) {
  useDefaultProps({
    href: '',
    current: false,
    isLast: false,
    separator: '/',
    className: '',
  });

  return (
    <li data-kd
      class={cn('kd:inline-flex kd:flex-row kd:items-center kd:gap-1.5', props.className)}
    >
      <Show when={sanitizeHref(props.href) && !props.current}>
        <a
          href={sanitizeHref(props.href)}
          class="kd:flex kd:flex-row kd:justify-center kd:items-center kd:gap-2.5 kd:text-sm kd:font-normal kd:text-foreground-muted kd:hover:text-foreground-default kd:focus-visible:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:rounded-kd-xs kd:transition-colors kd:motion-reduce:transition-none"
        >
          {props.children}
        </a>
      </Show>
      <Show when={!sanitizeHref(props.href) || props.current}>
        <span
          aria-current={props.current ? 'page' : undefined}
          class={cn(
            'kd:flex kd:flex-row kd:justify-center kd:items-center kd:gap-2.5 kd:text-sm',
            props.current
              ? 'kd:text-foreground-default kd:font-medium'
              : 'kd:text-foreground-muted kd:font-normal'
          )}
        >
          {props.children}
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
