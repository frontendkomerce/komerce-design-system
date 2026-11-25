import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface ChartLegendProps {
  className?: string;
  children?: any;
}

export default function ChartLegend(props: ChartLegendProps) {
  useDefaultProps({
    className: '',
  });

  return (
    <div data-kd
      class={cn('kd:flex kd:flex-row kd:flex-wrap kd:items-center kd:justify-start kd:gap-4', props.className)}
    >
      {props.children}
    </div>
  );
}
