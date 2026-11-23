/** Screen-reader data table for charts: one row per point, one column per series (or x/y). */
export interface ChartTableInput {
  label?: string;
  value?: number;
  values?: number[];
  x?: number;
  y?: number;
  series?: number;
}

export interface ChartTableModel {
  headers: string[];
  rows: { key: string; label: string; cells: string[] }[];
}

const formatCell = (n: number | undefined): string => (typeof n === 'number' && Number.isFinite(n) ? String(n) : '—');

export function getChartTableModel(data: ChartTableInput[] | undefined, seriesNames?: string[]): ChartTableModel {
  const points = Array.isArray(data) ? data : [];
  if (points.some((p) => typeof p.x === 'number' || typeof p.y === 'number')) {
    return {
      headers: ['Label', 'X', 'Y'],
      rows: points.map((p, i) => ({ key: `${i}`, label: p.label ?? (seriesNames?.[p.series ?? 0] || `Point ${i + 1}`), cells: [formatCell(p.x), formatCell(p.y)] })),
    };
  }
  const width = Math.max(1, ...points.map((p) => (Array.isArray(p.values) ? p.values.length : 1)));
  const headers = ['Label', ...Array.from({ length: width }, (_, i) => seriesNames?.[i] || (width === 1 ? 'Value' : `Series ${i + 1}`))];
  return {
    headers,
    rows: points.map((p, i) => ({
      key: `${i}`,
      label: p.label ?? `Point ${i + 1}`,
      cells: Array.from({ length: width }, (_, s) => formatCell(Array.isArray(p.values) ? p.values[s] : s === 0 ? p.value : undefined)),
    })),
  };
}
