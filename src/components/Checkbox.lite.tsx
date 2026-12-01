import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS, bindControllerProps } from './utils';

export interface CheckboxProps {
  id?: string;
  checked?: boolean;
  /** Initial checked state when uncontrolled. */ defaultChecked?: boolean;
  indeterminate?: boolean;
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
  children?: any;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
  onValueChange?: (checked: boolean) => void;
  onBlur?: (event: unknown) => void;
}

export default function Checkbox(props: CheckboxProps) {
  useDefaultProps({ checked: false, indeterminate: false, disabled: false, required: false, error: false, errorMessage: '', validating: false,
    size: 'medium', labelPosition: 'right', leftLabel: false, rightLabel: false, value: '', ariaLabel: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:inline-flex kd:flex-col kd:gap-1', props.className)}>
      <label
        class={cn(
          'kd:inline-flex kd:items-center',
          props.labelPosition === 'left' || (props.leftLabel && !props.rightLabel) ? 'kd:flex-row-reverse' : 'kd:flex-row',
          cva(props.size, { small: 'kd:gap-1.5', medium: 'kd:gap-2', large: 'kd:gap-2.5' }, 'medium'),
          props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer'
        )}
      >
        <span class="kd:relative kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center">
          <button
            type="button"
            role="checkbox"
            id={props.id}
            disabled={props.disabled}
            aria-checked={props.indeterminate ? 'mixed' : props.checked ? 'true' : 'false'}
            aria-required={props.required || undefined}
            aria-invalid={props.error || Boolean(props.errorMessage) || undefined}
            aria-describedby={props.error && props.errorMessage && props.id ? props.id + '-error' : undefined}
            aria-label={props.ariaLabel || undefined}
            class="kd:peer kd:absolute kd:inset-0 kd:h-full kd:w-full kd:cursor-pointer kd:opacity-0 kd:disabled:cursor-not-allowed"
            onClick={() => !props.disabled && (props.onCheckedChange ? props.onCheckedChange(!props.checked) : props.onValueChange && props.onValueChange(!props.checked))}
            onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
            onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
          />
          <span
            aria-hidden="true"
            class={cn(
              'kd:inline-flex kd:items-center kd:justify-center kd:border kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none kd:peer-focus-visible:ring-2 kd:peer-focus-visible:ring-focus-ring-primary',
              cva(props.size, { small: 'kd:h-3.5 kd:w-3.5 kd:rounded', medium: 'kd:h-4 kd:w-4 kd:rounded-kd-md', large: 'kd:h-5 kd:w-5 kd:rounded-kd-lg' }, 'medium'),
              props.checked || props.indeterminate ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground' : 'kd:border-border-default kd:bg-background-default'
            )}
          >
            <Show when={props.checked || props.indeterminate}>
              <svg class={cn('kd:shrink-0', cva(props.size, { small: 'kd:h-2.5 kd:w-2.5', medium: 'kd:h-3 kd:w-3', large: 'kd:h-3.5 kd:w-3.5' }, 'medium'))} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d={props.indeterminate ? ICON_PATHS.minus : ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </Show>
          </span>
        </span>
        <span class="kd:text-sm kd:text-foreground-default">{props.children}</span>
        <Show when={props.name && props.checked && !props.disabled}><input type="hidden" name={props.name} value={props.value || 'on'} /></Show>
      </label>
      <Show when={props.error && props.errorMessage}><span id={props.id ? props.id + '-error' : undefined} class="kd:text-xs kd:text-kd-destructive-foreground">{props.errorMessage}</span></Show>
    </div>
  );
}
