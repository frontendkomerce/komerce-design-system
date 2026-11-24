import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS, bindControllerProps } from './utils';

export interface CheckboxProps {
  id?: string;
  checked?: boolean;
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
    <label
      class={cn(
        'inline-flex items-center',
        props.labelPosition === 'left' || (props.leftLabel && !props.rightLabel) ? 'flex-row-reverse' : 'flex-row',
        cva(props.size, { small: 'gap-1.5', medium: 'gap-2', large: 'gap-2.5' }, 'medium'),
        props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        props.className
      )}
    >
      <span class="relative inline-flex shrink-0 items-center justify-center">
        <button
          type="button"
          role="checkbox"
          id={props.id}
          disabled={props.disabled}
          aria-checked={props.indeterminate ? 'mixed' : props.checked ? 'true' : 'false'}
          aria-required={props.required || undefined}
          aria-invalid={props.error || Boolean(props.errorMessage) || undefined}
          aria-label={props.ariaLabel || undefined}
          class="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          onClick={() => !props.disabled && (props.onCheckedChange ? props.onCheckedChange(!props.checked) : props.onValueChange && props.onValueChange(!props.checked))}
          onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
        />
        <span
          aria-hidden="true"
          class={cn(
            'inline-flex items-center justify-center border shadow-xs transition-colors motion-reduce:transition-none peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring-primary',
            cva(props.size, { small: 'h-3.5 w-3.5 rounded', medium: 'h-4 w-4 rounded-kd-md', large: 'h-5 w-5 rounded-kd-lg' }, 'medium'),
            props.checked || props.indeterminate
              ? 'border-primary-default bg-primary-default text-kd-primary-foreground'
              : 'border-border-default bg-background-default'
          )}
        >
          <Show when={props.checked || props.indeterminate}>
            <svg class={cn('shrink-0', cva(props.size, { small: 'h-2.5 w-2.5', medium: 'h-3 w-3', large: 'h-3.5 w-3.5' }, 'medium'))} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d={props.indeterminate ? ICON_PATHS.minus : ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </span>
      </span>
      <Show when={props.children}>
        <span class="text-sm text-foreground-default">{props.children}</span>
      </Show>
      <Show when={props.name && props.checked && !props.disabled}><input type="hidden" name={props.name} value={props.value || 'on'} /></Show>
    </label>
  );
}
