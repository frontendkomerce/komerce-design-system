import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps, handleOverlayEscape, type TimePickerFormatArg, type TimePickerSnapshot } from './utils';

export interface TimePickerProps {
  id?: string; name?: string; mode?: 'single' | 'range'; value?: string; defaultValue?: string; editable?: boolean; /** @internal */ inputText?: string;
  format?: 'HH:mm' | 'HH:mm:ss'; use12Hours?: boolean; hourStep?: number; minuteStep?: number; secondStep?: number; stepMinute?: number;
  minTime?: string; maxTime?: string; disabledTime?: (time: { hour: number; minute: number; second: number; iso: string }) => boolean;
  label?: string; showLabel?: boolean; placeholder?: string; hint?: string | ((time: TimePickerFormatArg) => string); showHint?: boolean;
  required?: boolean; disabled?: boolean; error?: boolean; errorMessage?: string; validating?: boolean; open?: boolean; /** Initial open state when uncontrolled. */ defaultOpen?: boolean; className?: string;
  selectedHour?: number; selectedMinute?: number; selectedSecond?: number; selectedPeriod?: 'AM' | 'PM';
  /** @internal */ endHour?: number; /** @internal */ endMinute?: number; /** @internal */ endSecond?: number; /** @internal */ endPeriod?: 'AM' | 'PM'; /** @internal */ snapshot?: TimePickerSnapshot;
  onOpenChange?: (open: boolean) => void; onValueChange?: (value: string) => void; onBlur?: (event?: unknown) => void;
  onHourSelect?: (hour: number | { value: number; end?: boolean }) => void; onMinuteSelect?: (minute: number | { value: number; end?: boolean }) => void; onSecondSelect?: (second: number | { value: number; end?: boolean }) => void; onPeriodSelect?: (period: 'AM' | 'PM' | { value: 'AM' | 'PM'; end?: boolean }) => void; onInputChange?: (text: string) => void;
}

