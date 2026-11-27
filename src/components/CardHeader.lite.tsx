import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  icon?: any;
  className?: string;
  children?: any;
}

export default function CardHeader(props: CardHeaderProps) {
  useDefaultProps({
    title: '',
    subtitle: '',
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:items-start kd:justify-between kd:gap-2', props.className)}>
      <Show when={props.title || props.subtitle}>
        <div class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:gap-0.5">
          <Show when={props.title}>
            <span class="kd:truncate kd:text-xs kd:font-medium kd:text-foreground-muted">{props.title}</span>
          </Show>
          <Show when={props.subtitle}>
            <span class="kd:truncate kd:text-xs kd:font-normal kd:text-foreground-muted">{props.subtitle}</span>
          </Show>
        </div>
      </Show>
      <Show when={props.children}>
        <div class="kd:flex kd:shrink-0 kd:items-center kd:gap-2">{props.children}</div>
      </Show>
      <Show when={props.icon}>
        <span class="kd:flex kd:h-6 kd:w-6 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-md kd:bg-background-muted kd:p-1 kd:text-foreground-default" aria-hidden="true">
          {props.icon}
        </span>
      </Show>
    </div>
  );
}
