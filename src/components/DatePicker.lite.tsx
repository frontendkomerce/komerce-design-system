import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS, bindControllerProps, handleGridKeyDown, handleOverlayEscape, type DatePickerFormatArg, type DatePickerSnapshot } from './utils';

export interface DatePickerProps {
  id?: string; name?: string;
  mode?: 'single' | 'range' | 'month' | 'year';
  align?: 'left' | 'right';
  rightIcon?: any;
  editable?: boolean; open?: boolean;
  showLabel?: boolean; showHint?: boolean; required?: boolean; disabled?: boolean;
  error?: boolean; errorMessage?: string; validating?: boolean;
  /** @internal */ viewMode?: string; value?: number | string; month?: number; year?: number; today?: string; /** @internal */ selectedMonth?: number; /** @internal */ selectedYear?: number; /** @internal */ startMonth?: number; /** @internal */ startYear?: number; /** @internal */ endValue?: number; /** @internal */ endMonth?: number; /** @internal */ endYear?: number; /** @internal */ hoverValue?: number; /** @internal */ hoverMonth?: number; /** @internal */ hoverYear?: number; /** @internal */ focusedDay?: number; minYear?: number; maxYear?: number;
  yearGridTitle?: string; /** @internal */ inputText?: string; label?: string; placeholder?: string; hint?: string | ((date: DatePickerFormatArg) => string); displayValue?: string | ((date: DatePickerFormatArg) => string); className?: string; /** @internal */ snapshot?: DatePickerSnapshot;
  onValueChange?: (value: string) => void; onBlur?: (event?: unknown) => void;
  onSelect?: (val: number | { year: number; month: number; day: number }) => void; /** @internal */ onFocusedDayChange?: (val: number | { year: number; month: number; day: number }) => void; /** @internal */ onHoverDate?: (val: { year: number; month: number; day: number }) => void; onOpenChange?: (open: boolean) => void; /** @internal */ onMonthStep?: (delta: number) => void;
  /** @internal */ onGridSelect?: (value: number) => void; /** @internal */ onViewModeChange?: (mode: 'days' | 'months' | 'years') => void; onInputChange?: (text: string) => void;
}

