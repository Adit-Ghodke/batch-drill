import { checking, linked } from './records.ts';
import type { Citation, Input, Lot, Records, Shipment } from './records.ts';

type Witness = { row: Citation; parents: Witness[] };
type BatchEvidence = { witnesses: Witness[]; proven: boolean };

function flatten(root: Witness): Citation[] {
  const pending = [root];
  const visited = new Set<Witness>();
  const rows: Citation[] = [];
  while (pending.length) {
    const next = pending.pop()!;
    if (visited.has(next)) continue;
    visited.add(next);
    rows.push(next.row);
    for (let index = next.parents.length - 1; index >= 0; index--) pending.push(next.parents[index]);
  }
  return rows;
}

export function trace(records: Records, selected: Lot) {
  const receipts: Witness[] = records.receipts
    .filter(r => r.supplier === selected.supplier && r.ingredient === selected.ingredient && r.lot === selected.lot)
    .map(r => ({ row: { file: 'receipts.csv', id: r.receipt_id, column: 'lot', slip: r.slip_id,
      detail: `Supplier ${r.supplier} delivered ${r.ingredient} lot ${r.lot}.` }, parents: [] }));

  const batches = new Map<string, BatchEvidence>();
  const children = new Map<string, Input[]>();
  const outstanding = new Map<string, number>();
  for (const input of records.inputs) {
    const batch = input.output_batch;
    if (!batches.has(batch)) batches.set(batch, { witnesses: [], proven: false });
    const evidence = batches.get(batch)!;
    if (input.kind === 'batch') {
      if (!children.has(input.parent_batch)) children.set(input.parent_batch, []);
      children.get(input.parent_batch)!.push(input);
      outstanding.set(batch, (outstanding.get(batch) ?? 0) + 1);
    } else if (input.supplier === selected.supplier && input.ingredient === selected.ingredient) {
      if (input.lot && input.lot !== selected.lot) continue;
      const blank = input.lot === '';
      evidence.proven ||= !blank;
      evidence.witnesses.push({ row: { file: 'batches.csv', id: input.input_id, column: 'lot', slip: input.slip_id,
        blank, correction: input.correction, detail: blank
          ? `Lot cell is blank for ${batch}. Check ${input.slip_id} for the ${input.ingredient} lot used from supplier ${input.supplier}.`
          : `${batch} used ${input.ingredient} lot ${input.lot} from supplier ${input.supplier}.` }, parents: blank ? [] : receipts });
    }
  }

  // Process a child only after every recorded parent has supplied its evidence.
  const ready = [...batches.keys()].filter(batch => !outstanding.has(batch));
  for (let index = 0; index < ready.length; index++) {
    const batch = ready[index];
    const parent = batches.get(batch)!;
    for (const input of children.get(batch) ?? []) {
      const child = batches.get(input.output_batch)!;
      if (parent.witnesses.length) {
        child.proven ||= parent.proven;
        child.witnesses.push({ row: { file: 'batches.csv', id: input.input_id, column: 'parent_batch', slip: input.slip_id,
          detail: `${input.output_batch} used batch ${batch}.` }, parents: parent.witnesses });
      }
      const remaining = outstanding.get(input.output_batch)! - 1;
      outstanding.set(input.output_batch, remaining);
      if (!remaining) ready.push(input.output_batch);
    }
  }
  if (ready.length !== batches.size) {
    const pending = new Set([...batches.keys()].filter(id => outstanding.get(id)));
    const predecessor = new Map(records.inputs
      .filter(row => row.kind === 'batch' && pending.has(row.parent_batch))
      .map(row => [row.output_batch, row]));
    const steps = new Map<string, number>();
    const path: string[] = [];
    let batch = pending.values().next().value!;
    while (!steps.has(batch)) {
      const row = predecessor.get(batch);
      if (!row) throw new Error(`Unknown parent batch for ${batch}`);
      steps.set(batch, path.length);
      path.push(`${batch} (batches.csv · ${row.input_id} · parent_batch · ${row.slip_id})`);
      batch = row.parent_batch;
    }
    throw new Error(`Batch cycle: ${[...path.slice(steps.get(batch)), batch].join(' → ')}`);
  }

  const shipments: Shipment[] = [];
  for (const dispatch of records.dispatches) {
    const evidence = batches.get(dispatch.batch);
    if (!evidence) throw new Error(`dispatches.csv · ${dispatch.dispatch_id} · batch · unknown output ${dispatch.batch}`);
    if (!evidence.witnesses.length) continue;
    const source: Witness = { row: { file: 'dispatches.csv', id: dispatch.dispatch_id, column: 'batch', slip: dispatch.slip_id,
      detail: `${dispatch.boxes} boxes from ${dispatch.batch} went to ${dispatch.shop_name}.` }, parents: evidence.witnesses };
    shipments.push({ ...dispatch, status: evidence.proven ? linked : checking, trail: () => flatten(source) });
  }
  return { shipments };
}
