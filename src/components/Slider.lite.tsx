import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, bindControllerProps, type SliderSnapshot } from './utils';

export interface SliderProps {
  id?: string;
  name?: string;
  value?: number;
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
    <div class={cn('flex w-full flex-col gap-2', props.className)}>
      <Show when={(props.showLabel && props.snapshot.resolvedLabel !== '') || props.showValue}>
        <div class="flex items-center justify-between gap-2">
          <Show when={props.showLabel && props.snapshot.resolvedLabel !== ''}>
            <label for={props.id} class="flex items-center gap-1 text-sm font-medium text-foreground-default">
              {props.snapshot.resolvedLabel}
              <Show when={props.required}><span aria-hidden="true" class="text-destructive-default">*</span></Show>
            </label>
          </Show>
          <Show when={props.showValue}>
            <span class="ml-auto text-sm font-medium text-foreground-muted">{props.snapshot.displayValue}</span>
          </Show>
        </div>
      </Show>
      <div class={cn('relative flex h-5 w-full items-center rounded-full', props.disabled && 'opacity-50')}>
        <div class={cn('absolute inset-x-0 h-1.5 rounded-full bg-background-muted', props.trackClassName)} />
        <div
          class={cn('absolute left-0 h-1.5 rounded-full bg-primary-default', props.indicatorClassName)}
          style={props.snapshot.barStyle}
        />
        <input
          id={props.id} name={props.name} type="range" min={props.min} max={props.max} step={props.step}
          value={props.value} disabled={props.disabled} required={props.required}
          aria-label={props.snapshot.resolvedLabel || props.ariaLabel}
          aria-invalid={props.snapshot.hasError || undefined}
          aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
          class="peer absolute inset-0 z-10 h-5 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          onInput={(event) => !props.disabled && props.onValueChange && props.onValueChange(Number(event.target.value))}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
        />
        <div
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary-default bg-background-default shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring-primary"
          style={props.snapshot.thumbStyle}
        />
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('text-sm', props.snapshot.hasError ? 'text-kd-destructive-foreground' : 'text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}
