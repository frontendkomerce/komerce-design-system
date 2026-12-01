import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, bindControllerProps } from './utils';

export interface RadioButtonProps {
  id?: string;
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
  name?: string;
  value?: string;
  /** Initial value when uncontrolled. */ defaultValue?: string;
  ariaLabel?: string;
  className?: string;
  children?: any;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
  onBlur?: (event: unknown) => void;
}

export default function RadioButton(props: RadioButtonProps) {
  useDefaultProps({ checked: false, disabled: false, required: false, error: false, errorMessage: '', validating: false, size: 'medium',
    labelPosition: 'right', leftLabel: false, rightLabel: false, value: '', ariaLabel: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:inline-flex kd:flex-col kd:gap-1', props.className)}>
      <label
        class={cn(
          'kd:inline-flex kd:items-center kd:gap-2',
          props.labelPosition === 'left' || (props.leftLabel && !props.rightLabel) ? 'kd:flex-row-reverse kd:justify-end' : 'kd:flex-row kd:justify-start',
          props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer'
        )}
      >
        <span class="kd:relative kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center">
          <input
            id={props.id}
            type="radio"
            name={props.name}
            value={props.value}
            checked={props.checked}
            disabled={props.disabled}
            required={props.required}
            aria-invalid={props.error || Boolean(props.errorMessage) || undefined}
            aria-describedby={props.error && props.errorMessage && props.id ? props.id + '-error' : undefined}
            aria-label={props.ariaLabel || undefined}
            class="kd:peer kd:absolute kd:inset-0 kd:h-full kd:w-full kd:cursor-pointer kd:appearance-none kd:rounded-full kd:opacity-0 kd:disabled:cursor-not-allowed"
            onChange={() => !props.disabled && (props.onChange ? props.onChange(props.value || '') : props.onValueChange && props.onValueChange(props.value || ''))}
            onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
          />
          <span
            aria-hidden="true"
            class={cn(
              'kd:inline-flex kd:items-center kd:justify-center kd:rounded-full kd:border kd:bg-background-default kd:shadow-sm kd:peer-focus-visible:ring-2 kd:peer-focus-visible:ring-focus-ring-primary',
              cva(props.size, { small: 'kd:h-3 kd:w-3', medium: 'kd:h-3.5 kd:w-3.5', large: 'kd:h-4 kd:w-4' }, 'medium'),
              props.checked ? 'kd:border-primary-default' : 'kd:border-border-default'
            )}
          >
            <Show when={props.checked}>
              <span class={cn('kd:rounded-full kd:bg-primary-default', cva(props.size, { small: 'kd:h-1.5 kd:w-1.5', medium: 'kd:h-2 kd:w-2', large: 'kd:h-2.5 kd:w-2.5' }, 'medium'))} />
            </Show>
          </span>
        </span>
        <span class="kd:text-sm kd:text-foreground-default">{props.children}</span>
      </label>
      <Show when={props.error && props.errorMessage}><span id={props.id ? props.id + '-error' : undefined} class="kd:text-xs kd:text-kd-destructive-foreground">{props.errorMessage}</span></Show>
    </div>
  );
}
