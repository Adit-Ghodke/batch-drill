import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trace } from '../src/domain/trace.ts';

const records = {
  receipts: [{ receipt_id: 'R1', supplier: 'A', ingredient: 'PB', lot: 'PB-17', received_on: '2026-01-05', slip_id: 'REC-01' }],
  inputs: [
    { input_id: 'I1', output_batch: 'F-04', product: 'Filling', kind: 'raw', supplier: 'A', ingredient: 'PB', lot: 'PB-17', parent_batch: '', slip_id: 'RUN-01' },
    { input_id: 'I2', output_batch: 'C-21', product: 'Cookies', kind: 'batch', supplier: '', ingredient: '', lot: '', parent_batch: 'F-04', slip_id: 'RUN-02' },
  ],
  dispatches: [{ dispatch_id: 'D1', batch: 'C-21', shop_id: 'S1', shop_name: 'Thane', sent_on: '2026-01-08', boxes: 24, slip_id: 'SHIP-01' }],
} as const;

export const selection = { supplier: 'A', ingredient: 'PB', lot: 'PB-17' };

test('24 boxes to Thane through F-04 cite the dispatch, both production inputs and the receipt', () => {
  const { shipments } = trace(records, selection);
  assert.deepEqual(shipments.map(s => [s.dispatch_id, s.shop_name, s.boxes, s.status]), [
    ['D1', 'Thane', 24, 'Linked by records'],
  ]);
  assert.deepEqual(shipments[0].trail().map(r => [r.file, r.id, r.column, r.slip]), [
    ['dispatches.csv', 'D1', 'batch', 'SHIP-01'],
    ['batches.csv', 'I2', 'parent_batch', 'RUN-02'],
    ['batches.csv', 'I1', 'lot', 'RUN-01'],
    ['receipts.csv', 'R1', 'lot', 'REC-01'],
  ]);
});
