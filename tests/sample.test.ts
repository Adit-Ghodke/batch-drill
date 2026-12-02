import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { importCsv } from '../src/domain/importCsv.ts';
import { trace } from '../src/domain/trace.ts';
import { groupByShop } from '../src/domain/shops.ts';

const file = (name: string) => readFileSync(new URL('../src/sample/' + name, import.meta.url), 'utf8');
const files = { 'receipts.csv': file('receipts.csv'), 'batches.csv': file('batches.csv'), 'dispatches.csv': file('dispatches.csv') };
const selected = { supplier: 'A', ingredient: 'PB', lot: 'PB-17' };
const run = (changes = {}, lot = selected) => trace(importCsv({ ...files, ...changes }), lot);
const batches = files['batches.csv'].trimEnd();
const dispatches = files['dispatches.csv'].trimEnd();

test('baseline ships 36 linked boxes and leaves 8 to check at the I4 lot cell', () => {
  const { shipments } = run();
  assert.deepEqual(groupByShop(shipments).totals, { linked: 36, checking: 8 });
  assert.deepEqual(shipments.map(s => [s.dispatch_id, s.shop_name, s.boxes, s.status]), [
    ['D1', 'Thane', 24, 'Linked by records'], ['D2', 'Dadar', 12, 'Linked by records'], ['D3', 'Vashi', 8, 'Needs checking'],
  ]);
  assert.deepEqual(shipments[2].trail().filter(r => r.blank).map(r => [r.file, r.id, r.column, r.slip]),
    [['batches.csv', 'I4', 'lot', 'RUN-04']]);
});

test('a shop can have both linked and uncertain shipments', () => {
  const { shipments } = run({ 'dispatches.csv': dispatches.replace('S3,Vashi', 'S1,Thane') });
  const shop = groupByShop(shipments).shops.find(s => s.id === 'S1')!;
  assert.deepEqual([shop.linked, shop.checking, shop.shipments.map(s => s.dispatch_id)], [24, 8, ['D1', 'D3']]);
});

test('moving the filling consumption to B excludes both descendants from A', () => {
  const { shipments } = run({ 'batches.csv': batches.replace('Filling,raw,A', 'Filling,raw,B') });
  assert.deepEqual(shipments.map(s => s.dispatch_id), ['D3']);
  assert.deepEqual(run({}, { ...selected, supplier: 'B' }).shipments.map(s => s.dispatch_id), ['D4']);
});

test('a second path keeps the open cell inspectable and a repeated dispatch counts once', () => {
  const { shipments } = run({
    'batches.csv': batches + '\nI6,C-21,Cookies,batch,,,,B-09,RUN-06',
    'dispatches.csv': dispatches + '\n' + dispatches.split(/\r?\n/)[1],
  });
  assert.equal(shipments.length, 3);
  assert.equal(shipments[0].status, 'Linked by records');
  assert.equal(shipments[0].trail().find(r => r.blank)?.id, 'I4');
});

test('fresh IDs, a different lot and reversed CSV rows preserve supplier isolation', () => {
  const renamed = Object.fromEntries(Object.entries(files).map(([name, text]) => {
    const [header, ...rows] = text.trimEnd().replaceAll('PB-17','X-88').replaceAll('D1','Z9').replaceAll('F-04','F-99').split(/\r?\n/);
    return [name, [header, ...rows.reverse()].join('\n')];
  }));
  const linked = run(renamed, { ...selected, lot: 'X-88' }).shipments.filter(s => s.status === 'Linked by records');
  assert.deepEqual(linked.map(s => [s.dispatch_id, s.boxes]), [['D2',12], ['Z9',24]]);
});

test('invalid context, conflicting IDs, dangling parents and cycles prevent results', () => {
  assert.throws(() => run({ 'batches.csv': batches.replace('I4,B-09,Brownies,raw,A,PB','I4,B-09,Brownies,raw,A,') }), /I4 · ingredient/);
  assert.throws(() => run({ 'dispatches.csv': dispatches + '\nD1,C-21,S1,Thane,2026-01-08,25,SHIP-01' }), /D1 · boxes/);
  assert.throws(() => run({ 'batches.csv': batches.replace(',,,,F-04', ',,,,MISSING') }), /I2 · parent_batch/);
  assert.throws(() => run({ 'batches.csv': batches + '\nI6,F-04,Filling,batch,,,,C-21,RUN-06' }), /cycle/);
});
