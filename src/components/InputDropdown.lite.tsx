import { useDefaultProps, Show, For } from '@builder.io/mitosis';
import { cn, handleDropdownKeyDown, handleListboxClick, removeChipValue, ICON_PATHS, bindControllerProps, type DropdownSnapshot } from './utils';

export interface InputDropdownProps {
  open?: boolean; /** Initial open state when uncontrolled. */ defaultOpen?: boolean; value?: string; /** Initial value when uncontrolled. */ defaultValue?: string; values?: string[]; defaultValues?: string[]; multiple?: boolean; maxSelected?: number; maxSelectedHint?: string; maxVisibleChips?: number;
  closeOnSelect?: boolean; displayValue?: string | ((value: string) => string);
  displayValues?: Array<{ value: string; label: string }> | ((values: string[]) => Array<{ value: string; label: string }>);
  searchQuery?: string; searchPlaceholder?: string; searchLabel?: string; /** Automatically filter projected option items locally by searchQuery (default true; set false for server-side search). */ filterLocal?: boolean; id?: string; name?: string;
  label?: string; placeholder?: string; hint?: string | ((value: string) => string); error?: boolean; errorMessage?: string; validating?: boolean;
  disabled?: boolean; required?: boolean; showLabel?: boolean; showHint?: boolean;
  showSearch?: boolean; prefix?: any; suffix?: any; showLeftIcon?: boolean; showRightIcon?: boolean; leftIcon?: any; rightIcon?: any;
  children?: any; className?: string; /** @internal */ snapshot?: DropdownSnapshot;
  onValueChange?: (value: string) => void; onValuesChange?: (values: string[]) => void; onRemoveValue?: (value: string) => void;
  onSelect?: (value: string) => void; onSearchChange?: (value: string) => void; onOpenChange?: (open: boolean) => void; onBlur?: (event: unknown) => void;
}

