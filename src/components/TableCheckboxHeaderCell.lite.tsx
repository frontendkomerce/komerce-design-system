import { useDefaultProps } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps } from './utils';

export interface TableCheckboxHeaderCellProps {
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  colSpan?: number;
  rowSpan?: number;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export default function TableCheckboxHeaderCell(props: TableCheckboxHeaderCellProps) {
  useDefaultProps({
    checked: false, indeterminate: false, disabled: false, ariaLabel: 'Select all rows', className: '',
  });

  return (
    <th data-kd
      scope="col"
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn('kd:w-12 kd:whitespace-nowrap kd:bg-background-muted kd:px-4 kd:py-3 kd:text-center', props.className)}
    >
      <span class="kd:relative kd:inline-flex kd:h-3.5 kd:w-3.5 kd:items-center kd:justify-center">
        <button
          type="button"
          role="checkbox"
          disabled={props.disabled}
          aria-checked={props.indeterminate ? 'mixed' : props.checked ? 'true' : 'false'}
          aria-label={props.ariaLabel}
          class={cn(
            'kd:absolute kd:inset-0 kd:h-3.5 kd:w-3.5 kd:cursor-pointer kd:rounded-kd-xs kd:border kd:border-border-default kd:bg-background-default kd:aria-checked:border-primary-default kd:aria-checked:bg-primary-default kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:cursor-not-allowed kd:disabled:border-border-subtle kd:disabled:bg-background-muted',
            props.indeterminate && 'kd:border-primary-default kd:bg-primary-default'
          )}
          onClick={() => !props.disabled && props.onCheckedChange && props.onCheckedChange(!props.checked)}
        />
        <span
          class={cn('kd:pointer-events-none kd:absolute kd:h-0.5 kd:w-2 kd:rounded-full kd:bg-kd-primary-foreground', props.indeterminate ? 'kd:opacity-100' : 'kd:opacity-0')}
          aria-hidden="true"
        />
        <svg
          aria-hidden="true"
          class={cn('kd:pointer-events-none kd:relative kd:h-3 kd:w-3 kd:text-kd-primary-foreground', props.checked && !props.indeterminate ? 'kd:opacity-100' : 'kd:opacity-0')}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
        >
          <path d={ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </th>
  );
}
