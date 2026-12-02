import type { LotCorrection, MixingSheet, Records } from './records.ts';

export function correctLot(original: Records, inputId: string, sheet: MixingSheet, entry: string) {
  const input = original.inputs.find(row => row.input_id === inputId);
  if (!input || input.kind !== 'raw' || input.lot !== '') {
    throw new Error('Choose a raw input with a blank lot cell.');
  }
  if (!sheet.reference.trim() || inputId !== sheet.input_id || input.output_batch !== sheet.output_batch ||
      input.supplier !== sheet.supplier || input.ingredient !== sheet.ingredient) {
    throw new Error('The mixing sheet does not identify this production entry.');
  }
  const newLot = entry.trim();
  if (!newLot || newLot !== sheet.lot) throw new Error(`Enter the lot recorded on ${sheet.reference}.`);
  if (!original.receipts.some(r => r.supplier === input.supplier && r.ingredient === input.ingredient && r.lot === newLot)) {
    throw new Error('The recorded lot has no matching receipt for this supplier and ingredient.');
  }
  const correction: LotCorrection = {
    sheet: { ...sheet }, originalLot: input.lot, newLot, appliedAt: new Date().toISOString(),
  };
  const inputs = original.inputs.map(row => row === input ? { ...input, lot: newLot, correction } : row);
  return { working: { ...original, inputs }, correction };
}
