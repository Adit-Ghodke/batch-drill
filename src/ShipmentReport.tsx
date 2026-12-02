import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Papa from 'papaparse';
import type { Citation, Lot } from './domain/records';
import type { groupByShop } from './domain/shops';

type Props = {
  ledger: ReturnType<typeof groupByShop> & { runAt: string }; lot: Lot;
  names?: Record<Citation['file'], string>; revision: number; stale: boolean;
};
const columns = ['drill_label','run_at','revision','supplier','ingredient','lot','dispatch_id','shop_id','shop_name',
  'batch','sent_on','boxes','status','source_rows','open_cells','correction_refs'] as const;

function reportRows({ ledger, lot, revision, names }: Props) {
  return ledger.shops.flatMap(shop => shop.shipments.map(s => {
    const trail = s.trail();
    const cite = (r: Citation) => `${names?.[r.file] ?? r.file} · ${r.id} · ${r.column} · ${r.slip}`;
    return {
      drill_label: 'Recall rehearsal', run_at: ledger.runAt, revision, supplier: lot.supplier,
      ingredient: lot.ingredient, lot: lot.lot, dispatch_id: s.dispatch_id, shop_id: shop.id,
      shop_name: shop.name, batch: s.batch, sent_on: s.sent_on, boxes: s.boxes, status: s.status,
      source_rows: trail.map(cite).join(' | '), open_cells: trail.filter(r => r.blank).map(cite).join(' | '),
      correction_refs: trail.flatMap(r => r.correction
        ? [`${cite(r)}: ${r.correction.originalLot || '(blank)'} → ${r.correction.newLot} (${r.correction.sheet.reference})`] : []).join(' | '),
    };
  }));
}

export function ShipmentReport(props: Props) {
  const { ledger, lot, revision, stale } = props;
  const [printing, setPrinting] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);
  function download() {
    const rows = reportRows(props);
    const csv = Papa.unparse({ fields: [...columns], data: rows.map(row => columns.map(key => row[key])) },
      { quotes: true, newline: '\r\n', escapeFormulae: /^(?:[\t\r\n]|\s*[=+@-])/ });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `batchdrill-${ledger.runAt.slice(0,10)}-r${revision}.csv`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`Exported ${rows.length} shipments to ${a.download}.`);
  }
  return <>
    <div className="report-actions"><button disabled={stale} onClick={download}>Export shipment CSV</button>
      <button disabled={stale} onClick={() => { flushSync(() => setPrinting(true)); window.print(); }}>Print summary</button>
      <span role="status">{notice}</span></div>
    {printing && <article className="print-summary"><h1>Recall rehearsal</h1>
      {stale ? <p>Rerun the drill to print updated results.</p> : <>
        <p>Supplier {lot.supplier} · Ingredient {lot.ingredient} · Lot {lot.lot}</p>
        <p>{ledger.runAt} · Revision {revision}</p>
        <p>Files: {Object.values(props.names ?? { receipts: 'receipts.csv', batches: 'batches.csv', dispatches: 'dispatches.csv' }).join(', ')}</p>
        <p>Linked by records: {ledger.totals.linked} boxes · Needs checking: {ledger.totals.checking} boxes</p>
        <p>Linked shipments have a recorded consumption path. Shipments needing checking have a matching input with a missing lot.</p>
        {ledger.shops.length === 0 && <p>No shipments linked by these records.</p>}
        {ledger.shops.map(shop => <p key={shop.id}>{shop.name} · {shop.linked} boxes linked · {shop.checking} boxes needing checking</p>)}
        {reportRows(props).map(row => <section key={row.dispatch_id}><h2>{row.shop_name} · {row.dispatch_id}</h2>
          <p>{row.boxes} boxes · {row.status} · Batch {row.batch} · {row.sent_on}</p>
          <p>{row.source_rows}</p>{row.open_cells && <p>Open cells: {row.open_cells}</p>}
          {row.correction_refs && <p>Corrections: {row.correction_refs}</p>}</section>)}
        <p>Results describe the supplied records. They cannot establish food safety.</p>
      </>}</article>}
  </>;
}
