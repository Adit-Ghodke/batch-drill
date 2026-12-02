import Papa from 'papaparse';
import type { Dispatch, Input, Receipt, Records } from './records.ts';

const schemas = {
  'receipts.csv': ['receipt_id', 'supplier', 'ingredient', 'lot', 'received_on', 'slip_id'],
  'batches.csv': ['input_id', 'output_batch', 'product', 'kind', 'supplier', 'ingredient', 'lot', 'parent_batch', 'slip_id'],
  'dispatches.csv': ['dispatch_id', 'batch', 'shop_id', 'shop_name', 'sent_on', 'boxes', 'slip_id'],
} as const;
type FileName = keyof typeof schemas;
export type SampleFiles = Record<FileName, string>;
type Row = Record<string, string>;

function readRows(file: FileName, text: string, warnings: string[]): Row[] {
  if (new TextEncoder().encode(text).length > 2 * 1024 * 1024) throw new Error(`${file} exceeds 2 MiB`);
  const columns: readonly string[] = schemas[file];
  const source = text.replace(/^\uFEFF/, '');
  const rows = new Map<string, { row: Row; line: number }>();
  let header: string[] | undefined;
  let start = 0;
  let line = 1;
  let count = 0;
  Papa.parse<string[]>(source, {
    delimiter: ',',
    step(result) {
      const position = line;
      const end = result.meta.cursor;
      line += (source.slice(start, end).match(/\r\n|\n|\r/g) ?? []).length;
      start = end;
      const fail = (message: string): never => { throw new Error(`${file} · line ${position} · ${message}`); };
      if (result.errors.length) fail(result.errors[0].message);
      if (result.data.every(cell => cell === '')) return;
      if (!header) {
        header = result.data;
        if (header.length !== columns.length || !columns.every(c => header!.includes(c))) {
          fail(`expected columns ${columns.join(', ')}`);
        }
        return;
      }
      if (++count > 10000) fail('exceeds 10,000 data rows');
      if (result.data.length !== header.length) fail('wrong number of fields');
      const row: Row = Object.fromEntries(header.map((c, i) => [c, result.data[i].trim()]));
      const id = row[columns[0]];
      for (const col of columns) {
        const value = row[col];
        if (['kind', 'boxes', 'received_on', 'sent_on'].includes(col)) continue;
        if (col === 'product' || col === 'shop_name') {
          if (!value || value.length > 160) fail(`${id} · ${col} · expected 1–160 characters`);
        } else if (file === 'batches.csv' && (row.kind === 'batch' && ['supplier','ingredient','lot'].includes(col)
          || row.kind === 'raw' && col === 'parent_batch')) {
          if (value !== '') fail(`${id} · ${col} · must be blank on ${row.kind} inputs`);
        } else if (!(file === 'batches.csv' && col === 'lot' && value === '') && !/^[A-Za-z0-9_-]{1,64}$/.test(value)) {
          fail(`${id} · ${col} · expected an ID`);
        }
      }
      if (file === 'batches.csv' && !['raw','batch'].includes(row.kind)) fail(`${id} · kind · expected raw or batch`);
      if (file === 'dispatches.csv' && (!/^\d+$/.test(row.boxes) || Number(row.boxes) < 1 || Number(row.boxes) > 1000000)) {
        fail(`${id} · boxes · expected 1–1,000,000 whole boxes`);
      }
      const date = row.received_on ?? row.sent_on;
      if (date !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date)) fail(`${id} · invalid calendar date "${date}"`);
      const previous = rows.get(id);
      if (previous) {
        const changed = columns.find(c => previous.row[c] !== row[c]);
        if (changed) fail(`${id} · ${changed} conflicts with line ${previous.line}`);
        warnings.push(`${file} · ${id} · repeated on lines ${previous.line} and ${position}`);
      } else rows.set(id, { row, line: position });
    },
  });
  if (!rows.size) throw new Error(`${file} · a populated file is required`);
  return [...rows.values()].map(x => x.row).sort((a, b) => a[columns[0]].localeCompare(b[columns[0]]));
}

export function importCsv(files: SampleFiles): Records & { warnings: string[] } {
  const warnings: string[] = [];
  const receipts = readRows('receipts.csv', files['receipts.csv'], warnings) as Receipt[];
  const inputs = readRows('batches.csv', files['batches.csv'], warnings) as Input[];
  const dispatches = readRows('dispatches.csv', files['dispatches.csv'], warnings)
    .map(row => ({ ...row, boxes: Number(row.boxes) })) as Dispatch[];
  const lotKey = (r: { supplier: string; ingredient: string; lot: string }) => JSON.stringify([r.supplier, r.ingredient, r.lot]);
  const lots = new Set(receipts.map(lotKey));
  const products = new Map<string, string>();
  const shopNames = new Map<string, string>();
  for (const row of inputs) {
    if (products.has(row.output_batch) && products.get(row.output_batch) !== row.product) {
      throw new Error(`batches.csv · ${row.input_id} · product conflicts for ${row.output_batch}`);
    }
    products.set(row.output_batch, row.product);
    if (row.kind === 'raw' && row.lot && !lots.has(lotKey(row))) {
      throw new Error(`batches.csv · ${row.input_id} · lot · no matching receipt`);
    }
  }
  for (const row of inputs) {
    if (row.kind === 'batch' && !products.has(row.parent_batch)) {
      throw new Error(`batches.csv · ${row.input_id} · parent_batch · unknown output ${row.parent_batch}`);
    }
  }
  for (const row of dispatches) {
    if (!products.has(row.batch)) throw new Error(`dispatches.csv · ${row.dispatch_id} · batch · unknown output ${row.batch}`);
    if (shopNames.has(row.shop_id) && shopNames.get(row.shop_id) !== row.shop_name) {
      throw new Error(`dispatches.csv · ${row.dispatch_id} · shop_name conflicts for ${row.shop_id}`);
    }
    shopNames.set(row.shop_id, row.shop_name);
  }
  return { receipts, inputs, dispatches, warnings };
}
