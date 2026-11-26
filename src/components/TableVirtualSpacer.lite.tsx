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
      <tr aria-hidden="true" class="pointer-events-none border-0">
        <td
          colSpan={props.colSpan}
          style={{ height: `${props.height}px`, padding: '0px', border: '0px' }}
          class="border-0 p-0"
        />
      </tr>
    </Show>
  );
}
