import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva } from './utils';
export interface TableCellValueProps {
  layout?: 'row' | 'stacked';
  align?: 'left' | 'center' | 'right';
  status?: 'none' | 'success' | 'warning' | 'destructive' | 'info';
  secondaryText?: string;
  badgeText?: string;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
  children?: any;
}

export default function TableCellValue(props: TableCellValueProps) {
  useDefaultProps({
    layout: 'row', align: 'left', status: 'none',
    secondaryText: '', badgeText: '', imageSrc: '', imageAlt: '', className: '',
  });

  return (
    <span data-kd
      class={cn(
        'kd:flex kd:min-w-0 kd:text-sm kd:text-foreground-default',
        cva(props.layout, { row: 'kd:flex-row kd:items-center kd:gap-2 kd:font-normal', stacked: 'kd:flex-col kd:items-start kd:gap-0.5 kd:font-medium' }, 'row'),
        cva(props.align, { left: 'kd:justify-start kd:text-left', center: 'kd:justify-center kd:text-center', right: 'kd:justify-end kd:text-right kd:tabular-nums' }, 'left'),
        props.className
      )}
    >
      <Show when={props.imageSrc !== ''}>
        <img src={props.imageSrc} alt={props.imageAlt} class="kd:h-7 kd:w-7 kd:shrink-0 kd:rounded kd:object-cover" />
      </Show>
      <Show when={props.status !== 'none'}>
        <span
          class={cn('kd:h-2 kd:w-2 kd:shrink-0 kd:rounded-full', cva(props.status, { none: 'kd:hidden', success: 'kd:bg-success-default', warning: 'kd:bg-warning-default', destructive: 'kd:bg-destructive-default', info: 'kd:bg-info-default' }, 'none'))}
          aria-hidden="true"
        />
      </Show>
      <Show when={props.children}>{props.children}</Show>
      <Show when={props.secondaryText !== ''}>
        <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">{props.secondaryText}</span>
      </Show>
      <Show when={props.badgeText !== ''}>
        <span class="kd:inline-flex kd:h-5 kd:items-center kd:rounded-full kd:bg-primary-subtle kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:text-primary-subtle-foreground">{props.badgeText}</span>
      </Show>
    </span>
  );
}
