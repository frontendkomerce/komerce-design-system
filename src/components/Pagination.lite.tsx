import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, getPaginationState, ICON_PATHS, bindControllerProps } from './utils';

export interface PaginationEntry { key: string; label: string; ariaLabel?: string; page: number; isCurrent: boolean; isEllipsis: boolean; }

export interface PaginationProps {
  currentPage?: number; totalPages?: number; previousLabel?: string; nextLabel?: string;
  ariaLabel?: string; prevIcon?: any; nextIcon?: any; getPageAriaLabel?: (page: number) => string;
  className?: string; onPageChange?: (page: number) => void;
}

export default function Pagination(props: PaginationProps) {
  useDefaultProps({
    currentPage: 1, totalPages: 1, previousLabel: 'Previous', nextLabel: 'Next', ariaLabel: 'Pagination', className: '',
  });

  return (
    <nav data-kd aria-label={props.ariaLabel} class={cn('kd:flex kd:items-center kd:gap-1', props.className)}>
      <button
        type="button" disabled={!getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canPrev} aria-label={props.previousLabel}
        class={cn(
          'kd:inline-flex kd:h-9 kd:items-center kd:gap-1 kd:rounded-kd-lg kd:border kd:border-transparent kd:bg-transparent kd:px-3 kd:text-sm kd:font-medium kd:text-foreground-default kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:cursor-not-allowed kd:disabled:opacity-50',
          getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canPrev ? 'kd:cursor-pointer kd:hover:bg-background-muted kd:active:bg-background-interactive kd:active:scale-[0.97]' : 'kd:cursor-not-allowed kd:opacity-50'
        )}
        onClick={() => getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canPrev && props.onPageChange && props.onPageChange(getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).current - 1)}
      >
        {props.prevIcon}
        <Show when={!props.prevIcon}>
          <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronLeft} stroke-linecap="round" stroke-linejoin="round" /></svg>
        </Show>
        <span class="kd:hidden kd:sm:inline">{props.previousLabel}</span>
      </button>
      <ol class="kd:flex kd:items-center kd:gap-1">
        <For each={getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).entries}>
          {(entry) => (
            <li key={entry.key}>
              <Show when={entry.isEllipsis}>
                <span class="kd:inline-flex kd:h-9 kd:w-9 kd:items-center kd:justify-center kd:text-sm kd:text-foreground-default" aria-hidden="true">{entry.label}</span>
              </Show>
              <Show when={!entry.isEllipsis}>
                <button
                  type="button" aria-current={entry.isCurrent ? 'page' : undefined} aria-label={entry.ariaLabel || ('Page ' + entry.label)}
                  class={cn(
                    'kd:inline-flex kd:h-9 kd:w-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:border kd:text-sm kd:font-medium kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
                    entry.isCurrent ? 'kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-xs' : 'kd:border-transparent kd:bg-transparent kd:text-foreground-default kd:hover:bg-background-muted kd:active:bg-background-interactive'
                  )}
                  onClick={() => !entry.isCurrent && props.onPageChange && props.onPageChange(entry.page)}
                >
                  {entry.label}
                </button>
              </Show>
            </li>
          )}
        </For>
      </ol>
      <button
        type="button" disabled={!getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canNext} aria-label={props.nextLabel}
        class={cn(
          'kd:inline-flex kd:h-9 kd:items-center kd:gap-1 kd:rounded-kd-lg kd:border kd:border-transparent kd:bg-transparent kd:px-3 kd:text-sm kd:font-medium kd:text-foreground-default kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:cursor-not-allowed kd:disabled:opacity-50',
          getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canNext ? 'kd:cursor-pointer kd:hover:bg-background-muted kd:active:bg-background-interactive kd:active:scale-[0.97]' : 'kd:cursor-not-allowed kd:opacity-50'
        )}
        onClick={() => getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).canNext && props.onPageChange && props.onPageChange(getPaginationState(props.currentPage, props.totalPages, props.getPageAriaLabel).current + 1)}
      >
        <span class="kd:hidden kd:sm:inline">{props.nextLabel}</span>
        {props.nextIcon}
        <Show when={!props.nextIcon}>
          <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" /></svg>
        </Show>
      </button>
    </nav>
  );
}
