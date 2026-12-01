import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, handleOtpInputEvent, handleOtpKeyDownEvent, handleOtpPasteEvent, bindControllerProps, type OtpSnapshot } from './utils';

export interface InputOTPProps {
  value?: string;
  /** Initial value when uncontrolled. */ defaultValue?: string;
  length?: number;
  id?: string;
  name?: string;
  label?: string;
  hint?: string | ((value: string) => string);
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  disabled?: boolean;
  required?: boolean;
  showLabel?: boolean;
  showHint?: boolean;
  className?: string; /** @internal */ snapshot?: OtpSnapshot;
  onValueChange?: (value: string) => void;
  onChange?: (value: string) => void;
  onBlur?: (event: unknown) => void;
}

export default function InputOTP(props: InputOTPProps) {
  useDefaultProps({
    value: '', length: 6, label: '',
    hint: '', error: false, errorMessage: '', validating: false,
    disabled: false, required: false, showLabel: true, showHint: true, className: '',
  });

  return (
    <div data-kd id={props.id} class={cn('kd:flex kd:w-full kd:flex-col kd:gap-3', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <span class="kd:flex kd:items-center kd:gap-2 kd:text-sm kd:font-medium kd:text-foreground-default">
          {props.label}
          <Show when={props.required}>
            <span aria-hidden="true" class="kd:text-destructive-default">*</span>
          </Show>
        </span>
      </Show>
      <div
        class="kd:flex kd:max-w-full kd:flex-wrap kd:items-center kd:gap-2 kd:sm:gap-2.5"
        role="group"
        aria-label={props.label}
        onPaste={(event) => !props.disabled && handleOtpPasteEvent(event, props.length || 6, props.onValueChange || props.onChange)}
      >
        <For each={props.snapshot.digits}>
          {(digit) => (
            <input
              key={digit.index}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxlength="1"
              value={digit.char}
              disabled={props.disabled}
              aria-label={props.label + ' digit ' + (digit.index + 1)}
              aria-invalid={props.snapshot.hasError}
              aria-required={props.required || undefined}
              aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
              class={cn(
                'kd:h-9 kd:w-9 kd:shrink-0 kd:rounded-kd-md kd:border kd:bg-background-default kd:text-center kd:text-base kd:font-medium kd:text-foreground-default kd:shadow-sm kd:outline-none kd:transition-colors kd:motion-reduce:transition-none kd:disabled:cursor-not-allowed kd:disabled:opacity-50 kd:sm:h-10 kd:sm:w-10 kd:sm:text-sm',
                props.snapshot.hasError
                  ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error'
                  : 'kd:border-border-default kd:focus:border-primary-border-emphasis kd:focus:ring-2 kd:focus:ring-focus-ring-primary'
              )}
              onKeyDown={(event) => !props.disabled && handleOtpKeyDownEvent(event, digit.index, props.value, props.length || 6, props.onValueChange || props.onChange)}
              onInput={(event) => !props.disabled && handleOtpInputEvent(event, digit.index, props.value, props.length || 6, props.onValueChange || props.onChange)}
              onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
            />
          )}
        </For>
      </div>
      <Show when={props.name}><input type="hidden" name={props.name} value={props.value || ''} disabled={props.disabled} /></Show>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm kd:font-normal', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>
          {props.snapshot.helpText}
        </span>
      </Show>
    </div>
  );
}
