import { For, useStore } from '@builder.io/mitosis';
import { getDropdownOptions } from '../components/utils';
import InputDropdown from '../components/InputDropdown.lite';
import InputDropdownItem from '../components/InputDropdownItem.lite';

export default function InputDropdownExample() {
  const state = useStore({
    hasError: false,
    isDisabled: false,
    open: true,
    value: 'Engineering',
    values: ['Engineering', 'Product'],
    searchQuery: '',
    departments: ['Engineering', 'Product', 'Design', 'Operations', 'Marketing'],
    handleOpenChange(nextOpen: boolean) {
      state.open = nextOpen;
      if (!nextOpen) state.searchQuery = '';
    },
    handleSearchChange(q: string) {
      state.searchQuery = q;
    },
    handleSelect(val: string) {
      state.value = val;
      state.open = false;
      state.searchQuery = '';
    },
    handleMultiValues(vals: string[]) {
      state.values = vals;
    },
  });

  return (
    <div class="kd:flex kd:min-h-60 kd:w-full kd:max-w-xs kd:flex-col kd:gap-4">
      <div class="kd:flex kd:items-center kd:justify-end kd:gap-1.5">
        <button type="button" class="kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => { state.hasError = !state.hasError; state.isDisabled = false; state.open = false; }}>{state.hasError ? 'Clear Error' : 'Simulate Error'}</button>
        <button type="button" class="kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => { state.isDisabled = !state.isDisabled; state.hasError = false; state.open = false; }}>{state.isDisabled ? 'Enable' : 'Disable'}</button>
      </div>
      <InputDropdown
        label="Department" placeholder="Choose department" hint="Select your department or area of work."
        error={state.hasError} errorMessage={state.hasError ? 'Please select a valid department.' : ''} disabled={state.isDisabled}
        showHint={true} showSearch={true} open={state.isDisabled ? false : state.open} value={state.value} searchQuery={state.searchQuery}
        onOpenChange={(nextOpen) => state.handleOpenChange(nextOpen)} onSearchChange={(q) => state.handleSearchChange(q)}
      >
        <For each={getDropdownOptions(state.departments, state.searchQuery, state.value)}>
          {(opt) => <InputDropdownItem key={opt.value} value={opt.value} selected={opt.selected} onSelect={(val) => state.handleSelect(val)}>{opt.label}</InputDropdownItem>}
        </For>
      </InputDropdown>
      <InputDropdown
        label="Departments (Multi-Select, max 3)" placeholder="Choose departments"
        multiple={true} maxSelected={3} maxSelectedHint="Maksimal 3 departemen dapat dipilih."
        values={state.values} displayValues={state.values.map((v) => ({ value: v, label: v }))}
        onValuesChange={(vals) => state.handleMultiValues(vals)}
      >
        <For each={getDropdownOptions(state.departments, '', state.values, 3)}>
          {(opt) => <InputDropdownItem key={opt.value} value={opt.value} multiple={true} selected={opt.selected} disabled={opt.disabled}>{opt.label}</InputDropdownItem>}
        </For>
      </InputDropdown>
    </div>
  );
}
