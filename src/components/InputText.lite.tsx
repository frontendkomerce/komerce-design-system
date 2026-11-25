import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, handleTextInput, ICON_PATHS, bindControllerProps, type InputSnapshot } from './utils';

export interface InputTextProps {
  value?: string; defaultValue?: string; name?: string; id?: string;
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
  label?: string; placeholder?: string; autoComplete?: string; hint?: string | ((value: string) => string); error?: boolean; errorMessage?: string;
  validating?: boolean; disabled?: boolean; readOnly?: boolean; required?: boolean;
  showLabel?: boolean; showHint?: boolean; showCharacterCount?: boolean; maxLength?: number;
  showLeftIcon?: boolean; showRightIcon?: boolean; leftIcon?: any; rightIcon?: any; className?: string; /** @internal */ snapshot?: InputSnapshot;
  onValueChange?: (value: string) => void; onChange?: (event: unknown) => void;
  onBlur?: (event: unknown) => void; onFocus?: (event: unknown) => void;
}

export default function InputText(props: InputTextProps) {
  useDefaultProps({
    value: '', defaultValue: '', type: 'text', label: '',
    placeholder: '', hint: '', error: false, errorMessage: '', validating: false,
    disabled: false, readOnly: false, required: false, showLabel: true, showHint: true, showCharacterCount: false,
    maxLength: 200, showLeftIcon: false, showRightIcon: false, className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-3', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <label for={props.id} class="kd:flex kd:items-center kd:gap-2 kd:text-sm kd:font-medium kd:text-foreground-default">
          {props.label}
          <Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show>
        </label>
      </Show>
      <div
        class={cn(
          'kd:flex kd:items-center kd:gap-3 kd:rounded-kd-lg kd:border kd:px-3 kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none',
          props.disabled
            ? 'kd:border-border-default kd:bg-background-muted kd:cursor-not-allowed kd:opacity-50'
            : props.snapshot.hasError
              ? 'kd:border-destructive-border kd:bg-background-default kd:ring-2 kd:ring-focus-ring-error'
              : 'kd:border-border-default kd:bg-background-default kd:focus-within:border-primary-border-emphasis kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary'
        )}
      >
        <Show when={props.leftIcon}>
          <span class={cn('kd:inline-flex kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.leftIcon}</span>
        </Show>
        <Show when={props.showLeftIcon && !props.leftIcon}>
          <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.search} stroke-linecap="round" /></svg>
        </Show>
        <input
          id={props.id} name={props.name} type={props.type} value={props.value}
          placeholder={props.placeholder} autoComplete={props.autoComplete} maxLength={props.maxLength} disabled={props.disabled} readOnly={props.readOnly} required={props.required}
          aria-invalid={props.snapshot.hasError} aria-busy={props.snapshot.isValidating || undefined}
          aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
          class="kd:h-9 kd:w-full kd:bg-transparent kd:text-base kd:text-foreground-default kd:outline-none kd:placeholder:text-foreground-subtle kd:disabled:cursor-not-allowed"
          onInput={(event) => handleTextInput(event, props.disabled, props.onValueChange, props.onChange)}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
          onFocus={(event) => !props.disabled && props.onFocus && props.onFocus(event)}
        />
        <Show when={props.snapshot.isValidating}>
          <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0 kd:animate-spin kd:text-foreground-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={ICON_PATHS.loader} stroke-linecap="round" /></svg>
        </Show>
        <Show when={!props.snapshot.isValidating && props.rightIcon}>
          <span class={cn('kd:inline-flex kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.rightIcon}</span>
        </Show>
        <Show when={!props.snapshot.isValidating && props.showRightIcon && !props.rightIcon}>
          <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.checkCircle} stroke-linecap="round" stroke-linejoin="round" /></svg>
        </Show>
      </div>
      <Show when={((props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '') || props.showCharacterCount}>
        <div class="kd:flex kd:items-start kd:justify-between kd:gap-2.5">
          <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
            <span id={props.id + '-hint'} class={cn('kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.helpText}</span>
          </Show>
          <Show when={props.showCharacterCount}>
            <span class={cn('kd:ml-auto kd:shrink-0 kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.countText}</span>
          </Show>
        </div>
      </Show>
    </div>
  );
}
