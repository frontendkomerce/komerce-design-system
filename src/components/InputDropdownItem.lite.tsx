import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface InputDropdownItemProps {
  id?: string;
  value?: string;
  selected?: boolean;
  disabled?: boolean;
  multiple?: boolean;
  children?: any;
  className?: string;
  onSelect?: (value: string) => void;
}

export default function InputDropdownItem(props: InputDropdownItemProps) {
  useDefaultProps({
    value: '',
    selected: false,
    disabled: false,
    multiple: false,
    className: '',
  });

  return (
    <button data-kd
      id={props.id}
      type="button"
      role="option"
      data-value={props.value}
      aria-selected={props.selected}
      disabled={props.disabled}
      class={cn(
        'kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2.5 kd:rounded-kd-sm kd:px-2 kd:py-2 kd:text-left kd:text-sm kd:transition-colors kd:motion-reduce:transition-none kd:focus:outline-none kd:focus-visible:bg-background-muted kd:focus-visible:ring-2 kd:focus-visible:ring-inset kd:focus-visible:ring-focus-ring-primary kd:disabled:cursor-not-allowed kd:disabled:opacity-50',
        props.selected
          ? 'kd:bg-background-muted kd:font-medium kd:text-foreground-default'
          : 'kd:text-foreground-default kd:hover:bg-background-muted',
        props.className
      )}
      onClick={() => !props.disabled && props.onSelect && props.onSelect(props.value || '')}
    >
      <Show when={props.multiple}>
        <span
          aria-hidden="true"
          class={cn(
            'kd:flex kd:h-4 kd:w-4 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-sm kd:border kd:transition-colors kd:motion-reduce:transition-none',
            props.disabled
              ? 'kd:border-border-default kd:bg-background-muted kd:opacity-50'
              : props.selected
                ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground'
                : 'kd:border-border-default kd:bg-background-default'
          )}
        >
          <Show when={props.selected}>
            <svg aria-hidden="true" class="kd:h-3 kd:w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d={ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </span>
      </Show>
      <span class="kd:truncate">{props.children}</span>
    </button>
  );
}
