import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface InputDropdownItemProps {
  id?: string;
  value?: string;
  selected?: boolean;
  disabled?: boolean;
  children?: any;
  className?: string;
  onSelect?: (value: string) => void;
}

export default function InputDropdownItem(props: InputDropdownItemProps) {
  useDefaultProps({
    value: '',
    selected: false,
    disabled: false,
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
        'kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2.5 kd:rounded-kd-sm kd:px-2 kd:py-2 kd:text-left kd:text-sm kd:transition-colors kd:motion-reduce:transition-none kd:focus:outline-none kd:disabled:cursor-not-allowed kd:disabled:opacity-50',
        props.selected
          ? 'kd:bg-background-muted kd:font-medium kd:text-foreground-default'
          : 'kd:text-foreground-default kd:hover:bg-background-muted',
        props.className
      )}
      onClick={() => !props.disabled && props.onSelect && props.onSelect(props.value || '')}
    >
      <span class="kd:truncate">{props.children}</span>
    </button>
  );
}
