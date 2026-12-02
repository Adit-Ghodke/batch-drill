export type Lot = Readonly<{ supplier: string; ingredient: string; lot: string }>;
export type Receipt = Lot & { receipt_id: string; received_on: string; slip_id: string };
type InputBase = { input_id: string; output_batch: string; product: string; slip_id: string };
export type Input = InputBase & (
  | (Lot & { kind: 'raw'; parent_batch: '' })
  | { kind: 'batch'; parent_batch: string; supplier: ''; ingredient: ''; lot: '' }
);
export type Dispatch = {
  dispatch_id: string; batch: string; shop_id: string; shop_name: string;
  sent_on: string; boxes: number; slip_id: string;
};
export type Records = {
  readonly receipts: readonly Receipt[];
  readonly inputs: readonly Input[];
  readonly dispatches: readonly Dispatch[];
};
export const linked = 'Linked by records';
export const checking = 'Needs checking';
export type Status = typeof linked | typeof checking;
export type Citation = {
  file: 'receipts.csv' | 'batches.csv' | 'dispatches.csv';
  id: string; column: string; slip: string; detail: string; blank?: boolean;
};
export type Shipment = Dispatch & { status: Status; trail: () => Citation[] };
