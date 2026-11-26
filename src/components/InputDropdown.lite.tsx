import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, handleListboxClick, handleOverlayEscape, ICON_PATHS, bindControllerProps, type DropdownSnapshot } from './utils';

export interface InputDropdownProps {
  open?: boolean; value?: string; displayValue?: string | ((value: string) => string); searchQuery?: string; searchPlaceholder?: string; id?: string; name?: string;
  label?: string; placeholder?: string; hint?: string | ((value: string) => string); error?: boolean; errorMessage?: string; validating?: boolean;
  disabled?: boolean; required?: boolean; showLabel?: boolean; showHint?: boolean;
  showSearch?: boolean; prefix?: any; suffix?: any; showLeftIcon?: boolean; showRightIcon?: boolean; leftIcon?: any; rightIcon?: any;
  children?: any; className?: string; /** @internal */ snapshot?: DropdownSnapshot;
  onValueChange?: (value: string) => void; onSelect?: (value: string) => void;
  onSearchChange?: (value: string) => void; onOpenChange?: (open: boolean) => void; onBlur?: (event: unknown) => void;
}

export default function InputDropdown(props: InputDropdownProps) {
  useDefaultProps({
    open: false, value: '', displayValue: '', searchQuery: '', searchPlaceholder: 'Search',
    label: '', placeholder: 'Select option', hint: '', error: false, errorMessage: '', validating: false, disabled: false,
    required: false, showLabel: true, showHint: false, showSearch: true, showLeftIcon: false, showRightIcon: true, className: '',
  });

  return (
    <div data-kd id={props.id} class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <Show when={props.name}><input type="hidden" name={props.name} value={props.value} /></Show>
      <Show when={props.showLabel && props.label !== ''}>
        <span class="kd:flex kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:text-sm kd:font-medium kd:text-foreground-default">
          {props.label}
          <Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show>
        </span>
      </Show>
      <div class="kd:relative kd:w-full">
        <button
          data-floating-anchor type="button" role={props.showSearch ? undefined : 'combobox'} aria-haspopup="listbox" disabled={props.disabled}
          aria-expanded={props.snapshot.isOpen} aria-controls={props.snapshot.isOpen ? props.id + '-listbox' : undefined} aria-invalid={props.snapshot.hasError} aria-busy={props.snapshot.isValidating || undefined}
          aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
          class={cn('kd:flex kd:h-9 kd:w-full kd:flex-row kd:items-center kd:justify-between kd:gap-1.5 kd:rounded-kd-lg kd:border kd:px-3 kd:py-2 kd:text-left kd:shadow-sm kd:transition-colors kd:motion-reduce:transition-none kd:focus:outline-none kd:disabled:cursor-not-allowed kd:disabled:opacity-50', props.disabled ? 'kd:cursor-not-allowed kd:opacity-50 kd:bg-background-muted kd:border-border-default' : cn('kd:cursor-pointer kd:bg-background-default kd:hover:bg-background-subtle', props.snapshot.hasError ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error' : props.snapshot.isOpen ? 'kd:border-primary-border-emphasis kd:ring-2 kd:ring-focus-ring-primary' : 'kd:border-border-default kd:focus:border-primary-border-emphasis kd:focus:ring-2 kd:focus:ring-focus-ring-primary'))}
          onClick={() => !props.disabled && props.onOpenChange && props.onOpenChange(!props.open)}
          onKeyDown={(event) => event.key === 'Escape' && props.open && props.onOpenChange && props.onOpenChange(false)}
          onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
        >
          <span class="kd:flex kd:items-center kd:gap-2 kd:truncate">
            <Show when={props.prefix}>
              <span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:text-sm kd:font-medium', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.prefix}</span>
            </Show>
            {props.leftIcon}
            <Show when={props.showLeftIcon && !props.leftIcon}>
              <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.menu} stroke-linecap="round" /></svg>
            </Show>
            <span class={cn('kd:truncate kd:text-base kd:font-normal', props.value !== '' ? 'kd:text-foreground-default' : 'kd:text-foreground-subtle')}>{props.snapshot.displayText}</span>
          </span>
          <span class="kd:flex kd:shrink-0 kd:items-center kd:gap-1.5">
            <Show when={props.suffix}>
              <span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:text-sm kd:font-medium', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.suffix}</span>
            </Show>
            {props.rightIcon}
            <Show when={props.showRightIcon && !props.rightIcon}>
              <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none', props.snapshot.isOpen && 'kd:rotate-180', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.chevronDown} stroke-linecap="round" stroke-linejoin="round" /></svg>
            </Show>
          </span>
        </button>
        <div data-floating="bottom-start" data-floating-offset="6" data-floating-width="anchor" class={cn('kd:absolute kd:left-0 kd:top-full kd:z-50 kd:mt-1.5 kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:shadow-md', props.snapshot.isOpen ? 'kd:flex' : 'kd:hidden')}>
          <Show when={props.showSearch}>
            <div class="kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:border-b kd:border-border-default kd:px-3 kd:py-2">
              <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0 kd:text-foreground-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.search} stroke-linecap="round" stroke-linejoin="round" /></svg>
              <input type="search" role="combobox" aria-autocomplete="list" aria-expanded={props.snapshot.isOpen} aria-controls={props.snapshot.isOpen ? props.id + '-listbox' : undefined} value={props.searchQuery} placeholder={props.searchPlaceholder} aria-label="Search options" class="kd:w-full kd:bg-transparent kd:text-sm kd:text-foreground-default kd:outline-none kd:placeholder:text-foreground-subtle" onInput={(event) => props.onSearchChange && props.onSearchChange(event.target.value)} onKeyDown={(event) => handleOverlayEscape(event, props.snapshot.isOpen, props.onOpenChange)} />
            </div>
          </Show>
          <div id={props.id + '-listbox'} role="listbox" aria-label={props.label || 'Options'} onClick={(event) => handleListboxClick(event, props.onSelect)} class="kd:flex kd:max-h-60 kd:w-full kd:flex-col kd:items-start kd:justify-start kd:overflow-y-auto kd:px-1 kd:py-1">{props.children}</div>
        </div>
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}