export default function DatePicker(props: DatePickerProps) {
  useDefaultProps({ mode: 'single', align: 'left', editable: false, open: false, showLabel: true, showHint: false, required: false, disabled: false, error: false, errorMessage: '', validating: false,
    viewMode: '', value: 0, month: 0, year: 0, today: '', selectedMonth: 0, selectedYear: 0, startMonth: 0, startYear: 0, endValue: 0, endMonth: 0, endYear: 0, hoverValue: 0, hoverMonth: 0, hoverYear: 0, focusedDay: 0, minYear: 1904, maxYear: 0,
    yearGridTitle: 'Select Year', inputText: '', label: '', placeholder: 'Select a date', hint: '', displayValue: '', className: '',
  });
  return (
    <div class={cn('relative inline-flex flex-col items-start gap-2', props.editable ? 'w-60' : cva(props.mode, { single: 'w-48', range: 'w-60', month: 'w-48', year: 'w-48' }, 'w-48'), props.className)} onKeyDown={(event) => handleOverlayEscape(event, props.snapshot.isOpen, props.onOpenChange)}>
      <div class="relative inline-flex w-full flex-col items-start">
        <div class="flex w-full flex-col items-start gap-2">
          <Show when={props.snapshot.hasLabel}><span class="flex items-center gap-1 px-0.5 text-sm font-medium text-foreground-default">{props.snapshot.resolvedLabel}<Show when={props.required}><span aria-hidden="true" class="text-destructive-default">*</span></Show></span></Show>
          <Show when={props.snapshot.isInputMode}>
            <div data-floating-anchor class={cn('flex h-9 w-full items-center justify-between gap-2 rounded-kd-lg border py-1 pl-3 pr-1.5 shadow-xs transition-colors motion-reduce:transition-none', props.snapshot.isDisabled ? 'cursor-not-allowed border-border-default bg-background-muted opacity-50' : props.snapshot.hasError ? 'border-destructive-border bg-input-default ring-2 ring-focus-ring-error' : 'border-border-default bg-input-default focus-within:ring-2 focus-within:ring-focus-ring-primary')}>
              <input id={props.id} type="text" disabled={props.snapshot.isDisabled} aria-invalid={props.snapshot.hasError} aria-describedby={props.snapshot.showHintText ? props.id + '-hint' : undefined} aria-label={props.snapshot.resolvedLabel} value={props.snapshot.inputText} placeholder={props.placeholder} class="w-full bg-transparent text-sm text-foreground-default focus:outline-none disabled:cursor-not-allowed" onInput={(e) => !props.snapshot.isDisabled && props.onInputChange && props.onInputChange(e.target.value)} onBlur={(e) => !props.snapshot.isOpen && props.onBlur && props.onBlur(e)} />
              <button type="button" disabled={props.snapshot.isDisabled} aria-label="Toggle calendar" aria-expanded={props.snapshot.isOpen} class={cn('inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-kd-md hover:bg-background-muted disabled:cursor-not-allowed', props.snapshot.hasError ? 'text-kd-destructive-foreground' : 'text-foreground-default')} onClick={() => !props.snapshot.isDisabled && props.onOpenChange && props.onOpenChange(!props.snapshot.isOpen)}><svg aria-hidden="true" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.calendar} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
            </div>
          </Show>
          <Show when={!props.snapshot.isInputMode}>
            <button data-floating-anchor id={props.id} type="button" disabled={props.snapshot.isDisabled} aria-haspopup="dialog" aria-expanded={props.snapshot.isOpen} aria-invalid={props.snapshot.hasError} aria-describedby={props.snapshot.showHintText ? props.id + '-hint' : undefined} class={cn('flex h-9 w-full items-center justify-between gap-2 rounded-kd-lg border px-3 py-1 text-left shadow-xs transition-colors motion-reduce:transition-none focus:outline-none', props.snapshot.isDisabled ? 'cursor-not-allowed border-border-default bg-background-muted opacity-50' : props.snapshot.hasError ? 'border-destructive-border bg-input-default ring-2 ring-focus-ring-error' : 'border-border-default bg-input-default hover:bg-background-subtle focus-visible:ring-2 focus-visible:ring-focus-ring-primary')} onClick={() => !props.snapshot.isDisabled && props.onOpenChange && props.onOpenChange(!props.snapshot.isOpen)} onBlur={(e) => !props.snapshot.isOpen && props.onBlur && props.onBlur(e)}><span class={cn('truncate text-sm', props.snapshot.hasValue ? 'text-foreground-default' : 'text-foreground-muted')}>{props.snapshot.displayText}</span>{props.rightIcon}<Show when={!props.rightIcon}><svg aria-hidden="true" class={cn('h-4 w-4 shrink-0', props.snapshot.hasError ? 'text-kd-destructive-foreground' : 'text-foreground-default')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={props.snapshot.isOpen ? ICON_PATHS.chevronUp : ICON_PATHS.chevronDown} stroke-linecap="round" stroke-linejoin="round" /></svg></Show></button>
          </Show>
        </div>
        <div role="dialog" data-floating={props.align === 'right' ? 'bottom-end' : 'bottom-start'} aria-label={props.snapshot.resolvedLabel || 'Calendar'} class={cn('absolute top-full z-50 mt-2 flex shrink-0 flex-col gap-3 rounded-kd-xl border border-border-default bg-background-default p-3 font-normal shadow-md', props.align === 'right' ? 'right-0' : 'left-0', props.snapshot.isGridMode ? 'w-[287px]' : props.snapshot.isRangeMode ? 'w-max' : 'w-[250px]', props.snapshot.isOpen ? 'flex' : 'hidden')} onMouseLeave={() => props.onHoverDate && props.onHoverDate({ year: 0, month: 0, day: 0 })}>
          <Show when={props.snapshot.isGridMode}>
            <div class="flex w-full items-center justify-between gap-2">
              <button type="button" aria-label="Previous" disabled={!props.snapshot.canStepPrev} class={cn('inline-flex h-6 w-6 items-center justify-center rounded-kd-md text-foreground-muted hover:bg-background-muted hover:text-foreground-default disabled:cursor-not-allowed disabled:opacity-40', !props.snapshot.canStepPrev && 'cursor-not-allowed opacity-40')} onClick={() => props.snapshot.canStepPrev && props.onMonthStep && props.onMonthStep(-1)}><svg aria-hidden="true" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronLeft} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
              <button type="button" class="text-xs font-medium text-foreground-default hover:underline" onClick={() => props.onViewModeChange && props.onViewModeChange(props.snapshot.viewMode === 'months' ? 'years' : 'days')}>{props.snapshot.gridTitle}</button>
              <button type="button" aria-label="Next" disabled={!props.snapshot.canStepNext} class={cn('inline-flex h-6 w-6 items-center justify-center rounded-kd-md text-foreground-muted hover:bg-background-muted hover:text-foreground-default disabled:cursor-not-allowed disabled:opacity-40', !props.snapshot.canStepNext && 'cursor-not-allowed opacity-40')} onClick={() => props.snapshot.canStepNext && props.onMonthStep && props.onMonthStep(1)}><svg aria-hidden="true" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
            </div>
            <div class="grid grid-cols-3 gap-x-1.5 gap-y-2.5 rounded-kd-lg border border-border-subtle bg-background-default p-2 shadow-xs">
              <For each={props.snapshot.gridEntries}>{(item) => (<button key={item.key} type="button" disabled={item.disabled} aria-pressed={item.isSelected} class={cn('flex h-8 w-full items-center justify-center rounded-kd-md px-3 text-xs transition-colors motion-reduce:transition-none', item.disabled ? 'cursor-not-allowed text-foreground-muted opacity-40' : item.isSelected ? 'bg-primary-default font-medium text-kd-primary-foreground shadow-xs' : 'font-normal text-foreground-default hover:bg-background-muted')} onClick={() => !item.disabled && props.onGridSelect && props.onGridSelect(item.value)}>{item.label}</button>)}</For>
            </div>
          </Show>
          <Show when={!props.snapshot.isGridMode}>
            <div class="flex flex-col gap-4 sm:flex-row">
              <For each={props.snapshot.panels}>{(panel) => (
                <div key={panel.key} class="flex w-[224px] flex-col gap-3">
                  <div class="flex h-8 w-full items-center justify-between gap-1.5">
                    <button type="button" aria-label="Previous month" disabled={!props.snapshot.canStepPrev} class={cn('inline-flex h-8 w-8 items-center justify-center rounded-kd-md text-foreground-default hover:bg-background-muted disabled:cursor-not-allowed disabled:opacity-40', !panel.showPrev && 'invisible', !props.snapshot.canStepPrev && 'cursor-not-allowed opacity-40')} onClick={() => props.snapshot.canStepPrev && props.onMonthStep && props.onMonthStep(-1)}><svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronLeft} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
                    <Show when={props.snapshot.isRangeMode}><span id={panel.labelId} class="text-sm font-medium text-foreground-default">{panel.monthLabel}</span></Show>
                    <Show when={!props.snapshot.isRangeMode}>
                      <div id={panel.labelId} class="flex items-center gap-1.5">
                        <button type="button" aria-label={panel.monthShortLabel + ', select month'} class="inline-flex h-8 items-center gap-1.5 rounded-kd-lg border border-border-default bg-background-default px-2.5 text-xs font-medium text-foreground-default shadow-xs hover:bg-background-muted" onClick={() => props.onViewModeChange && props.onViewModeChange('months')}><span>{panel.monthShortLabel}</span><svg aria-hidden="true" class="h-3.5 w-3.5 text-foreground-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronDown} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
                        <button type="button" aria-label={panel.yearLabel + ', select year'} class="inline-flex h-8 items-center gap-1.5 rounded-kd-lg border border-border-default bg-background-default px-2.5 text-xs font-medium text-foreground-default shadow-xs hover:bg-background-muted" onClick={() => props.onViewModeChange && props.onViewModeChange('years')}><span>{panel.yearLabel}</span><svg aria-hidden="true" class="h-3.5 w-3.5 text-foreground-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronDown} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
                      </div>
                    </Show>
                    <button type="button" aria-label="Next month" disabled={!props.snapshot.canStepNext} class={cn('inline-flex h-8 w-8 items-center justify-center rounded-kd-md text-foreground-default hover:bg-background-muted disabled:cursor-not-allowed disabled:opacity-40', !panel.showNext && 'invisible', !props.snapshot.canStepNext && 'cursor-not-allowed opacity-40')} onClick={() => props.snapshot.canStepNext && props.onMonthStep && props.onMonthStep(1)}><svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" /></svg></button>
                  </div>
                  <div role="grid" aria-labelledby={panel.labelId} class="flex flex-col gap-1.5" onKeyDown={(event) => handleGridKeyDown(event, panel, props.onFocusedDayChange, props.onSelect)}>
                    <div role="row" class="grid grid-cols-7"><For each={props.snapshot.weekdays}>{(weekday) => <span key={weekday} role="columnheader" class="flex h-5 w-8 items-center justify-center text-xs font-normal text-foreground-muted">{weekday}</span>}</For></div>
                    <For each={panel.rows}>{(row) => (<div key={row.key} role="row" class="grid grid-cols-7"><For each={row.cells}>{(cell) => (<button key={cell.key} type="button" role="gridcell" aria-selected={cell.isSelected} tabIndex={cell.tabIndex} data-day={cell.isOutside ? undefined : cell.day} class={cn('flex h-8 w-8 items-center justify-center rounded-kd-md text-xs transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary', cell.isRangeStart && 'rounded-l-kd-md', cell.isRangeEnd && 'rounded-r-kd-md', cell.isSelected ? 'bg-primary-default font-medium text-kd-primary-foreground' : cell.isInRange ? 'bg-primary-subtle font-normal text-foreground-default hover:bg-background-muted' : cell.isToday ? 'bg-background-muted font-normal text-foreground-default' : cell.isOutside ? 'font-normal text-foreground-muted hover:bg-background-muted' : 'font-normal text-foreground-default hover:bg-background-muted')} onMouseEnter={() => props.onHoverDate && props.onHoverDate({ year: cell.year, month: cell.month, day: cell.day })} onClick={() => props.onSelect && props.onSelect({ year: cell.year, month: cell.month, day: cell.day })}>{cell.day}</button>)}</For></div>)}</For>
                  </div>
                </div>
              )}</For>
            </div>
          </Show>
        </div>
      </div>
      <Show when={props.snapshot.showHintText}><span id={props.id + '-hint'} class={cn('px-0.5 text-xs', props.snapshot.hasError ? 'text-kd-destructive-foreground' : 'text-foreground-muted')}>{props.snapshot.resolvedHint}</span></Show>
      <Show when={props.name}><input type="hidden" name={props.name} value={props.snapshot.formValue} /></Show>
    </div>
  );
}
