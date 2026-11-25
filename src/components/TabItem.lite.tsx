import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface TabItemProps {
  id?: string;
  controls?: string;
  active?: boolean;
  disabled?: boolean;
  state?: 'default' | 'active';
  showIcon?: boolean;
  icon?: any;
  showNum?: boolean;
  num?: string;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function TabItem(props: TabItemProps) {
  useDefaultProps({
    disabled: false,
    state: 'default',
    showIcon: false,
    showNum: false,
    num: '',
    className: '',
  });

  return (
    <button data-kd
      type="button"
      role="tab"
      id={props.id}
      aria-controls={props.controls}
      disabled={props.disabled}
      aria-disabled={props.disabled}
      aria-selected={props.active || props.state === 'active'}
      tabIndex={props.active || props.state === 'active' || props.active === undefined ? 0 : -1}
      class={cn(
        'kd:inline-flex kd:h-7 kd:shrink-0 kd:items-center kd:justify-center kd:gap-1 kd:whitespace-nowrap kd:rounded-kd-lg kd:px-2 kd:py-1 kd:text-sm kd:font-medium kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer kd:active:scale-[0.98]',
        props.active || props.state === 'active'
          ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-sm'
          : cn('kd:text-foreground-muted', !props.disabled && 'kd:hover:text-foreground-default kd:active:bg-background-interactive'),
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.icon}
      <Show when={props.showIcon && !props.icon}>
        <span class="kd:flex kd:shrink-0 kd:items-center kd:text-foreground-muted">
          <svg aria-hidden="true" class="kd:h-3.5 kd:w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d={ICON_PATHS.menu} stroke-linecap="round" />
          </svg>
        </span>
      </Show>
      <span class="kd:truncate">{props.children}</span>
      <Show when={props.showNum}>
        <span class="kd:inline-flex kd:shrink-0 kd:items-center kd:rounded-full kd:bg-background-muted kd:px-1.5 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-none kd:text-foreground-muted">
          {props.num}
        </span>
      </Show>
    </button>
  );
}