export default function InputDropdown(props: InputDropdownProps) {
  useDefaultProps({
    open: false, value: '', multiple: false, maxSelected: 0, maxSelectedHint: '', displayValue: '', searchQuery: '', searchPlaceholder: 'Search', searchLabel: 'Search options', filterLocal: true,
    label: '', placeholder: 'Select option', hint: '', error: false, errorMessage: '', validating: false, disabled: false,
    required: false, showLabel: true, showHint: false, showSearch: true, showLeftIcon: false, showRightIcon: true, className: '',
  });

  return (
    <div data-kd role="group" id={props.id} class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)} onKeyDown={(event) => handleDropdownKeyDown(event, event.currentTarget, Boolean(props.open), props.onOpenChange)}>
      <Show when={props.name}>
        <Show when={!props.multiple}><input type="hidden" name={props.name} value={props.value} disabled={props.disabled} /></Show>
        <Show when={props.multiple}><For each={props.snapshot.selectedChips}>{(chip) => <input key={chip.value} type="hidden" name={props.name} value={chip.value} disabled={props.disabled} />}</For></Show>
      </Show>
      <Show when={props.showLabel && props.label !== ''}><span class="kd:flex kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:text-sm kd:font-medium kd:text-foreground-default">{props.label}<Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show></span></Show>
      <div data-floating-root class="kd:relative kd:w-full">
        <div data-floating-anchor class={cn('kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-between kd:gap-1.5 kd:rounded-kd-lg kd:border kd:px-3 kd:shadow-sm kd:transition-colors kd:motion-reduce:transition-none', props.snapshot.isChipsWrapped ? 'kd:min-h-9 kd:flex-wrap kd:py-1.5' : 'kd:h-9 kd:flex-nowrap', props.disabled ? 'kd:cursor-not-allowed kd:opacity-50 kd:bg-background-muted kd:border-border-default' : cn('kd:bg-background-default kd:hover:bg-background-subtle', props.snapshot.hasError ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error' : props.snapshot.isOpen ? 'kd:border-primary-border-emphasis kd:ring-2 kd:ring-focus-ring-primary' : 'kd:border-border-default kd:focus-within:border-primary-border-emphasis kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary'))}>
          <Show when={props.multiple && props.snapshot.selectedChips.length > 0}>
            <div data-kd-chips data-wrapped={props.snapshot.isChipsWrapped ? 'true' : undefined} data-fixed-limit={props.snapshot.hasFixedChipLimit ? 'true' : undefined} class={cn('kd:flex kd:items-center kd:gap-1', props.snapshot.isChipsWrapped ? 'kd:flex-wrap' : 'kd:min-w-0 kd:flex-nowrap kd:overflow-hidden')}>
              <For each={props.snapshot.visibleChips}>{(chip) => <span key={chip.value} data-kd-chip data-chip-label={chip.label} class="kd:inline-flex kd:min-w-0 kd:max-w-[140px] kd:items-center kd:gap-1 kd:rounded-kd-sm kd:bg-background-muted kd:px-1.5 kd:py-0.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:[&[hidden]]:hidden"><span class="kd:truncate">{chip.label}</span><button type="button" disabled={props.disabled} aria-label={'Remove ' + chip.label} class="kd:inline-flex kd:h-3.5 kd:w-3.5 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-xs kd:text-foreground-muted kd:hover:text-foreground-default kd:focus:outline-none" onClick={(event) => { event.stopPropagation(); removeChipValue(props.disabled, props.onRemoveValue, chip.value); }}>×</button></span>}</For>
            </div>
            <span data-kd-chip-more hidden={props.snapshot.hiddenChipCount === 0} class="kd:group/more kd:relative kd:inline-flex kd:shrink-0 kd:[&[hidden]]:hidden"><button type="button" disabled={props.disabled} title={props.snapshot.hiddenChipLabels} aria-label={props.snapshot.hiddenChipCount + ' more selected: ' + props.snapshot.hiddenChipLabels} onClick={() => !props.disabled && props.onOpenChange && props.onOpenChange(!props.open)} class="kd:inline-flex kd:items-center kd:rounded-kd-sm kd:bg-background-muted kd:px-1.5 kd:py-0.5 kd:text-xs kd:font-medium kd:text-foreground-muted kd:hover:text-foreground-default kd:focus:outline-none">{'+' + props.snapshot.hiddenChipCount}</button><span role="tooltip" class="kd:pointer-events-none kd:invisible kd:absolute kd:bottom-full kd:left-1/2 kd:z-50 kd:mb-1.5 kd:w-max kd:max-w-56 kd:-translate-x-1/2 kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2 kd:py-1 kd:text-xs kd:text-foreground-default kd:opacity-0 kd:shadow-md kd:transition-opacity kd:group-hover/more:visible kd:group-hover/more:opacity-100 kd:group-focus-within/more:visible kd:group-focus-within/more:opacity-100">{props.snapshot.hiddenChipLabels}</span></span>
          </Show>
          <button type="button" role={props.showSearch ? undefined : 'combobox'} aria-haspopup="listbox" disabled={props.disabled} aria-label={!props.showSearch || (props.multiple && props.snapshot.selectedChips.length > 0) ? (props.label || props.snapshot.displayText || props.placeholder || 'Toggle options') : undefined} aria-expanded={props.snapshot.isOpen} aria-controls={props.snapshot.isOpen ? props.id + '-listbox' : undefined} aria-invalid={props.snapshot.hasError} aria-busy={props.snapshot.isValidating || undefined} aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined} class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-row kd:items-center kd:justify-between kd:gap-1.5 kd:bg-transparent kd:text-left kd:focus:outline-none kd:disabled:cursor-not-allowed" onClick={() => !props.disabled && props.onOpenChange && props.onOpenChange(!props.open)} onKeyDown={(event) => event.key === 'Escape' && props.open && props.onOpenChange && props.onOpenChange(false)} onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}>
            <span class="kd:flex kd:min-w-0 kd:items-center kd:gap-2 kd:truncate">
              <Show when={props.prefix}><span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:text-sm kd:font-medium', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.prefix}</span></Show>
              {props.leftIcon}
              <Show when={props.showLeftIcon && !props.leftIcon}><svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.menu} stroke-linecap="round" /></svg></Show>
              <Show when={!props.multiple || props.snapshot.selectedChips.length === 0}><span class={cn('kd:truncate kd:text-base kd:font-normal', props.snapshot.hasValue ? 'kd:text-foreground-default' : 'kd:text-foreground-subtle')}>{props.snapshot.displayText}</span></Show>
            </span>
            <span class="kd:flex kd:shrink-0 kd:items-center kd:gap-1.5">
              <Show when={props.suffix}><span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:text-sm kd:font-medium', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.suffix}</span></Show>
              {props.rightIcon}
              <Show when={props.showRightIcon && !props.rightIcon}><svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none', props.snapshot.isOpen && 'kd:rotate-180', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronDown} stroke-linecap="round" stroke-linejoin="round" /></svg></Show>
            </span>
          </button>
        </div>
        <div data-floating="bottom-start" data-floating-offset="6" data-floating-width="anchor" class={cn('kd:absolute kd:left-0 kd:top-full kd:z-50 kd:mt-1.5 kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:shadow-md', props.snapshot.isOpen ? 'kd:flex' : 'kd:hidden')}>
          <Show when={props.showSearch}>
            <div class="kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:border-b kd:border-border-default kd:px-3 kd:py-2">
              <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0 kd:text-foreground-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.search} stroke-linecap="round" stroke-linejoin="round" /></svg>
              <input type="search" role="combobox" aria-autocomplete="list" aria-expanded={props.snapshot.isOpen} aria-controls={props.snapshot.isOpen ? props.id + '-listbox' : undefined} value={props.searchQuery} placeholder={props.searchPlaceholder} aria-label={props.searchLabel} class="kd:w-full kd:bg-transparent kd:text-sm kd:text-foreground-default kd:outline-none kd:placeholder:text-foreground-subtle" onInput={(event) => props.onSearchChange && props.onSearchChange(event.target.value)} />
            </div>
          </Show>
          <Show when={props.snapshot.maxHintText !== ''}><div class="kd:w-full kd:border-b kd:border-border-default kd:bg-background-subtle kd:px-3 kd:py-1.5 kd:text-xs kd:text-foreground-muted">{props.snapshot.maxHintText}</div></Show>
          <Show when={props.multiple && props.snapshot.selectedChips.length > 0}><div data-kd-popup-selected hidden={props.snapshot.hiddenChipCount === 0} class="kd:flex kd:w-full kd:flex-wrap kd:items-center kd:gap-1 kd:border-b kd:border-border-default kd:bg-background-subtle kd:px-3 kd:py-2 kd:[&[hidden]]:hidden"><For each={props.snapshot.selectedChips}>{(chip) => <span key={chip.value} class="kd:inline-flex kd:items-center kd:gap-1 kd:rounded-kd-sm kd:border kd:border-border-default kd:bg-background-default kd:px-1.5 kd:py-0.5 kd:text-xs kd:font-medium kd:text-foreground-default"><span>{chip.label}</span><button type="button" disabled={props.disabled} aria-label={'Remove ' + chip.label} class="kd:inline-flex kd:h-3.5 kd:w-3.5 kd:items-center kd:justify-center kd:rounded-kd-xs kd:text-foreground-muted kd:hover:text-foreground-default kd:focus:outline-none" onClick={(event) => { event.stopPropagation(); removeChipValue(props.disabled, props.onRemoveValue, chip.value); }}>×</button></span>}</For></div></Show>
          <div id={props.id + '-listbox'} role="listbox" tabIndex={-1} aria-multiselectable={props.multiple ? 'true' : undefined} aria-label={props.label || 'Options'} onClick={(event) => handleListboxClick(event, props.onSelect)} class="kd:flex kd:max-h-60 kd:w-full kd:flex-col kd:items-start kd:justify-start kd:overflow-y-auto kd:px-1 kd:py-1">{props.children}</div>
        </div>
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}
