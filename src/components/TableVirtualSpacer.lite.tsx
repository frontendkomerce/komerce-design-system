import { useDefaultProps, Show } from '@builder.io/mitosis';

export interface TableVirtualSpacerProps {
  colSpan?: number;
  height?: number;
}

export default function TableVirtualSpacer(props: TableVirtualSpacerProps) {
  useDefaultProps({
    colSpan: 5,
    height: 0,
  });

  return (
    <Show when={Boolean(props.height && props.height > 0)}>
      <tr data-kd aria-hidden="true" class="kd:pointer-events-none kd:border-0">
        <td
          colSpan={props.colSpan}
          style={{ height: `${props.height}px`, padding: '0px', border: '0px' }}
          class="kd:border-0 kd:p-0"
        />
      </tr>
    </Show>
  );
}
