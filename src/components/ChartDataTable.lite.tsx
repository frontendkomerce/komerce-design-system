import { useDefaultProps, For } from '@builder.io/mitosis';
import { getChartTableModel } from './utils';

export interface ChartDataTableProps {
  caption?: string;
  data?: { label?: string; value?: number; values?: number[]; x?: number; y?: number; series?: number }[];
  seriesNames?: string[];
}

export default function ChartDataTable(props: ChartDataTableProps) {
  useDefaultProps<ChartDataTableProps>({ caption: 'Chart data' });

  return (
    <table data-kd class="kd:sr-only">
      <caption>{props.caption}</caption>
      <thead>
        <tr>
          <For each={getChartTableModel(props.data, props.seriesNames).headers}>
            {(header: string) => <th key={header} scope="col">{header}</th>}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={getChartTableModel(props.data, props.seriesNames).rows}>
          {(row: { key: string; label: string; cells: string[] }) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              <For each={row.cells}>
                {(cell: string, index: number) => <td key={String(index)}>{cell}</td>}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
