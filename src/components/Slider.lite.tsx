import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, bindControllerProps, type SliderSnapshot } from './utils';

export interface SliderProps {
  id?: string;
  name?: string;
  value?: number;
  /** Initial value when uncontrolled. */ defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string | ((value: number) => string);
  showLabel?: boolean;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  hint?: string | ((value: number) => string);
  showHint?: boolean;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  trackClassName?: string;
  indicatorClassName?: string;
  className?: string; /** @internal */ snapshot?: SliderSnapshot;
  onValueChange?: (value: number) => void;
  onBlur?: (event: unknown) => void;
}

export default function Slider(props: SliderProps) {
  useDefaultProps({ value: 0, min: 0, max: 100, step: 1,
    label: '', showLabel: true, showValue: false, hint: '', showHint: true,
    required: false, error: false, errorMessage: '', validating: false,
    disabled: false, ariaLabel: 'Slider', trackClassName: '', indicatorClassName: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-2', props.className)}>
      <Show when={(props.showLabel && props.snapshot.resolvedLabel !== '') || props.showValue}>
        <div class="kd:flex kd:items-center kd:justify-between kd:gap-2">
          <Show when={props.showLabel && props.snapshot.resolvedLabel !== ''}>
            <label for={props.id} class="kd:flex kd:items-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
              {props.snapshot.resolvedLabel}
              <Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show>
            </label>
          </Show>
          <Show when={props.showValue}>
            <span class="kd:ml-auto kd:text-sm kd:font-medium kd:text-foreground-muted">{props.snapshot.displayValue}</span>
          </Show>
        </div>
      </Show>
      <div class={cn('kd:relative kd:flex kd:h-5 kd:w-full kd:items-center kd:rounded-full', props.disabled && 'kd:opacity-50')}>
        <div class={cn('kd:absolute kd:inset-x-0 kd:h-1.5 kd:rounded-full kd:bg-background-muted', props.trackClassName)} />
        <div
          class={cn('kd:absolute kd:left-0 kd:h-1.5 kd:rounded-full kd:bg-primary-default', props.indicatorClassName)}
          style={props.snapshot.barStyle}
        />
        <input
          id={props.id} name={props.name} type="range" min={props.min} max={props.max} step={props.step}
          value={props.value} disabled={props.disabled} required={props.required}
          aria-label={props.snapshot.resolvedLabel || props.ariaLabel}
          aria-invalid={props.snapshot.hasError || undefined}
          aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
          class="kd:peer kd:absolute kd:inset-0 kd:z-10 kd:h-5 kd:w-full kd:cursor-pointer kd:opacity-0 kd:disabled:cursor-not-allowed"
          onInput={(event) => !props.disabled && props.onValueChange && props.onValueChange(Number(event.target.value))}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
        />
        <div
          aria-hidden="true"
          class="kd:pointer-events-none kd:absolute kd:top-1/2 kd:h-5 kd:w-5 kd:-translate-x-1/2 kd:-translate-y-1/2 kd:rounded-full kd:border kd:border-primary-default kd:bg-background-default kd:shadow-sm kd:peer-focus-visible:ring-2 kd:peer-focus-visible:ring-focus-ring-primary"
          style={props.snapshot.thumbStyle}
        />
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}
