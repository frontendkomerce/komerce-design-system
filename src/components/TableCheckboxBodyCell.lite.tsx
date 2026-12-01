import { useDefaultProps } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps } from './utils';

export interface TableCheckboxBodyCellProps {
  checked?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  colSpan?: number;
  rowSpan?: number;
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export default function TableCheckboxBodyCell(props: TableCheckboxBodyCellProps) {
  useDefaultProps({
    checked: false, disabled: false, ariaLabel: 'Select row', className: '',
  });

  return (
    <td data-kd
      colSpan={props.colSpan}
      rowSpan={props.rowSpan}
      class={cn('kd:w-12 kd:whitespace-nowrap kd:border-t kd:border-border-default kd:px-4 kd:py-3 kd:text-center', props.className)}
    >
      <span class="kd:relative kd:inline-flex kd:h-3.5 kd:w-3.5 kd:items-center kd:justify-center">
        <input
          type="checkbox"
          checked={props.checked}
          disabled={props.disabled}
          aria-label={props.ariaLabel}
          class="kd:peer kd:absolute kd:inset-0 kd:h-3.5 kd:w-3.5 kd:cursor-pointer kd:appearance-none kd:rounded-kd-sm kd:border kd:border-border-default kd:bg-background-default kd:checked:border-primary-default kd:checked:bg-primary-default kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:cursor-not-allowed kd:disabled:border-border-subtle kd:disabled:bg-background-muted"
          onClick={(event) => event.stopPropagation()}
          onChange={() => !props.disabled && props.onCheckedChange && props.onCheckedChange(!props.checked)}
        />
        <svg
          aria-hidden="true"
          class={cn('kd:pointer-events-none kd:relative kd:h-2.5 kd:w-2.5 kd:text-kd-primary-foreground', props.checked ? 'kd:opacity-100' : 'kd:opacity-0')}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
        >
          <path d={ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
    </td>
  );
}
