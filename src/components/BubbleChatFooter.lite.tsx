import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface BubbleChatFooterProps {
  align?: 'end' | 'between';
  children?: any;
  className?: string;
}

export default function BubbleChatFooter(props: BubbleChatFooterProps) {
  useDefaultProps({
    align: 'end',
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-1 kd:text-xs kd:font-normal kd:text-foreground-muted',
        props.align === 'between' ? 'kd:justify-between' : 'kd:justify-end',
        props.className
      )}
    >
      {props.children}
    </div>
  );
}
