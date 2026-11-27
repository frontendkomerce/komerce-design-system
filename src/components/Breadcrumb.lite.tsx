import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface BreadcrumbProps {
  ariaLabel?: string;
  className?: string;
  children?: any;
}

export default function Breadcrumb(props: BreadcrumbProps) {
  useDefaultProps({
    ariaLabel: 'Breadcrumb',
    className: '',
  });

  return (
    <nav data-kd
      aria-label={props.ariaLabel}
      class={cn('kd:w-full', props.className)}
    >
      <ol class="kd:flex kd:flex-row kd:flex-wrap kd:justify-start kd:items-center kd:gap-1.5 kd:text-sm kd:font-normal kd:text-foreground-muted">
        {props.children}
      </ol>
    </nav>
  );
}