export default function TimePicker(props: TimePickerProps) {
  useDefaultProps({ mode: 'single', value: '', defaultValue: '', editable: false, inputText: '',
    format: 'HH:mm', use12Hours: false, hourStep: 1, minuteStep: 1, secondStep: 1, stepMinute: 1, minTime: '', maxTime: '',
    label: '', showLabel: true, placeholder: 'Select time', hint: '', showHint: false,
    required: false, disabled: false, error: false, errorMessage: '', validating: false, open: false, className: '',
    selectedHour: 0, selectedMinute: 0, selectedSecond: 0, selectedPeriod: 'AM', endHour: 0, endMinute: 0, endSecond: 0, endPeriod: 'AM',
  });
  return (
    <div data-kd class={cn('kd:relative kd:inline-flex kd:flex-col kd:items-start kd:gap-2', props.className)} onKeyDown={(event) => handleOverlayEscape(event, props.snapshot.isOpen, props.onOpenChange)}>
      <div data-floating-root class="kd:relative kd:inline-flex kd:flex-col kd:items-start">
        <div class={cn('kd:flex kd:flex-col kd:items-start kd:gap-2', props.snapshot.isRangeMode ? 'kd:w-56' : props.editable ? 'kd:w-48' : 'kd:w-44')}>
          <Show when={props.snapshot.hasLabel}>
            <span class="kd:flex kd:items-center kd:gap-1 kd:px-0.5 kd:text-sm kd:font-medium kd:text-foreground-default">{props.snapshot.resolvedLabel}<Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show></span>
          </Show>
          <Show when={props.snapshot.isInputMode}>
            <div data-floating-anchor class={cn('kd:flex kd:h-9 kd:w-full kd:items-center kd:justify-between kd:gap-2 kd:rounded-kd-lg kd:border kd:py-1 kd:pl-3 kd:pr-1.5 kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none', props.snapshot.isDisabled ? 'kd:cursor-not-allowed kd:border-border-default kd:bg-background-muted kd:opacity-50' : props.snapshot.hasError ? 'kd:border-destructive-border kd:bg-input-default kd:ring-2 kd:ring-focus-ring-error' : 'kd:border-border-default kd:bg-input-default kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary')}>
              <input id={props.id} type="text" disabled={props.snapshot.isDisabled} aria-invalid={props.snapshot.hasError} aria-describedby={props.snapshot.showHintText ? props.id + '-hint' : undefined} aria-label={props.snapshot.resolvedLabel} value={props.snapshot.inputText} placeholder={props.placeholder} class="kd:w-full kd:bg-transparent kd:text-base kd:text-foreground-default kd:focus:outline-none kd:disabled:cursor-not-allowed" onInput={(e) => !props.snapshot.isDisabled && props.onInputChange && props.onInputChange(e.target.value)} onBlur={(e) => !props.snapshot.isOpen && props.onBlur && props.onBlur(e)} />
              <button type="button" disabled={props.snapshot.isDisabled} aria-label="Toggle time picker" aria-expanded={props.snapshot.isOpen} class={cn('kd:inline-flex kd:h-6 kd:w-6 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-md kd:hover:bg-background-muted kd:disabled:cursor-not-allowed', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-default')} onClick={() => !props.snapshot.isDisabled && props.onOpenChange && props.onOpenChange(!props.snapshot.isOpen)}><svg aria-hidden="true" class="kd:h-3.5 kd:w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.clock} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
            </div>
          </Show>
          <Show when={!props.snapshot.isInputMode}>
            <button data-floating-anchor id={props.id} type="button" disabled={props.snapshot.isDisabled} aria-haspopup="dialog" aria-expanded={props.snapshot.isOpen} aria-invalid={props.snapshot.hasError} aria-describedby={props.snapshot.showHintText ? props.id + '-hint' : undefined} class={cn('kd:flex kd:h-9 kd:w-full kd:items-center kd:justify-between kd:gap-2 kd:rounded-kd-lg kd:border kd:px-3 kd:py-1 kd:text-left kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none kd:focus:outline-none', props.snapshot.isDisabled ? 'kd:cursor-not-allowed kd:border-border-default kd:bg-background-muted kd:opacity-50' : props.snapshot.hasError ? 'kd:border-destructive-border kd:bg-input-default kd:ring-2 kd:ring-focus-ring-error' : 'kd:border-border-default kd:bg-input-default kd:hover:bg-background-subtle kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary')} onClick={() => !props.snapshot.isDisabled && props.onOpenChange && props.onOpenChange(!props.snapshot.isOpen)} onBlur={(e) => !props.snapshot.isOpen && props.onBlur && props.onBlur(e)}>
              <span class={cn('kd:truncate kd:text-base', props.snapshot.hasValue ? 'kd:text-foreground-default' : 'kd:text-foreground-muted')}>{props.snapshot.displayText}</span>
              <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-default')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.clock || ICON_PATHS.circle} stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </Show>
        </div>
        <div role="dialog" data-floating="bottom-start" aria-label={props.snapshot.resolvedLabel || 'Time Picker'} class={cn('kd:absolute kd:left-0 kd:top-full kd:z-50 kd:mt-2 kd:flex kd:max-h-60 kd:divide-x kd:divide-border-subtle kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1 kd:shadow-md', props.snapshot.isOpen ? 'kd:flex' : 'kd:hidden')}>
          <For each={props.snapshot.panels}>{(panel) => (
            <div key={panel.key} data-range-panel={panel.key} class="kd:flex kd:flex-col">
              <Show when={props.snapshot.isRangeMode}><span class="kd:border-b kd:border-border-subtle kd:px-2 kd:py-1 kd:text-center kd:text-xs kd:font-semibold kd:text-foreground-default">{panel.label}</span></Show>
              <div class="kd:flex kd:divide-x kd:divide-border-subtle">
                <div class="kd:flex kd:max-h-52 kd:w-14 kd:flex-col kd:gap-1 kd:overflow-y-auto kd:p-1">
                  <span class="kd:text-center kd:text-xs kd:font-semibold kd:text-foreground-muted">HR</span>
                  <For each={panel.hourOptions}>{(item) => (<button key={item.label} type="button" disabled={item.disabled} aria-disabled={item.disabled} aria-pressed={item.isSelected} class={cn('kd:flex kd:h-7 kd:w-full kd:items-center kd:justify-center kd:rounded-kd-md kd:text-xs kd:transition-colors kd:motion-reduce:transition-none', item.disabled ? 'kd:cursor-not-allowed kd:text-foreground-muted kd:opacity-35' : item.isSelected ? 'kd:bg-primary-default kd:font-medium kd:text-kd-primary-foreground' : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted')} onClick={() => !item.disabled && props.onHourSelect && props.onHourSelect(item.selectValue)}>{item.label}</button>)}</For>
                </div>
                <div class="kd:flex kd:max-h-52 kd:w-14 kd:flex-col kd:gap-1 kd:overflow-y-auto kd:p-1">
                  <span class="kd:text-center kd:text-xs kd:font-semibold kd:text-foreground-muted">MIN</span>
                  <For each={panel.minuteOptions}>{(item) => (<button key={item.label} type="button" disabled={item.disabled} aria-disabled={item.disabled} aria-pressed={item.isSelected} class={cn('kd:flex kd:h-7 kd:w-full kd:items-center kd:justify-center kd:rounded-kd-md kd:text-xs kd:transition-colors kd:motion-reduce:transition-none', item.disabled ? 'kd:cursor-not-allowed kd:text-foreground-muted kd:opacity-35' : item.isSelected ? 'kd:bg-primary-default kd:font-medium kd:text-kd-primary-foreground' : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted')} onClick={() => !item.disabled && props.onMinuteSelect && props.onMinuteSelect(item.selectValue)}>{item.label}</button>)}</For>
                </div>
                <Show when={props.snapshot.format === 'HH:mm:ss'}>
                  <div class="kd:flex kd:max-h-52 kd:w-14 kd:flex-col kd:gap-1 kd:overflow-y-auto kd:p-1">
                    <span class="kd:text-center kd:text-xs kd:font-semibold kd:text-foreground-muted">SEC</span>
                    <For each={panel.secondOptions}>{(item) => (<button key={item.label} type="button" disabled={item.disabled} aria-disabled={item.disabled} aria-pressed={item.isSelected} class={cn('kd:flex kd:h-7 kd:w-full kd:items-center kd:justify-center kd:rounded-kd-md kd:text-xs kd:transition-colors kd:motion-reduce:transition-none', item.disabled ? 'kd:cursor-not-allowed kd:text-foreground-muted kd:opacity-35' : item.isSelected ? 'kd:bg-primary-default kd:font-medium kd:text-kd-primary-foreground' : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted')} onClick={() => !item.disabled && props.onSecondSelect && props.onSecondSelect(item.selectValue)}>{item.label}</button>)}</For>
                  </div>
                </Show>
                <Show when={props.snapshot.use12Hours}>
                  <div class="kd:flex kd:max-h-52 kd:w-14 kd:flex-col kd:gap-1 kd:overflow-y-auto kd:p-1">
                    <span class="kd:text-center kd:text-xs kd:font-semibold kd:text-foreground-muted">AM/PM</span>
                    <For each={panel.periodOptions}>{(item) => (<button key={item.label} type="button" disabled={item.disabled} aria-disabled={item.disabled} aria-pressed={item.isSelected} class={cn('kd:flex kd:h-7 kd:w-full kd:items-center kd:justify-center kd:rounded-kd-md kd:text-xs kd:transition-colors kd:motion-reduce:transition-none', item.disabled ? 'kd:cursor-not-allowed kd:text-foreground-muted kd:opacity-35' : item.isSelected ? 'kd:bg-primary-default kd:font-medium kd:text-kd-primary-foreground' : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted')} onClick={() => !item.disabled && props.onPeriodSelect && props.onPeriodSelect(item.selectValue)}>{item.label}</button>)}</For>
                  </div>
                </Show>
              </div>
            </div>
          )}</For>
        </div>
      </div>
      <Show when={props.snapshot.showHintText}><span id={props.id + '-hint'} class={cn('kd:px-0.5 kd:text-xs', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.resolvedHint}</span></Show>
      <Show when={props.name}><input type="hidden" name={props.name} value={props.snapshot.formValue} disabled={props.disabled} /></Show>
    </div>
  );
}
