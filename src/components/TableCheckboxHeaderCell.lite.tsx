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
    <th
      scope="col"
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn('w-12 whitespace-nowrap bg-background-muted px-4 py-3 text-center', props.className)}
    >
      <span class="relative inline-flex h-3.5 w-3.5 items-center justify-center">
        <button
          type="button"
          role="checkbox"
          disabled={props.disabled}
          aria-checked={props.indeterminate ? 'mixed' : props.checked ? 'true' : 'false'}
          aria-label={props.ariaLabel}
          class={cn(
            'absolute inset-0 h-3.5 w-3.5 cursor-pointer rounded-kd-xs border border-border-default bg-background-default aria-checked:border-primary-default aria-checked:bg-primary-default focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-background-muted',
            props.indeterminate && 'border-primary-default bg-primary-default'
          )}
          onClick={() => !props.disabled && props.onCheckedChange && props.onCheckedChange(!props.checked)}
        />
        <span
          class={cn('pointer-events-none absolute h-0.5 w-2 rounded-full bg-kd-primary-foreground', props.indeterminate ? 'opacity-100' : 'opacity-0')}
          aria-hidden="true"
        />
        <svg
          aria-hidden="true"
          class={cn('pointer-events-none relative h-3 w-3 text-kd-primary-foreground', props.checked && !props.indeterminate ? 'opacity-100' : 'opacity-0')}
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
