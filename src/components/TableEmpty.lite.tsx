import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TableEmptyProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  showIcon?: boolean;
  icon?: any;
  showTitle?: boolean;
  showDescription?: boolean;
  showCTA?: boolean;
  colSpan?: number;
  onCtaClick?: () => void;
  className?: string;
  children?: any;
}

export default function TableEmpty(props: TableEmptyProps) {
  useDefaultProps({
    title: '', description: '', ctaLabel: '',
    showIcon: true, showTitle: true, showDescription: true, showCTA: false, colSpan: 5, className: '',
  });

  return (
    <tr data-kd>
      <td colSpan={props.colSpan} class="kd:p-0">
        <div class={cn('kd:flex kd:flex-col kd:items-center kd:justify-center kd:gap-4 kd:rounded-kd-lg kd:px-8 kd:py-10', props.className)}>
          <Show when={props.showIcon || Boolean(props.icon)}>
            <div class="kd:flex kd:h-16 kd:w-16 kd:flex-col kd:items-center kd:justify-center kd:rounded-full kd:bg-background-muted kd:text-foreground-muted">
              {props.icon}
              <Show when={!props.icon}>
                <svg class="kd:h-6 kd:w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </Show>
            </div>
          </Show>
          <div class="kd:flex kd:flex-col kd:items-center kd:justify-center kd:gap-2">
            <Show when={props.showTitle && props.title}>
              <p class="kd:text-center kd:text-base kd:font-semibold kd:text-foreground-default">{props.title}</p>
            </Show>
            <Show when={props.showDescription && props.description}>
              <p class="kd:text-center kd:text-sm kd:font-normal kd:text-foreground-muted">{props.description}</p>
            </Show>
          </div>
          <Show when={props.showCTA && props.ctaLabel}>
            <button
              type="button"
              onClick={() => props.onCtaClick && props.onCtaClick()}
              class="kd:flex kd:cursor-pointer kd:flex-row kd:items-center kd:justify-center kd:gap-2 kd:rounded-kd-lg kd:bg-primary-default kd:px-4 kd:py-2 kd:text-center kd:text-sm kd:font-medium kd:text-kd-primary-foreground kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-primary-hover kd:active:bg-primary-pressed kd:active:scale-[0.97]"
            >
              {props.ctaLabel}
            </button>
          </Show>
          {props.children}
        </div>
      </td>
    </tr>
  );
}
