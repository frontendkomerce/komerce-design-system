import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, bindControllerProps } from './utils';

export interface SwitchButtonProps {
  id?: string;
  name?: string;
  value?: string;
  /** Initial value when uncontrolled. */ defaultValue?: string;
  checked?: boolean;
  /** Initial checked state when uncontrolled. */ defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  size?: 'small' | 'medium' | 'large';
  labelPosition?: 'left' | 'right';
  leftLabel?: boolean;
  rightLabel?: boolean;
  ariaLabel?: string;
  children?: any;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
  onValueChange?: (checked: boolean) => void;
  onBlur?: (event: unknown) => void;
}

export default function SwitchButton(props: SwitchButtonProps) {
  useDefaultProps({ value: 'on', checked: false, disabled: false, required: false, error: false, errorMessage: '', validating: false,
    size: 'medium', labelPosition: 'right', leftLabel: false, rightLabel: false, ariaLabel: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:inline-flex kd:flex-col kd:gap-1', props.className)}>
      <label
        class={cn(
          'kd:inline-flex kd:items-center kd:gap-2',
          props.labelPosition === 'left' || (props.leftLabel && !props.rightLabel) ? 'kd:flex-row-reverse' : 'kd:flex-row',
          props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer'
        )}
      >
        <button
          id={props.id}
          type="button"
          role="switch"
          aria-checked={props.checked}
          aria-required={props.required || undefined}
          aria-invalid={props.error || Boolean(props.errorMessage) || undefined}
          aria-describedby={props.error && props.errorMessage && props.id ? props.id + '-error' : undefined}
          aria-label={props.ariaLabel || undefined}
          disabled={props.disabled}
          class={cn(
            'kd:relative kd:inline-flex kd:shrink-0 kd:items-center kd:rounded-full kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none',
            cva(props.size, { small: 'kd:h-5 kd:w-9 kd:p-0.5', medium: 'kd:h-6 kd:w-11 kd:p-0.5', large: 'kd:h-8 kd:w-14 kd:p-0.5' }, 'medium'),
            props.checked ? 'kd:bg-primary-default' : 'kd:bg-background-interactive'
          )}
          onClick={() => !props.disabled && (props.onCheckedChange ? props.onCheckedChange(!props.checked) : props.onValueChange && props.onValueChange(!props.checked))}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
        >
          <span
            aria-hidden="true"
            class={cn(
              'kd:inline-block kd:rounded-full kd:bg-background-default kd:shadow-sm kd:transition-transform kd:motion-reduce:transition-none',
              cva(props.size, { small: 'kd:h-4 kd:w-4', medium: 'kd:h-5 kd:w-5', large: 'kd:h-7 kd:w-7' }, 'medium'),
              props.checked ? cva(props.size, { small: 'kd:translate-x-4', medium: 'kd:translate-x-5', large: 'kd:translate-x-6' }, 'medium') : 'kd:translate-x-0'
            )}
          />
        </button>
        <span class="kd:text-sm kd:text-foreground-default">{props.children}</span>
        <Show when={props.name && props.checked && !props.disabled}><input type="hidden" name={props.name} value={props.value || 'on'} /></Show>
      </label>
      <Show when={props.error && props.errorMessage}><span id={props.id ? props.id + '-error' : undefined} class="kd:text-xs kd:text-kd-destructive-foreground">{props.errorMessage}</span></Show>
    </div>
  );
}
